#!/usr/bin/env python3
"""Post-process a .pptx built by pptxgenjs: turn objects whose name carries  '#in<k>#out<m>#'  into click animations.

  in<k>  : the object APPEARS on click k   (entrance effect "Appear", presetID 1)
  out<m> : the object DISAPPEARS on click m (exit effect "Disappear", presetID 1)
  k or m = 0 means "no such effect" (in0 = visible from the start, out0 = never removed).

All objects of one click are triggered together (first = on click, the others = with previous).
Shape ids inside each slide are renumbered to be unique (pptxgenjs can produce duplicates for tables).
usage: add_animations.py in.pptx [out.pptx]
"""
import re
import sys
import zipfile
from collections import defaultdict

TAG = re.compile(r"#in(\d+)#out(\d+)#")
CNVPR = re.compile(r'<p:cNvPr id="(\d+)" name="([^"]*)"')


def effect(cid, bid, spid, kind, first):
    cls, vis = ("entr", "visible") if kind == "in" else ("exit", "hidden")
    node = "clickEffect" if first else "withEffect"
    return (
        f'<p:par><p:cTn id="{cid}" presetID="1" presetClass="{cls}" presetSubtype="0" fill="hold" nodeType="{node}">'
        f'<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr>'
        f'<p:cTn id="{bid}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
        f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst>'
        f'</p:cBhvr><p:to><p:strVal val="{vis}"/></p:to></p:set></p:childTnLst></p:cTn></p:par>'
    )


def timing_xml(clicks):
    """clicks: dict click_number -> list of (spid, 'in'|'out')."""
    nid = [2]

    def nxt():
        nid[0] += 1
        return nid[0]

    pars = []
    for k in sorted(clicks):
        outer, inner = nxt(), nxt()
        effs = []
        for j, (spid, kind) in enumerate(clicks[k]):
            effs.append(effect(nxt(), nxt(), spid, kind, j == 0))
        pars.append(
            f'<p:par><p:cTn id="{outer}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>'
            f'<p:par><p:cTn id="{inner}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
            + "".join(effs) + "</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>"
        )
    return (
        '<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
        '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
        + "".join(pars) +
        '</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
        '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
        '</p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>'
    )


def process_slide(xml):
    counter = [0]
    tagged = []  # (new_id, in, out)

    def renum(m):
        old_name = m.group(2)
        counter[0] += 1
        new_id = counter[0]
        t = TAG.search(old_name)
        if t:
            tagged.append((new_id, int(t.group(1)), int(t.group(2))))
        return f'<p:cNvPr id="{new_id}" name="{old_name}"'

    xml = CNVPR.sub(renum, xml)
    clicks = defaultdict(list)
    for spid, i, o in tagged:
        if i > 0:
            clicks[i].append((spid, "in"))
        if o > 0:
            clicks[o].append((spid, "out"))
    xml = re.sub(r"<p:timing>.*?</p:timing>", "", xml, flags=re.S)
    if clicks:
        t = timing_xml(clicks)
        if "</p:clrMapOvr>" in xml:
            xml = xml.replace("</p:clrMapOvr>", "</p:clrMapOvr>" + t, 1)
        else:
            xml = xml.replace("</p:sld>", t + "</p:sld>", 1)
    return xml, len(clicks), len(tagged)


def main():
    src = sys.argv[1]
    dst = sys.argv[2] if len(sys.argv) > 2 else src
    zin = zipfile.ZipFile(src)
    items = [(i, zin.read(i.filename)) for i in zin.infolist()]
    zin.close()
    total_clicks = total_objs = 0
    with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as zout:
        for info, data in items:
            if re.fullmatch(r"ppt/slides/slide\d+\.xml", info.filename):
                new, nc, no = process_slide(data.decode("utf-8"))
                total_clicks += nc
                total_objs += no
                data = new.encode("utf-8")
            if info.filename.endswith('/'):
                continue          # drop folder entries (some cloud viewers reject them)
            zout.writestr(info, data)
    print(f"animations: {total_clicks} clicks, {total_objs} tagged objects -> {dst}")


if __name__ == "__main__":
    main()

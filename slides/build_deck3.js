// Midterm deck v2 (Vietnamese): every slide is built from click-by-click beats (Appear / Disappear).
// Elements are tagged through their object name  "#in<k>#out<m>#"  and add_animations.py turns the tags into
// PowerPoint animations.  PREVIEW_STATE=<k> renders the slide as it looks after k clicks (for layout checks).
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const { execFileSync } = require("child_process");
const { applyTheme } = require("/root/.claude/skills/synced/780d3b40-3ae9-4cb6-b0cf-25345e3f12e3_bfb72136-ca67-4fae-8de9-7017cd287932/pptx/scripts/apply_theme.js");

const S = JSON.parse(fs.readFileSync("/home/user/kpdl/results/summary.json", "utf8"));
const PREVIEW = process.env.PREVIEW_STATE === undefined ? null : Number(process.env.PREVIEW_STATE);
const OUT = process.env.OUT_FILE || "/home/user/kpdl/slides/KPDL_GiuaKy_LexicalEntailment.pptx";
const FIG1 = "/home/user/kpdl/slides/assets/figure1.png";

const THEME = {
  name: "LexNLI", headFontFace: "Cambria", bodyFontFace: "Calibri",
  colors: { dk1: "262B33", lt1: "FFFFFF", dk2: "4B5563", lt2: "F3F4F6", accent1: "0072B2", accent2: "E69F00",
            accent3: "D55E00", accent4: "7F8FA3", accent5: "009E73", accent6: "CC79A7", hlink: "0072B2", folHlink: "7F8FA3" },
};
const HEX = { ink: "262B33", teal: "0072B2", amber: "E69F00", brick: "D55E00", slate: "7F8FA3", sage: "009E73", mist: "F3F4F6", mid: "4B5563", grey: "9CA3AF", line: "E1E4E8", pale: "E3EEF7", soft: "C9CED6" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Explaining Textual Entailment with Lexical Entailments - Báo cáo giữa kỳ";
pres.author = "Nguyễn Hữu Cảnh, Đinh Tuấn Phong";
const C = pres.SchemeColor;

pres.defineSlideMaster({ title: "DARK", background: { color: HEX.ink }, objects: [],
  slideNumber: { x: 12.3, y: 7.0, w: 0.5, h: 0.3, fontFace: "Calibri", fontSize: 11, color: HEX.soft } });
pres.defineSlideMaster({
  title: "CONTENT", background: { color: "FFFFFF" },
  objects: [
    { text: { text: "Khai phá dữ liệu · Báo cáo giữa kỳ", options: { x: 0.6, y: 7.0, w: 8, h: 0.3, fontFace: "Calibri", fontSize: 11, color: C.text2 } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.3, w: 12.1, h: 0.85, fontFace: "Cambria", fontSize: 28, bold: true, color: C.text1, align: "left", valign: "middle", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.3, y: 7.0, w: 0.5, h: 0.3, fontFace: "Calibri", fontSize: 11, color: C.text2 },
});

const TX = { fontFace: "Calibri", color: C.text1, margin: 0, isTextBox: true };
const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
const sg = (v) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1);

// ------------------------------------------------------------------ animation plumbing
let CUR = null, uid = 0, nSlides = 0;
const METAS = [];
const seen = new Set();
const visible = (i, o) => PREVIEW === null || (i <= PREVIEW && (o === 0 || o > PREVIEW));
function wrap(raw, meta) {
  const ok = () => !CUR || visible(CUR.i, CUR.o);
  const inj = (o) => Object.assign({}, o, { objectName: CUR ? `#in${CUR.i}#out${CUR.o}# ${CUR.label} ${++uid}` : `obj ${++uid}` });
  return {
    meta,
    addText(t, o) { if (ok()) raw.addText(t, inj(o)); },
    addShape(sh, o) { if (ok()) raw.addShape(sh, inj(o)); },
    addImage(o) { if (ok()) raw.addImage(inj(o)); },
    addTable(r, o) { if (ok()) raw.addTable(r, inj(o)); },
    addChart(t, d, o) { if (ok()) raw.addChart(t, d, inj(o)); },
  };
}
// step(s, i, o, label, fn): everything drawn by fn appears on click i and (if o>0) disappears on click o
function step(s, i, o, label, fn) {
  const ev = s.meta.events;
  if (i) (ev[i] = ev[i] || []).push("hiện: " + label);
  if (o) (ev[o] = ev[o] || []).push("ẩn: " + label);
  const prev = CUR;
  CUR = { i, o: o || 0, label: label.replace(/[#"<>&]/g, "").slice(0, 36) };
  fn();
  CUR = prev;
}
function slide(title, section, script, optional) {
  if (section && !seen.has(section)) { pres.addSection({ title: section }); seen.add(section); }
  const raw = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  raw.addText(title, { placeholder: "title" });
  const meta = { events: {}, script: script || "", raw, optional: !!optional, title };
  METAS.push(meta);
  nSlides++;
  return wrap(raw, meta);
}
function darkSlide(script, darkTitle) {
  const raw = pres.addSlide({ masterName: "DARK" });
  const meta = { events: {}, script: script || "", raw, title: darkTitle || "" };
  METAS.push(meta);
  nSlides++;
  return wrap(raw, meta);
}


// stage tracker (method slides): four chips at the top-right; the active ones are filled
const STAGES = ["① Dữ liệu", "② Prompt & LLM", "③ Nội tại", "④ Ngoại tại"];
function tracker(s, active) {
  STAGES.forEach((t, i) => {
    const on = active.includes(i + 1), x = 6.15 + i * 1.66;
    s.addShape(pres.ShapeType.roundRect, { x, y: 0.07, w: 1.58, h: 0.26, rectRadius: 0.06, fill: { color: on ? HEX.teal : HEX.mist }, line: { color: on ? HEX.teal : HEX.line } });
    s.addText(t, { x, y: 0.07, w: 1.58, h: 0.26, align: "center", valign: "middle", fontFace: "Calibri", fontSize: 10.5, bold: on, color: on ? "FFFFFF" : HEX.mid, margin: 0, isTextBox: true });
  });
}

// ------------------------------------------------------------------ drawing helpers
const card = (s, x, y, w, h, fill) => s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.1, fill: { color: fill || HEX.mist }, line: { color: fill || HEX.mist } });
function badge(s, x, y, d, t, color) {
  s.addShape(pres.ShapeType.ellipse, { x, y, w: d, h: d, fill: { color: color || HEX.teal }, line: { color: color || HEX.teal } });
  s.addText(t, { x, y, w: d, h: d, align: "center", valign: "middle", fontFace: "Calibri", fontSize: 15, bold: true, color: "FFFFFF", margin: 0, isTextBox: true });
}
const arrow = (s, x1, y1, x2, y2) => s.addShape(pres.ShapeType.line, { x: x1, y: y1, w: x2 - x1, h: y2 - y1, line: { color: HEX.mid, width: 2, endArrowType: "triangle" } });
const T = (s, text, x, y, w, h, o) => s.addText(text, { ...TX, x, y, w, h, valign: "top", ...(o || {}) });
const H = (s, text, x, y, w, color) => T(s, text, x, y, w, 0.4, { fontFace: "Cambria", fontSize: 18, bold: true, color: color || HEX.ink, valign: "middle" });
const bulletAt = (s, text, x, y, w, h, size) => T(s, text, x, y, w, h, { fontSize: size || 16, bullet: true });
const bulletsArr = (arr, size, color) => arr.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < arr.length - 1, paraSpaceAfter: 6, fontSize: size || 15, ...(color ? { color } : {}) } }));
function stat(s, x, y, w, big, label, color) {
  T(s, big, x, y, w, 0.8, { fontFace: "Cambria", fontSize: 38, bold: true, color: color || HEX.teal, valign: "middle" });
  T(s, label, x, y + 0.82, w, 0.6, { fontSize: 13, color: C.text2 });
}
function darkCard(s, x, y, w, h, runs, size) {
  card(s, x, y, w, h, HEX.ink);
  T(s, runs, x + 0.22, y + 0.08, w - 0.44, h - 0.16, { fontSize: size || 14, valign: "middle", color: "FFFFFF" });
}
function code(s, x, y, w, h, lines, size) {
  card(s, x, y, w, h, HEX.ink);
  const runs = lines.map((l, i) => { const o = typeof l === "string" ? { t: l } : l; return { text: o.t, options: { fontFace: "Courier New", fontSize: size || 13, color: o.c || "FFFFFF", breakLine: i < lines.length - 1 } }; });
  s.addText(runs, { x: x + 0.2, y: y + 0.1, w: w - 0.4, h: h - 0.2, margin: 0, isTextBox: true, valign: "middle" });
}
function table(s, rows, x, y, colW, o) {
  o = o || {};
  const data = rows.map((r, i) => r.map((c, j) => {
    const hd = i === 0 && !o.noHeader, z = i + (o.shift || 0);
    const base = { fontFace: "Calibri", fontSize: o.fs || 13, valign: "middle", bold: hd || (o.boldFirstCol && j === 0), color: hd ? "FFFFFF" : HEX.ink,
      fill: { color: hd ? HEX.ink : (z % 2 ? "FFFFFF" : HEX.mist) }, align: (o.align && o.align[j]) || (j === 0 ? "left" : "center") };
    return (c !== null && typeof c === "object") ? { text: String(c.text), options: { ...base, ...(c.options || {}) } } : { text: String(c), options: base };
  }));
  s.addTable(data, { x, y, colW, rowH: o.rowH || 0.5, border: { type: "solid", pt: 0.5, color: HEX.line }, margin: [0.04, 0.1, 0.04, 0.1] });
}
const chartBase = { titleFontFace: "Calibri", titleFontSize: 13, titleColor: HEX.ink, dataLabelFontFace: "Calibri", dataLabelColor: HEX.ink, dataLabelFontSize: 11, catAxisLabelColor: HEX.mid, catAxisLabelFontSize: 11, catAxisLabelFontFace: "Calibri", valAxisLabelColor: HEX.mid, valAxisLabelFontSize: 10, valAxisLabelFontFace: "Calibri", valGridLine: { color: HEX.line, size: 0.5 }, catGridLine: { style: "none" }, showTitle: true };
const short = { "anthropic/claude-sonnet-4.5": "Sonnet 4.5", "google/gemini-3.1-flash-lite": "Gem 3.1 FL", "google/gemini-3.5-flash": "Gem 3.5 Fl", "openai/gpt-5.4": "GPT-5.4", "anthropic/claude-haiku-4.5": "Haiku 4.5", "openai/gpt-5.4-mini": "GPT-5.4 mini", "openai/gpt-oss-20b": "GPT-OSS 20B", "google/gemma-3-4b-it": "Gemma 3 4B" };
const impLookup = (model, prefix) => S.imp_claude.find((r) => r.model === model && r.system.startsWith(prefix));
const SEC1 = "I. Trực giác và bài toán", SEC2 = "II. Phương pháp (trọng tâm)", SEC3 = "III. Thực nghiệm và kết quả", SEC4 = "IV. Cải tiến", SEC5 = "V. Mở rộng và kết luận";

// ================================================================== 1. Title
{
  const s = darkSlide("Giới thiệu đề tài, nhóm và môn học.", "Trang bìa");
  T(s, "TRƯỜNG ĐẠI HỌC CÔNG NGHỆ · ĐẠI HỌC QUỐC GIA HÀ NỘI", 0.8, 0.6, 11.5, 0.4, { fontSize: 14, color: HEX.soft, charSpacing: 2 });
  T(s, "Explaining Textual Entailment with Lexical Entailments", 0.8, 1.7, 11.8, 1.5, { fontFace: "Cambria", fontSize: 44, bold: true, color: "FFFFFF" });
  T(s, "Dùng LLM cung cấp quan hệ từ vựng cho chứng minh hình thức", 0.8, 3.35, 11.8, 0.6, { fontFace: "Cambria", fontSize: 26, color: HEX.amber, italic: true });
  T(s, "de Jong, Morača, Cesari, Abzianidze · arXiv:2609.32491 [cs.CL], 09/2026", 0.8, 4.25, 11.8, 0.4, { fontSize: 16, color: HEX.soft });
  T(s, [{ text: "Báo cáo giữa kỳ – Khai phá dữ liệu", options: { bold: true, breakLine: true } }, { text: "Học kỳ 1, năm học 2026–2027 · Nhóm: Nguyễn Hữu Cảnh – Đinh Tuấn Phong" }], 0.8, 5.6, 11.8, 0.9, { fontSize: 18, color: "FFFFFF" });
}

// ================================================================== 2. Context + idea + Figure 1
{
  const s = slide("Bối cảnh: LLM suy luận tốt nhưng ta không biết nó dùng tri thức gì", SEC1, "Mỗi lần bấm là một ý. Ý cuối cùng đưa ra hình minh hoạ của paper.");
  step(s, 1, 0, "NLI là gì (P, H)", () => bulletAt(s, "NLI: cho tiền đề P và giả thuyết H – P có kéo theo H không?", 0.6, 1.45, 6.2, 0.9, 18));
  step(s, 2, 0, "LLM giỏi nhưng là hộp đen", () => bulletAt(s, "LLM đạt kết quả cao nhưng là “hộp đen”: không rõ nó dùng tri thức từ vựng nào, có đúng không.", 0.6, 2.45, 6.2, 1.1, 18));
  step(s, 3, 0, "LangPro minh bạch nhưng thiếu từ vựng", () => bulletAt(s, "LangPro (bộ chứng minh) minh bạch, kiểm tra được từng bước, nhưng thiếu tri thức từ vựng (WordNet không phủ hết).", 0.6, 3.65, 6.2, 1.2, 18));
  step(s, 4, 0, "Ý tưởng: phân vai", () => darkCard(s, 0.6, 5.0, 6.2, 1.7, [{ text: "Ý tưởng của paper: phân vai", options: { bold: true, color: HEX.amber, breakLine: true } }, { text: "LLM chỉ đề xuất quan hệ kéo theo từ vựng; LangPro làm phần suy luận và kết luận.", options: { color: "FFFFFF" } }], 17));
  step(s, 5, 0, "Figure 1 của paper", () => {
    s.addImage({ path: FIG1, x: 7.95, y: 1.35, w: 4.4, h: 5.016, altText: "Figure 1 của paper: bài toán NLI, LEX do LLM sinh ra, đánh giá nội tại và ngoại tại với LangPro" });
    T(s, "Nguồn: Figure 1, de Jong et al. (2026).", 7.1, 6.45, 5.65, 0.4, { fontSize: 11, color: C.text2, align: "center" });
  });
}

// ================================================================== 3. Authors
{
  const s = slide("Tác giả và công bố", SEC1, "Nhấn mạnh: đây là công bố đầu của ba sinh viên; số trích dẫn là của tác giả liên hệ.");
  const people = [["Jorryt de Jong", "Tác giả đầu (first author) · tác giả repo kbprojection · ACL Anthology: 1 bài"], ["Stefan Morača", "Tác giả 2 · pipeline agentic · ACL Anthology: 1 bài"], ["Ettore Cesari", "Tác giả 3 · thư viện kbprojection (MIT) · ACL Anthology: 1 bài"]];
  step(s, 1, 0, "Ba tác giả sinh viên", () => people.forEach((p, i) => {
    const x = 0.6 + i * 2.62;
    card(s, x, 1.45, 2.45, 2.0);
    T(s, p[0], x + 0.15, 1.6, 2.15, 0.6, { fontFace: "Cambria", fontSize: 17, bold: true });
    T(s, "Utrecht University", x + 0.15, 2.2, 2.15, 0.3, { fontSize: 14, color: HEX.teal, bold: true, valign: "middle" });
    T(s, p[1], x + 0.15, 2.55, 2.15, 0.85, { fontSize: 13, color: C.text2 });
  }));
  step(s, 2, 0, "Lasha Abzianidze", () => {
    card(s, 0.6, 3.65, 7.7, 3.1);
    T(s, "Lasha Abzianidze (tác giả liên hệ)", 0.8, 3.8, 7.3, 0.4, { fontFace: "Cambria", fontSize: 19, bold: true, valign: "middle" });
    T(s, bulletsArr([
      "Assistant Professor, Linguistics – Institute for Language Sciences, Utrecht University",
      "Tác giả LangPro (EMNLP 2017 demo); PhD Tilburg 2017: “A natural proof system for natural language”",
      "Learning as Abduction (2020); SpaceNLI (2023); sách “Semantics and Deep Learning” (Cambridge, 2025)",
      "Google Scholar (11/2026): 1107 trích dẫn (793 từ 2021) · h-index 15 · i10-index 19",
    ], 14), 0.8, 4.3, 7.3, 2.3);
  });
  step(s, 3, 0, "Về bài báo", () => {
    card(s, 8.55, 1.45, 4.2, 5.3, HEX.ink);
    T(s, "Về bài báo", 8.8, 1.6, 3.7, 0.4, { fontFace: "Cambria", fontSize: 19, bold: true, color: HEX.amber, valign: "middle" });
    T(s, bulletsArr([
      "Công bố: AKBC 2026, 11th Workshop on Automated Knowledge Base Construction (ACL Anthology); arXiv:2609.32491v1, cs.CL",
      "Tài trợ NWO: “Towards Explainable Natural Language Reasoning for AI”",
      "Bài báo “phát triển từ đồ án sinh viên” trong môn Reasoning with Natural Language (TLMV25020, Utrecht); công bố đầu tiên của ba sinh viên, tác giả liên hệ là L. Abzianidze",
      "Mã & dữ liệu: github.com/jorrytdejong/kbprojection (MIT)",
      "Bài mới nên chưa có số trích dẫn để so sánh",
    ], 14, "FFFFFF"), 8.8, 2.1, 3.75, 4.5);
  });
}

// ================================================================== NEW. Intuition
{
  const s = slide("Ý tưởng cốt lõi: LLM cho từ vựng, LangPro chứng minh", SEC1, "Một ví dụ duy nhất đi hết trực giác của cả bài.");
  step(s, 1, 0, "Ví dụ P và H", () => {
    card(s, 0.6, 1.35, 12.15, 0.9, HEX.pale);
    T(s, [{ text: "P: ", options: { bold: true, color: HEX.teal } }, { text: "A zoo keeper holds a chinchilla.     " }, { text: "H: ", options: { bold: true, color: HEX.teal } }, { text: "A person holds a small animal." }], 0.85, 1.37, 11.65, 0.86, { fontSize: 20, valign: "middle" });
  });
  step(s, 2, 0, "Hai bên, mỗi bên một sở trường", () => {
    card(s, 0.6, 2.45, 5.95, 2.05);
    T(s, "LLM: biết nghĩa của từ", 0.85, 2.52, 5.5, 0.45, { fontFace: "Cambria", fontSize: 18, bold: true, color: HEX.teal, valign: "middle" });
    T(s, bulletsArr(["Biết chinchilla là một con vật nhỏ, zoo keeper là một người", "Nhưng không chứng minh được, và có thể nói sai"], 14), 0.85, 3.05, 5.5, 1.4);
    card(s, 6.8, 2.45, 5.95, 2.05);
    T(s, "LangPro: chứng minh chặt chẽ", 7.05, 2.52, 5.5, 0.45, { fontFace: "Cambria", fontSize: 18, bold: true, color: HEX.brick, valign: "middle" });
    T(s, bulletsArr(["Kiểm tra từng bước, truy vết được", "Nhưng không biết chinchilla là gì nếu WordNet thiếu: trả neutral"], 14), 7.05, 3.05, 5.5, 1.4);
  });
  step(s, 3, 0, "Ghép lại", () => {
    arrow(s, 6.68, 4.55, 6.68, 4.75);
    darkCard(s, 0.6, 4.8, 12.15, 0.95, [{ text: "Ghép lại: ", options: { bold: true, color: HEX.amber } }, { text: "LLM viết chinchilla ⊑ small animal và zoo keeper ⊑ person; LangPro nhận làm giả thiết rồi chứng minh P kéo theo H.", options: { color: "FFFFFF" } }], 16);
  });
  step(s, 4, 0, "Nếu LLM sai thì sao", () => {
    card(s, 0.6, 5.9, 12.15, 1.0, HEX.mist);
    T(s, [{ text: "Nếu LLM sai? ", options: { bold: true, color: HEX.brick } }, { text: "Viết chinchilla ⊑ car thì không chứng minh được H (vẫn neutral). Nhưng quan hệ sai cũng có thể dẫn tới chứng minh sai, nên phải đo hai thứ: quan hệ có đúng không (nội tại) và có giúp giải bài không (ngoại tại)." }], 0.85, 5.92, 11.65, 0.96, { fontSize: 14.5, valign: "middle" });
  });
}

// ================================================================== 4. Problem statement
{
  const s = slide("Phát biểu bài toán LEX-NLI", SEC1, "Bốn tính chất của LEX, mỗi tính chất một lần bấm kèm ví dụ.");
  step(s, 1, 0, "Đầu vào / đầu ra", () => {
    card(s, 0.6, 1.4, 6.0, 2.2);
    T(s, "Đầu vào", 0.85, 1.5, 5.5, 0.35, { fontSize: 14, bold: true, color: HEX.teal, valign: "middle" });
    T(s, "Cặp (P, H) có nhãn entailment (từ SNLI/SICK).", 0.85, 1.9, 5.5, 0.55, { fontSize: 16 });
    T(s, "Đầu ra", 0.85, 2.5, 5.5, 0.35, { fontSize: 14, bold: true, color: HEX.teal, valign: "middle" });
    T(s, "Nhãn suy diễn + tập LEX = { a ⊑ b } nhỏ nhất giải thích vì sao H được suy ra từ P.", 0.85, 2.9, 5.5, 0.65, { fontSize: 16 });
  });
  const props = [["Tối thiểu", "bỏ quan hệ không cần, không chỉ “bỏ tính từ”"], ["Lemma hoá", "không mạo từ, trợ động từ, “to”, giới ngữ"], ["Đúng hướng", "arg1 cụ thể hơn arg2 (obese ⊑ fat)"], ["Định dạng", "đầu ra có cấu trúc, so sánh tự động"]];
  const ex = [
    [1, 1.4, "P: A person who is obese is holding a chinchilla.\nH: A fat person is holding a small animal.", "{ chinchilla ⊑ small animal, obese ⊑ fat }"],
    [2, 2.75, "P: A woman dressed in red clothing is dancing inside a crowd.\nH: A woman in red is dancing in a crowd.", "{ }   LEX rỗng: chỉ cần cú pháp"],
    [3, 4.1, "Sai: entails(starts up, is running)", "Đúng: entails(start up, run)"],
    [4, 5.45, "P: No person is cooking.\nH: No cook is cooking in the kitchen.", "{ cook ⊑ person }   phủ định đảo hướng"],
  ];
  const clickOf = [2, 3, 4, 5]; // property k appears on click clickOf[k]
  props.forEach((p, k) => step(s, clickOf[k], 0, "Tính chất: " + p[0], () => {
    const y = 3.85 + k * 0.74;
    badge(s, 0.6, y, 0.45, String(k + 1));
    T(s, [{ text: p[0] + ": ", options: { bold: true } }, { text: p[1] }], 1.2, y, 5.4, 0.7, { fontSize: 15, valign: "middle" });
  }));
  // examples: the first appears with the problem statement (click 1), the others with their property
  // example k appears together with its property (the first one with the problem statement)
  ex.forEach((e, k) => step(s, k + 1, 0, "Ví dụ " + (k + 1), () => {
    const y = e[1];
    card(s, 6.9, y, 5.85, 1.22);
    T(s, e[2], 7.1, y + 0.08, 5.45, 0.65, { fontSize: 13, color: C.text2 });
    T(s, e[3], 7.1, y + 0.76, 5.45, 0.4, { fontFace: "Cambria", fontSize: 16, bold: true, color: HEX.ink, valign: "middle" });
  }));
}

// ================================================================== 5. Contributions + layout
{
  const s = slide("Đóng góp chính và bố cục bài báo", SEC1, "Ba đóng góp tương ứng ba phần nhóm sẽ tái hiện.");
  const cs = [["1", "Tập kiểm thử", "362 bài entailment (SNLI+SICK) kèm 1–4 tập LEX tham chiếu do người gán nhãn."],
              ["2", "Đánh giá nội tại", "8 LLM (GPT-5.4, Claude 4.5, Gemini 3.x, GPT-OSS, Gemma 3) trên EM và micro-F1, so với đáp án của người."],
              ["3", "Đánh giá ngoại tại", "LLM làm bộ sinh KB (kho quan hệ) cho LangPro: one-shot và agentic, trên 1000 bài SNLI; đo số bài chứng minh được."]];
  cs.forEach((c, i) => step(s, i + 1, 0, "Đóng góp " + c[0], () => {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.45, 3.9, 2.9);
    badge(s, x + 0.2, 1.65, 0.55, c[0]);
    T(s, c[1], x + 0.9, 1.65, 2.9, 0.55, { fontFace: "Cambria", fontSize: 18, bold: true, valign: "middle" });
    T(s, c[2], x + 0.2, 2.4, 3.5, 1.85, { fontSize: 15 });
  }));
  step(s, 4, 0, "Bố cục bài báo", () => {
    H(s, "Bố cục", 0.6, 4.55, 4);
    ["§1–2 Giới thiệu, công trình liên quan", "§3 Giải thích có cấu trúc bằng LEX", "§4 Xây dựng tập kiểm thử", "§5 LEX cho chứng minh hình thức", "§6–7 Thí nghiệm, kết quả", "§8–9 Phân tích, kết luận"].forEach((t, i) =>
      T(s, t, 0.6 + (i % 2) * 6.1, 5.05 + Math.floor(i / 2) * 0.55, 5.9, 0.45, { fontSize: 15, valign: "middle" }));
  });
}

// ================================================================== 7. Method: pipeline, two evaluations
{
  const s = slide("Phương pháp: một pipeline, hai cách đánh giá", SEC2, "Sơ đồ rồi biến mất để nhường chỗ cho bảng so sánh nội tại và ngoại tại.");
  tracker(s, [1, 2, 3, 4]);
  step(s, 1, 0, "Điểm nhấn của phương pháp", () => T(s, "Điểm nhấn: LLM không dự đoán nhãn hay dịch sang logic – chỉ đề xuất tri thức từ vựng; LangPro tự quyết định tri thức đó có đủ để chứng minh hay không.", 0.6, 1.45, 8.2, 1.2, { fontSize: 20, color: HEX.mid, italic: true }));
  const box = (x, y, w, h, t, fill, col) => { card(s, x, y, w, h, fill); T(s, t, x + 0.1, y, w - 0.2, h, { fontSize: 16, bold: true, align: "center", valign: "middle", color: col || HEX.ink }); };
  step(s, 2, 6, "Pipeline: P,H → LLM → LEX", () => {
    box(0.6, 3.0, 2.2, 1.3, "Bài toán NLI\n(P, H)", HEX.mist);
    box(3.4, 3.0, 2.4, 1.3, "LLM + prompt\n(9 ví dụ, 6 quy tắc)", HEX.teal, "FFFFFF");
    box(6.4, 3.0, 2.1, 1.3, "Nhãn + tập LEX\n{ a ⊑ b }", HEX.mist);
    arrow(s, 2.8, 3.65, 3.4, 3.65); arrow(s, 5.8, 3.65, 6.4, 3.65);
  });
  step(s, 3, 6, "Nhánh nội tại", () => {
    arrow(s, 8.5, 3.45, 9.2, 2.45);
    card(s, 9.2, 1.45, 3.6, 2.15);
    T(s, [{ text: "Nội tại (intrinsic)", options: { bold: true, color: HEX.teal, breakLine: true } }, { text: "So LEX của LLM với 1–4 LEX người viết: EM, micro-F1 (+ lemma, + không phân biệt thứ tự). Dữ liệu: 362 bài." }], 9.35, 1.55, 3.3, 1.95, { fontSize: 16 });
  });
  step(s, 4, 6, "Nhánh ngoại tại", () => {
    arrow(s, 8.5, 3.85, 9.2, 5.2);
    card(s, 9.2, 3.95, 3.6, 2.75);
    T(s, [{ text: "Ngoại tại (extrinsic)", options: { bold: true, color: HEX.brick, breakLine: true } }, { text: "LEX → KB isa_wn(a,b) → LangPro (tableau). Đo số bài chứng minh được; one-shot vs agentic (critic → refine). Dữ liệu: 1000 bài SNLI." }], 9.35, 4.05, 3.3, 2.55, { fontSize: 16 });
  });
  step(s, 5, 6, "Điều kiện thí nghiệm", () => T(s, "Điều kiện thí nghiệm: 8 LLM × 5 lượt (nội tại); 5 LLM nhỏ trên 1000 bài SNLI (ngoại tại; ngân sách hạn chế).", 0.6, 4.9, 8.0, 1.2, { fontSize: 18, color: C.text2 }));
  step(s, 7, 0, "Bảng so sánh nội tại / ngoại tại", () => table(s, [
    ["", "Nội tại (intrinsic)", "Ngoại tại (extrinsic)"],
    ["Câu hỏi", "LEX của LLM có giống LEX người viết không?", "KB từ LLM có giúp LangPro chứng minh được không?"],
    ["Dữ liệu", "362 bài (có đáp án mẫu của người)", "1000 bài SNLI entailment (không cần đáp án người)"],
    ["Luồng", "(P, H) → LLM → nhãn + LEX → so với tham chiếu", "(P, H) → LLM → LEX → KB → LangPro → entailment / neutral"],
    ["Chỉ số", "EM, micro-P/R/F1 (%)", "số bài chứng minh được trên 1000"],
    ["Điều kiện", "8 LLM × 5 lượt", "5 LLM nhỏ (ngân sách)"],
  ], 0.6, 2.75, [1.9, 5.1, 5.15], { fs: 15, rowH: [0.5, 0.7, 0.7, 0.8, 0.6, 0.6], boldFirstCol: true }));
}

// ================================================================== 6. Data
{
  const t2 = S.table2.stats;
  const s = slide("Dữ liệu: 362 bài entailment, nhiều tham chiếu LEX", SEC2, "IAA là mốc: người so với người đạt EM 80,9 và F1 84,9.");
  tracker(s, [1]);
  step(s, 1, 0, "362 bài, 1108 tập LEX", () => {
    stat(s, 0.6, 1.45, 2.8, String(t2.total_problems), "bài toán (280 SNLI · 82 SICK)");
    stat(s, 3.6, 1.45, 2.8, String(t2.total_lex), "tập LEX tham chiếu (kể cả LEX thứ 4)", HEX.brick);
  });
  step(s, 2, 0, "IAA: người so với người", () => {
    stat(s, 6.6, 1.45, 2.8, "80.9 %", "EM trung bình giữa người gán nhãn (IAA)", HEX.mid);
    stat(s, 9.6, 1.45, 3.2, "84.9 %", "micro-F1 trung bình giữa người gán nhãn", HEX.slate);
  });
  step(s, 3, 0, "Quy trình xây dựng", () => {
    H(s, "Quy trình xây dựng", 0.6, 3.45, 6);
    ["Mỗi tác giả chọn 70–100 bài entailment (20–30 % có LEX rỗng)", "Mỗi bài được 2 người khác gán LEX độc lập → 3 LEX/bài", "Adjudication: sửa lỗi, giữ biến thể hợp lệ, thêm LEX thứ 4 (22 bài)"].forEach((t, i) => {
      badge(s, 0.6, 4.0 + i * 0.85, 0.5, String(i + 1));
      T(s, t, 1.3, 4.0 + i * 0.85, 5.3, 0.7, { fontSize: 15, valign: "middle" });
    });
  });
  step(s, 4, 0, "Phân bố kích thước LEX", () => s.addChart(pres.charts.BAR, [{ name: "Tỉ lệ LEX (%)", labels: ["0 quan hệ", "1 quan hệ", "2 quan hệ", "≥3 quan hệ"], values: [t2.size0_pct, t2.size1_pct, t2.size2_pct, t2.size3plus_pct].map((v) => Math.round(v * 10) / 10) }], {
    ...chartBase, x: 7.2, y: 3.4, w: 5.6, h: 3.4, barDir: "col", chartColors: [HEX.teal], title: "Phân bố kích thước LEX (%)", titleFontSize: 14,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 12, dataLabelFormatCode: "0.0", showLegend: false, catAxisLabelFontSize: 12, valAxisMaxVal: 60 }));
}

// ================================================================== N4. Data in code (data.py)
{
  const s = slide("Dữ liệu trong code: từ ô CSV đến tập quan hệ (data.py)", SEC2, "Một bài thật: hai người gán rỗng, một người gán field ⊑ grass, hai cột để trống.", true);
  tracker(s, [1]);
  const cols = ["Ettore", "Jorryt", "Lasha", "Stefan", "Alternative"], cw = [1.5, 1.6, 1.6, 1.6, 1.3], al = ["center", "center", "center", "center", "center"];
  step(s, 1, 0, "Ô CSV của một bài thật", () => {
    H(s, "CSV: bài “A dog in a field.” / “A dog is in grass.”", 0.6, 1.3, 7.6);
    table(s, [cols, ["(ô trống)", "NO_RELATION", "NO_RELATION", "(field, grass)", "(ô trống)"]], 0.6, 1.8, cw, { fs: 14, rowH: [0.5, 0.6], align: al });
  });
  step(s, 2, 0, "parse_lex_cell: ô thành tập", () => {
    arrow(s, 3.2, 2.95, 3.2, 3.45);
    T(s, "parse_lex_cell", 3.4, 2.97, 3.5, 0.45, { fontFace: "Courier New", fontSize: 14, color: HEX.teal, bold: true, valign: "middle" });
    table(s, [cols, ["None", "frozenset()", "frozenset()", "{(field, grass)}", "None"]], 0.6, 3.55, cw, { fs: 13, rowH: [0.5, 0.6], align: al });
  });
  const cards = [["(ô trống) → None", "Người đó không gán bài này: bỏ khỏi refs, không dùng để so sánh."], ["NO_RELATION → frozenset()", "Đáp án hợp lệ: bài suy ra được mà không cần quan hệ từ vựng nào."], ["“(a, b); (c, d)” → {(a,b), (c,d)}", "Regex tách từng cặp; norm_text: chữ thường, bỏ “?”, gọn khoảng trắng."]];
  step(s, 3, 0, "Ba kiểu nội dung của một ô", () => cards.forEach((c, k) => {
    const y = 1.35 + k * 1.7;
    card(s, 8.5, y, 4.25, 1.55);
    T(s, c[0], 8.7, y + 0.08, 3.9, 0.45, { fontSize: 15, bold: true, color: HEX.teal, valign: "middle" });
    T(s, c[1], 8.7, y + 0.55, 3.9, 0.95, { fontSize: 14 });
  }));
  step(s, 4, 0, "Item và frozenset", () => {
    code(s, 0.6, 4.85, 7.6, 1.4, ["Item(id, premise, hypothesis, gold_label,", "     refs = {Jorryt: ∅, Lasha: ∅, Stefan: {(field, grass)}})", "load_items() → 362 Item · dataset_statistics() → Table 2"], 12);
    T(s, "frozenset: băm được (làm phần tử của set, như trong dataset_statistics) và không sửa được, nên đáp án không bị đổi nhầm.", 0.6, 6.35, 7.6, 0.55, { fontSize: 13, color: HEX.mid });
  });
}

// ================================================================== 8. Prompt
{
  const s = slide("Prompt: quy tắc định dạng + 9 ví dụ + hiệu chỉnh độ chính xác", SEC2, "Bốn khối ghép thành prompt; biểu đồ là ablation ở Appendix C.");
  tracker(s, [2]);
  const blocks = [["HEADER", "Định nghĩa + 6 luật: hợp lý, không bỏ tính từ, không trợ động từ, lemma, không mạo từ, không giới ngữ"], ["EXAMPLES", "9 ví dụ (8 entailment, 1 non-entailment), kèm “unwanted output” + giải thích"], ["CALIBRATION", "Hiệu chỉnh: chỉ xuất quan hệ cần thiết, không dùng suy diễn xã hội / sự kiện"]];
  blocks.forEach((b, k) => step(s, k + 1, 0, "Khối " + b[0], () => {
    const y = 1.4 + k * 1.3;
    card(s, 0.6, y, 6.4, 1.15);
    T(s, b[0], 0.8, y + 0.1, 5.9, 0.35, { fontFace: "Courier New", fontSize: 14, bold: true, color: HEX.teal, valign: "middle" });
    T(s, b[1], 0.8, y + 0.48, 5.9, 0.62, { fontSize: 13 });
  }));
  step(s, 4, 0, "Khối FOOTER: khuôn đầu ra", () => {
    T(s, "FOOTER: khuôn đầu ra", 0.6, 5.3, 6.4, 0.35, { fontFace: "Courier New", fontSize: 14, bold: true, color: HEX.teal, valign: "middle" });
    code(s, 0.6, 5.7, 6.4, 1.05, ["answer: entailment", "relations: { entails(start up, run) }"], 15);
  });
  step(s, 5, 0, "Ablation: 4 mức prompt", () => s.addChart(pres.charts.BAR, [{ name: "micro-F1 (%)", labels: ["Zero-shot cơ bản", "Zero-shot + quy tắc", "Few-shot", "Few-shot precision"], values: [43.8, 53.5, 65.2, 69.2] }], {
    ...chartBase, x: 7.3, y: 1.4, w: 5.5, h: 4.2, barDir: "col", chartColors: [HEX.teal], title: "Chọn prompt (Appendix C): micro-F1 trung bình 4 mô hình", titleFontSize: 14,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 12, dataLabelFormatCode: "0.0", showLegend: false, catAxisLabelFontSize: 12, valAxisMaxVal: 80, valAxisMinVal: 0 }));
  step(s, 6, 0, "Chọn mức cuối, đối chiếu prompt", () => darkCard(s, 7.3, 5.75, 5.5, 1.0, [{ text: "Chọn mức cuối ", options: { bold: true, color: HEX.amber } }, { text: "(few-shot + calibration). Nhóm chép tay prompt và đối chiếu với bản tác giả dùng: giống từng dòng (129/129).", options: { color: "FFFFFF" } }], 13));
}

// ================================================================== N3. One problem through the pipeline
{
  const s = slide("Một bài đi qua toàn bộ pipeline (ví dụ thật)", SEC2, "Bài có thật trong dữ liệu; câu trả lời là lượt 1 thật của Haiku 5.5.");
  tracker(s, [2]);
  const rows = [
    ["data.py · load_items", [{ text: "P: The lady is slicing a tomato · H: Someone is cutting a tomato", options: { breakLine: true } }, { text: "Đáp án: Jorryt, Lasha, Stefan đều { lady ⊑ someone, slice ⊑ cut }", options: { color: HEX.mid } }]],
    ["prompt.py · build_prompt", [{ text: "Prompt 6.931 ký tự = luật + 9 ví dụ + calibration + khuôn đầu ra. Đuôi prompt:", options: { breakLine: true } }, { text: "premise: The lady is slicing a tomato / hypothesis: Someone is cutting a tomato / correct output:", options: { fontFace: "Courier New", fontSize: 11, color: HEX.mid } }]],
    ["llm.py · call_claude", [{ text: "Một lời gọi độc lập, không công cụ, không lưu phiên → câu trả lời thô (lượt 1):", options: { breakLine: true } }, { text: "answer: entailment   relations: { entails(lady, person), entails(slice, cut) }", options: { fontFace: "Courier New", fontSize: 11, color: HEX.mid } }]],
    ["parse.py · parse_response", [{ text: "('entailment',  { (lady, person), (slice, cut) })", options: { fontFace: "Courier New", fontSize: 13 } }]],
    ["scoring.py · score_item", [{ text: "So với 3 đáp án: TP = 1, FP = 1, FN = 1, EM sai (lady ⊑ person khác lady ⊑ someone)", options: {} }]],
  ];
  rows.forEach((r, k) => step(s, k + 1, 0, r[0], () => {
    const y = 1.3 + k * 0.97;
    card(s, 0.6, y, 12.15, 0.87);
    badge(s, 0.75, y + 0.22, 0.42, String(k + 1), k === 4 ? HEX.brick : HEX.teal);
    T(s, r[0], 1.35, y, 2.9, 0.87, { fontFace: "Courier New", fontSize: 12, bold: true, color: HEX.teal, valign: "middle" });
    T(s, r[1], 4.35, y, 8.2, 0.87, { fontSize: 14, valign: "middle" });
  }));
  step(s, 6, 0, "Lượt khác của cùng bài", () => darkCard(s, 0.6, 6.2, 12.15, 0.7, [{ text: "Lượt 2–5 của cùng bài: ", options: { bold: true, color: HEX.amber } }, { text: "entails(lady, someone) → TP = 2, EM đúng. LLM không ổn định giữa các lượt, nên paper chạy 5 lượt và nhóm thử bỏ phiếu.", options: { color: "FFFFFF" } }], 14));
}

// ================================================================== 9. Metrics (scoring.py)
{
  const s = slide("Độ đo: chấm một bài rồi cộng dồn", SEC2, "Phần trái là quy tắc, phần phải là ví dụ; ví dụ biến mất trước khi sang quy tắc tiếp theo.");
  tracker(s, [3]);
  const rules = [[1, "So với mọi tham chiếu, lấy khớp tốt nhất", "Mỗi bài có 1–4 đáp án mẫu; chấm với từng đáp án, giữ đáp án có (F1, TP, −FP, −FN) lớn nhất."],
                 [2, "TP, FP, FN và EM", "TP: LLM viết, người cũng viết. FP: LLM thừa. FN: LLM sót. EM: bằng nguyên một đáp án mẫu."],
                 [4, "micro: cộng dồn rồi mới tính", "Cộng TP, FP, FN của mọi bài, rồi tính P, R, F1 một lần. Precision không xác định → 100."],
                 [6, "Dự đoán non-entailment bị phạt", "Coi là một quan hệ giả không khớp đáp án nào, kể cả đáp án rỗng: +1 FP, EM sai."]];
  rules.forEach((r, k) => step(s, r[0], 0, r[1], () => {
    const y = 1.4 + k * 1.35;
    card(s, 0.6, y, 5.7, 1.2);
    T(s, r[1], 0.8, y + 0.08, 5.3, 0.4, { fontSize: 16, bold: true, color: HEX.teal, valign: "middle" });
    T(s, r[2], 0.8, y + 0.5, 5.3, 0.7, { fontSize: 14 });
  }));
  step(s, 1, 3, "Ví dụ best-match", () => {
    H(s, "Ví dụ: LLM viết {a⊑b, c⊑d}", 6.7, 1.4, 6);
    table(s, [["Đáp án mẫu", "TP", "FP", "FN", "F1"], ["Ettore {a⊑b}", 1, 1, 0, "0.67"], ["Stefan {a⊑b, c⊑d}", 2, 0, 0, { text: "1.00", options: { bold: true, color: HEX.teal } }]], 6.7, 1.9, [2.55, 0.8, 0.8, 0.8, 1.1], { rowH: 0.55, fs: 15 });
    T(s, "Chọn Stefan (F1 cao nhất); EM đúng vì bằng đáp án của Stefan.", 6.7, 3.75, 6.0, 0.7, { fontSize: 15, color: HEX.mid });
  });
  step(s, 4, 5, "Ví dụ micro ba bài", () => {
    H(s, "Ví dụ: ba bài, cộng dồn", 6.7, 1.4, 6);
    table(s, [["Bài", "Đáp án mẫu", "LLM viết", "TP/FP/FN", "EM"], ["1", "{a⊑b, c⊑d}", "{a⊑b, c⊑d}", "2/0/0", "đúng"], ["2", "{e⊑f}", "{e⊑f, g⊑h}", "1/1/0", "sai"], ["3", "{}", "{}", "0/0/0", "đúng"]], 6.7, 1.9, [0.6, 1.8, 1.8, 1.2, 0.65], { rowH: 0.55, fs: 14 });
    T(s, "Tổng: TP=3, FP=1, FN=0 → P = 75 %, R = 100 %, F1 = 85,7 %, EM = 66,7 %.", 6.7, 4.3, 6.0, 0.8, { fontSize: 15, bold: true, color: HEX.teal });
  });
  step(s, 6, 0, "Ví dụ non-entailment", () => {
    H(s, "Ví dụ: LLM trả lời non-entailment", 6.7, 1.4, 6);
    table(s, [["Đáp án mẫu", "TP", "FP", "FN", "EM"], ["{a⊑b}", 0, 1, 1, "sai"], ["{a⊑b, c⊑d}", 0, 1, 2, "sai"], ["{} (rỗng)", 0, 1, 0, "sai"]], 6.7, 1.9, [2.3, 0.8, 0.8, 0.8, 1.3], { rowH: 0.55, fs: 15 });
  });
  step(s, 7, 0, "Vì sao dùng quan hệ giả", () => darkCard(s, 6.7, 4.45, 6.05, 2.2, [{ text: "Vì sao quan hệ giả? ", options: { bold: true, color: HEX.amber } }, { text: "Nếu coi dự đoán là tập rỗng, bài có đáp án rỗng (37 % số bài) sẽ được điểm tuyệt đối dù LLM trả lời sai nhãn. Cách này suy ra từ Table 3 và được kiểm chứng: chấm lại 14.480 output do tác giả lưu (8 LLM của paper) khớp Table 3 ở 6/8 mô hình, từng chữ số.", options: { color: "FFFFFF" } }], 15));
}

// ================================================================== 10. Lemma + baselines
{
  const s = slide("Lemma hoá và baseline: hai thứ phục vụ so sánh", SEC2, "Mẫu bấm: (1) lemma hoá là gì → (2) pipeline lemma hoá → (3) pipeline biến mất → (4) baseline là gì → (5)(6)(7) chi tiết baseline.");
  tracker(s, [3]);
  step(s, 1, 0, "Lemma hoá là gì", () => {
    H(s, "Lemma hoá là gì?", 0.6, 1.3, 6, HEX.teal);
    T(s, "Đưa từ về dạng gốc để không phạt LLM vì khác dạng từ: starts up → start up, is running → be run. Áp cho cả dự đoán và đáp án mẫu; dùng cho cột lemmatized F1.", 0.6, 1.75, 12.1, 0.9, { fontSize: 18 });
  });
  step(s, 2, 3, "Pipeline lemma hoá", () => {
    const st = [["1. Câu P, H và một đối số", "ví dụ: “is checking”"], ["2. Gán nhãn loại từ", "NLTK pos_tag: JJ, VB*, NN*, RB*"], ["3. Tìm cụm trong P, H", "lấy chuỗi nhãn tại đó"], ["4. Mọi chỗ cùng nhãn?", "không → giữ nguyên đối số"], ["5. Lemma từng từ", "WordNetLemmatizer theo loại từ"]];
    st.forEach((b, i) => {
      const x = 0.6 + i * 2.47;
      card(s, x, 2.75, 2.2, 1.95, i === 4 ? HEX.teal : HEX.mist);
      T(s, b[0], x + 0.1, 2.85, 2.0, 0.7, { fontSize: 15, bold: true, color: i === 4 ? "FFFFFF" : HEX.ink, valign: "middle" });
      T(s, b[1], x + 0.1, 3.6, 2.0, 1.0, { fontSize: 14, color: i === 4 ? "FFFFFF" : HEX.mid });
      if (i < 4) arrow(s, x + 2.2, 3.7, x + 2.47, 3.7);
    });
    T(s, "Ví dụ thật: “is checking” → [VBZ, VBG] → be check · “jogging slacks” → jog slack · “mobile devise” → giữ nguyên (không đủ căn cứ).", 0.6, 4.95, 12.1, 0.8, { fontSize: 15, color: HEX.mid });
  });
  step(s, 4, 0, "Baseline là gì", () => {
    H(s, "Baseline là gì?", 0.6, 2.75, 6, HEX.brick);
    T(s, "Các hệ đơn giản làm mốc so sánh: cách làm không cần LLM đạt đến đâu?", 0.6, 3.2, 12.1, 0.5, { fontSize: 18 });
  });
  const bl = [["Empty LEX", "Luôn trả tập rỗng, không đọc câu. Mức thấp nhất (chặn dưới)."], ["WordNet & Rules", "Tìm cụm chỉ có ở P và chỉ có ở H (paper không nêu độ dài tối đa: nhóm chọn ≤ 3 từ); giữ cặp nếu WordNet xác nhận a ⊑ b."], ["WordNet & Oracle", "Nhìn trước đáp án mẫu, chỉ giữ quan hệ WordNet xác nhận: precision 100 %, recall bị chặn bởi độ phủ WordNet."]];
  step(s, 5, 0, "Ba baseline", () => bl.forEach((b, i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 3.85, 3.9, 1.85);
    T(s, b[0], x + 0.2, 3.93, 3.5, 0.4, { fontSize: 17, bold: true, color: HEX.teal, valign: "middle" });
    T(s, b[1], x + 0.2, 4.35, 3.5, 1.3, { fontSize: 15 });
  }));
  step(s, 6, 0, "Ví dụ ba baseline trên một bài", () => {
    card(s, 0.6, 5.85, 12.15, 0.95, HEX.pale);
    T(s, [{ text: "Bài “The lady is slicing a tomato / Someone is cutting a tomato”, đáp án {lady ⊑ someone, slice ⊑ cut}.  ", options: { bold: true } }, { text: "Empty: { } · Rules: {slice ⊑ cut}, bỏ sót lady ⊑ someone vì someone là đại từ · Oracle: cả hai quan hệ." }], 0.85, 5.9, 11.65, 0.85, { fontSize: 14, valign: "middle" });
  });
}

// ================================================================== N1. LangPro and KB through Figure 1
{
  const s = slide("LangPro và KB qua ví dụ Figure 1: chứng minh bằng phản chứng", SEC2, "Bốn bước ở bên trái, kết quả chạy thật ở bên phải.");
  tracker(s, [4]);
  const L = [["KB là gì?", "Kho quan hệ LangPro được tin: các dòng isa_wn(a, b) = “a là một loại b”. Nguồn: WordNet và/hoặc LLM."], ["Giả sử ngược lại", "P đúng và H sai: có người trông thú giữ một chinchilla, nhưng không ai giữ một con vật nhỏ."], ["Dùng KB suy ra thêm", "Có zoo keeper ⊑ person và chinchilla ⊑ small animal ⇒ có một người giữ một con vật nhỏ."], ["Mâu thuẫn ⇒ entailment", "Trái với “H sai” ở mọi nhánh: tableau đóng ⇒ entailment. Còn nhánh mở ⇒ neutral."]];
  L.forEach((r, k) => step(s, k + 1, 0, r[0], () => {
    if (k === 0) { card(s, 0.6, 1.3, 12.15, 0.95, HEX.pale); T(s, [{ text: "P: ", options: { bold: true, color: HEX.teal } }, { text: "A zoo keeper holds a chinchilla.   ", options: {} }, { text: "H: ", options: { bold: true, color: HEX.teal } }, { text: "A person holds a small animal." }], 0.85, 1.32, 11.65, 0.9, { fontSize: 17, valign: "middle" }); }
    const y = 2.45 + k * 1.1;
    card(s, 0.6, y, 6.0, 0.97);
    T(s, r[0], 0.8, y + 0.04, 5.6, 0.36, { fontSize: 15, bold: true, color: HEX.teal, valign: "middle" });
    T(s, r[1], 0.8, y + 0.4, 5.6, 0.55, { fontSize: 13.5 });
  }));
  step(s, 5, 0, "Kết quả LangPro với 4 KB", () => {
    H(s, "Kết quả chạy thật (langpro.prove_batch)", 6.9, 2.4, 5.85);
    table(s, [["KB", "WordNet tắt", "WordNet bật"], ["A · không có", "neutral", "neutral"], ["B · đủ hai quan hệ", { text: "entailment", options: { bold: true, color: HEX.teal } }, { text: "entailment", options: { bold: true, color: HEX.teal } }], ["C · thiếu chinchilla ⊑ small animal", "neutral", "neutral"], ["D · thiếu zoo keeper ⊑ person", "neutral", "neutral"]], 6.9, 2.9, [2.85, 1.5, 1.5], { fs: 13, rowH: [0.5, 0.55, 0.55, 0.75, 0.7] });
  });
  step(s, 6, 0, "Cần đủ cả hai; neutral khác H sai", () => darkCard(s, 6.9, 6.05, 5.85, 0.85, [{ text: "Cần đủ cả hai quan hệ. ", options: { bold: true, color: HEX.amber } }, { text: "neutral không có nghĩa H sai: chỉ là chưa đủ căn cứ.", options: { color: "FFFFFF" } }], 13));
}

// ================================================================== N2. From LLM relations to LangPro's verdict
{
  const s = slide("Ngoại tại trong code: từ quan hệ của LLM đến kết luận", SEC2, "Bộ lọc và LangPro biến mất để nhường chỗ cho vòng agentic và bảng năm cấu hình.", true);
  tracker(s, [4]);
  step(s, 1, 0, "Luồng code ngoại tại", () => [["LLM viết quan hệ", "run_model"], ["Đọc câu trả lời", "relations_from_raw"], ["Lọc quan hệ", "filter_kb"], ["Câu → cây CCG, KB → Prolog", "parse_sentences, kb_atom"], ["Chứng minh", "_run_slice → _extract"]].forEach((b, i) => {
    const x = 0.6 + i * 2.47;
    card(s, x, 1.3, 2.2, 1.2, i === 2 ? HEX.teal : HEX.mist);
    T(s, b[0], x + 0.08, 1.33, 2.04, 0.7, { fontSize: 13, bold: true, align: "center", valign: "middle", color: i === 2 ? "FFFFFF" : HEX.ink });
    T(s, b[1], x + 0.08, 2.05, 2.04, 0.4, { fontFace: "Courier New", fontSize: 10, align: "center", color: i === 2 ? "FFFFFF" : HEX.mid });
    if (i > 0) arrow(s, x - 0.27, 1.9, x, 1.9);
  }));
  step(s, 2, 4, "filter_kb: 5 quan hệ, giữ 2", () => {
    H(s, "filter_kb: LLM viết 5 quan hệ, giữ 2", 0.6, 2.65, 6.4);
    table(s, [["Quan hệ LLM viết", "Kết quả", "Lý do"], ["zoo keeper ⊑ person", { text: "giữ", options: { bold: true, color: HEX.teal } }, "đúng P và H"], ["chinchilla ⊑ small animal", { text: "giữ", options: { bold: true, color: HEX.teal } }, "đúng P và H"], ["dog ⊑ animal", "bỏ", "“dog” không có trong P"], ["holds ⊑ holds", "bỏ", "hai đối số trùng"], ["zoo keeper ⊑ mammal", "bỏ", "“mammal” không có trong H"]], 0.6, 3.1, [2.6, 0.9, 2.9], { fs: 12.5, rowH: 0.55, align: ["left", "center", "left"] });
  });
  step(s, 3, 4, "EasyCCG, LangPro, kết luận", () => [["EasyCCG", "Câu → cây CCG; lỗi do dấu , : ; thì bỏ dấu rồi thử lại (47 → 2 bài lỗi)."], ["LangPro", "online_demo, tối đa 30 giây mỗi bài; [ral(200), mwe, aall, allInt], thêm no_kb, no_wn khi tắt WordNet."], ["Kết luận", "Tableau entailment đóng → entailment. Lỗi parse/prover tính riêng, không đổi thành neutral."]].forEach((c, k) => {
    const y = 2.65 + k * 1.35;
    card(s, 7.3, y, 5.45, 1.22);
    T(s, c[0], 7.5, y + 0.05, 5.05, 0.38, { fontSize: 14, bold: true, color: HEX.teal, valign: "middle" });
    T(s, c[1], 7.5, y + 0.43, 5.05, 0.78, { fontSize: 12.5 });
  }));
  step(s, 5, 0, "Vòng agentic", () => {
    [["LLM₁ + LangPro", HEX.mist, HEX.ink], ["Chứng minh được?", HEX.mist, HEX.ink], ["Critic chẩn đoán", HEX.teal, "FFFFFF"], ["Refine viết KB mới", HEX.teal, "FFFFFF"], ["filter_kb → LangPro lần 2", HEX.mist, HEX.ink]].forEach((b, i) => {
      const x = 0.6 + i * 2.47;
      card(s, x, 2.65, 2.2, 0.9, b[1]);
      T(s, b[0], x + 0.08, 2.65, 2.04, 0.9, { fontSize: 13, bold: true, align: "center", valign: "middle", color: b[2] });
      if (i > 0) arrow(s, x - 0.27, 3.1, x, 3.1);
    });
    T(s, "Bài đã chứng minh được ở lần đầu giữ nguyên. Lời gọi critic và refine được lưu cache.", 0.6, 3.65, 12.15, 0.45, { fontSize: 13, color: HEX.mid });
  });
  step(s, 6, 0, "Năm cấu hình ngoại tại", () => table(s, [["Cấu hình", "Nguồn KB", "WordNet", "Agentic"], ["WordNet-only", "WordNet", "bật", "không"], ["LLM₁", "LLM", "tắt", "không"], ["LLM₁ + WN", "LLM", "bật", "không"], ["LLMₐ", "LLM", "tắt", "có"], ["LLMₐ + WN", "LLM", "bật", "có"]], 0.6, 4.3, [3.0, 3.0, 3.0, 3.15], { fs: 13, rowH: 0.42, boldFirstCol: true, align: ["left", "center", "center", "center"] }));
}

// ================================================================== 12. Tools, six steps, scenarios
{
  const s = slide("Thực nghiệm: công cụ, kịch bản và script tương ứng", SEC3, "Bảng công cụ biến mất để nhường chỗ cho bảng kịch bản.");
  step(s, 1, 0, "Sáu bước code lại paper", () => ["Dựng môi trường", "Dữ liệu + prompt", "Gọi LLM + parse", "Độ đo", "Baseline", "Ngoại tại"].forEach((t, i) => {
    const x = 0.6 + i * 2.05;
    card(s, x, 1.3, 1.95, 1.0);
    badge(s, x + 0.12, 1.42, 0.4, String(i + 1), i < 4 ? HEX.teal : HEX.brick);
    T(s, t, x + 0.12, 1.86, 1.75, 0.38, { fontSize: 13, bold: true, valign: "middle" });
  }));
  step(s, 2, 4, "Bảng công cụ và dữ liệu", () => table(s, [
    ["Thành phần", "Mô tả / địa chỉ", "Ghi chú"],
    ["Mã tác giả", "github.com/jorrytdejong/kbprojection (MIT)", "Tham chiếu, dữ liệu, kết quả lưu sẵn"],
    ["Mã nhóm", "gói lexnli/ (Python 3.13), ~1060 dòng: data, prompt, parse, scoring, lemma, baselines, llm, langpro, extrinsic", "Tự viết từ đầu theo paper"],
    ["Dữ liệu", "362 bài SNLI/SICK (1108 tập LEX); 1000 bài SNLI entailment", "Lấy từ repo tác giả"],
    ["Prover + parser", "LangPro (nhánh nl) + SWI-Prolog; EasyCCG + spaCy; WordNet 3.0 (NLTK)", "Cài cục bộ"],
  ], 0.6, 2.55, [1.9, 6.65, 3.6], { rowH: [0.45, 0.5, 0.7, 0.5, 0.55] }));
  step(s, 3, 4, "Trung thực về LLM đã chạy", () => darkCard(s, 0.6, 5.5, 12.15, 1.25, [{ text: "Trung thực về LLM: ", options: { bold: true, color: HEX.amber } }, { text: "nhóm chỉ chạy thật Claude Haiku 5.5 và Sonnet 5.5 (CLI claude -p). 8 LLM của paper chỉ được chấm lại từ output tác giả đã lưu, không chạy lại.", options: { color: "FFFFFF" } }], 15));
  step(s, 5, 0, "Năm kịch bản S1–S5 và script", () => {
    table(s, [
      ["", "Nội dung", "Giống tác giả", "Khác tác giả", "Script"],
      ["S1", "Thống kê dữ liệu + IAA (Table 2)", "Cùng dữ liệu, định nghĩa", "Mã tự viết", "01"],
      ["S2", "Chấm lại 14480 câu trả lời của 8 LLM (Table 3, 5)", "Cùng câu trả lời thô", "Parser + scorer tự viết", "02, 02b"],
      ["S3", "Baseline: Empty, WordNet & Rules/Oracle", "Mô tả trong §6.1", "Chi tiết ứng viên suy từ mô tả", "03, 03b"],
      ["S4", "LLM mới: Haiku 5.5 ×5, Sonnet 5.5 ×3 (362 bài)", "Cùng prompt, độ đo", "Mô hình khác; chạy qua CLI", "04, 04b"],
      ["S5", "LangPro + KB: WordNet-only, LLM₁, LLMₐ (± WN)", "Cùng 1000 bài, cấu hình", "Haiku 5.5; critic/refine tự viết", "05a, 05b, 05c"],
    ], 0.6, 2.5, [0.6, 4.2, 2.5, 3.2, 1.65], { fs: 13, rowH: [0.45, 0.62, 0.62, 0.62, 0.62, 0.62], boldFirstCol: true });
    T(s, "Chạy: python scripts/<tên>.py. Script không gọi LLM chạy ngay được vì data/ có sẵn output của tác giả. Các script cải tiến (06 đến 12) ở mục IV; phần gọi LLM tốn thêm khoảng 10,5 USD.", 0.6, 6.25, 12.15, 0.6, { fontSize: 13, color: HEX.mid });
  });
}

// ================================================================== 13. S1-S3: replication checks
{
  const t2 = S.table2.stats, ia = S.table2.iaa;
  const s = slide("Kết quả 1: kiểm chứng cài đặt với paper (S1–S3)", SEC3, "S1 (Table 2) → biến mất → S2 (Table 3) → biến mất → S3 (baseline).");
  const hdr = (t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: HEX.ink }, fontFace: "Calibri", fontSize: 13, align: "center", valign: "middle" } });
  const cell = (t, o) => ({ text: String(t), options: Object.assign({ fontFace: "Calibri", fontSize: 13, color: HEX.ink, align: "center", valign: "middle" }, o || {}) });
  step(s, 1, 2, "S1: khớp Table 2 (thống kê, IAA)", () => {
    const stats = [["Tổng số bài", 362, t2.total_problems], ["SNLI / SICK", "280 / 82", t2.snli + " / " + t2.sick], ["Bài có LEX duy nhất", 223, 223], ["Bài có LEX thứ 4", 22, t2.alt_lex_problems], ["Tổng số LEX", 1108, t2.total_lex], ["Kích thước 0/1/2/3+ (%)", "29/51/14/6", [t2.size0_pct, t2.size1_pct, t2.size2_pct, t2.size3plus_pct].map((v) => Math.round(v)).join("/")]];
    H(s, "S1 · Thống kê dữ liệu", 0.6, 1.35, 6);
    s.addTable([[hdr("Chỉ số"), hdr("Paper"), hdr("Nhóm")]].concat(stats.map((r, i) => [cell(r[0], { align: "left", fill: { color: i % 2 ? "FFFFFF" : HEX.mist } }), cell(r[1], { fill: { color: i % 2 ? "FFFFFF" : HEX.mist } }), cell(r[2], { bold: true, color: HEX.teal, fill: { color: i % 2 ? "FFFFFF" : HEX.mist } })])),
      { x: 0.6, y: 1.85, w: 5.9, colW: [2.9, 1.5, 1.5], rowH: 0.5, border: { type: "solid", pt: 0.5, color: HEX.line } });
    H(s, "Annotator vs rest (EM / micro-F1, %)", 6.9, 1.35, 6);
    const names = { Ettore: "Annotator-1", Jorryt: "Annotator-2", Lasha: "Annotator-3", Stefan: "Annotator-4" };
    s.addTable([[hdr("Người gán"), hdr("n"), hdr("EM paper"), hdr("EM nhóm"), hdr("F1 paper"), hdr("F1 nhóm")]].concat(ia.map((r, i) => {
      const f = { fill: { color: i % 2 ? "FFFFFF" : HEX.mist } };
      return [cell(names[r.annotator], Object.assign({ align: "left" }, f)), cell(r.n, f), cell(f1(r.paper_EM), f), cell(f1(r.EM), Object.assign({ bold: true, color: HEX.teal }, f)), cell(f1(r.paper_microF1), f), cell(f1(r.microF1), Object.assign({ bold: true, color: HEX.teal }, f))];
    })), { x: 6.9, y: 1.85, w: 5.85, colW: [1.55, 0.6, 0.9, 0.9, 0.95, 0.95], rowH: 0.55, border: { type: "solid", pt: 0.5, color: HEX.line } });
  });
  step(s, 1, 2, "S1: nhận xét", () => {
    T(s, "Thống kê dữ liệu khớp tuyệt đối. IAA: EM lệch ≤ 0.4 điểm nhưng micro-F1 của nhóm cao hơn 0.6–1.2 điểm. Giới hạn của tái hiện: chưa xác định được nguyên nhân (giả thuyết chưa kiểm chứng: luật chọn tham chiếu khi hoà, phiên bản annotation).", 6.9, 4.9, 5.85, 1.5, { fontSize: 13, color: HEX.mid });
    T(s, "Phát hiện nhỏ: tập 362 bài có 2 bài gán nhãn gốc không phải entailment (1 contradiction, 1 neutral).", 0.6, 5.6, 5.9, 0.9, { fontSize: 13, color: C.text2 });
  });
  const labels = S.t3.map((r) => short[r.model]);
  step(s, 2, 3, "S2: chấm lại 14.480 câu trả lời", () => {
    s.addChart(pres.charts.BAR, [{ name: "Paper (Table 3)", labels, values: S.t3.map((r) => r.paper_F1) }, { name: "Nhóm chấm lại output của tác giả", labels, values: S.t3.map((r) => Math.round(r.F1 * 10) / 10) }], {
      ...chartBase, x: 0.6, y: 1.35, w: 8.2, h: 5.4, barDir: "col", chartColors: [HEX.grey, HEX.teal], title: "S2 · micro-F1 raw (%): 8 LLM do TÁC GIẢ chạy, nhóm chỉ chấm lại", titleFontSize: 14,
      showLegend: true, legendPos: "b", legendFontSize: 12, legendFontFace: "Calibri", legendColor: HEX.mid, valAxisMinVal: 0, valAxisMaxVal: 90 });
    stat(s, 9.1, 1.45, 3.7, "6 / 8", "mô hình mà scorer của nhóm ra đúng Table 3 từng chữ số (chấm lại output của tác giả); 2 còn lại lệch ≤ 0.2", HEX.teal);
    T(s, bulletsArr(["Cả 8 mô hình do tác giả chạy: nhóm không chạy lại, chỉ chấm lại 14.480 câu trả lời đã lưu", "Sonnet 4.5 và GPT-5.4 mini: lệch ≤ 0.2 điểm (ca biên của parser/làm tròn)", "Table 5 (loại bài non-entailment): khớp ≤ 0.2 điểm", "Bỏ nhãn: kết quả trùng REPORT.md của tác giả (≤ 0.2) → xác nhận cách phạt non-entailment"], 13), 9.1, 3.05, 3.7, 3.7);
  });
  step(s, 3, 0, "S3: baseline so với paper", () => {
    const rows = [[hdr("Hệ thống"), hdr("EM paper"), hdr("EM nhóm"), hdr("F1 paper"), hdr("F1 nhóm"), hdr("P paper | nhóm"), hdr("R paper | nhóm")]];
    S.base.forEach((r, i) => { const f = { fill: { color: i % 2 ? "FFFFFF" : HEX.mist } }; rows.push([cell(r.system, Object.assign({ align: "left", bold: true }, f)), cell(f1(r.paper_EM), f), cell(f1(r.EM), Object.assign({ bold: true, color: HEX.teal }, f)), cell(f1(r.paper_F1), f), cell(f1(r.F1), Object.assign({ bold: true, color: HEX.teal }, f)), cell(f1(r.paper_P) + " | " + f1(r.P), f), cell(f1(r.paper_R) + " | " + f1(r.R), f)]); });
    H(s, "S3 · Baseline", 0.6, 1.35, 6);
    s.addTable(rows, { x: 0.6, y: 1.85, w: 12.15, colW: [2.6, 1.3, 1.3, 1.3, 1.3, 2.2, 2.15], rowH: 0.6, border: { type: "solid", pt: 0.5, color: HEX.line } });
    card(s, 0.6, 4.5, 12.15, 2.2);
    T(s, bulletsArr(["Empty LEX: 37.0 % bài có tham chiếu rỗng – khớp tuyệt đối.", "WordNet & Oracle: EM khớp 64.1; recall 57.4 vs 54.4 – ~57 % quan hệ vàng có trong WordNet.", "WordNet & Rules: precision gần (69.0 vs 70.2), recall cao hơn 10 điểm. Paper không nêu độ dài tối đa của cụm, loại từ được xét, cách ghép loại từ → nhóm tự chọn (3 từ).", "Giới hạn của tái hiện: chênh lệch recall (+10) chưa giải thích được. Thử đổi cách đóng WordNet và độ dài cụm (1–3 từ): recall Rules vẫn 45.5–50.3 (> 40.0); Oracle chỉ hypernym: F1 70.6, R 54.6 (gần paper) nhưng EM 62.4 (paper 64.1)."], 13), 0.85, 4.55, 11.7, 2.1, { valign: "middle" });
  });
}

// ================================================================== 14. S4 + S5
{
  const cl = Object.fromEntries(S.claude.map((r) => [r.model, r]));
  const hk = cl["claude-haiku-5-5"], sn = cl["claude-sonnet-5-5"];
  const e = S.ext, wn = S.wn_only.proved;
  const s = slide("Kết quả 2: Claude 5.5 và ngoại tại (S4–S5)", SEC3, "S4 (nội tại với Claude 5.5) → biến mất → S5 (ngoại tại với LangPro).");
  step(s, 1, 2, "S4: bảng Claude 5.5 so với paper", () => {
    const hi = { bold: true, color: HEX.teal };
    table(s, [["Mô hình (số lượt)", "EM", "micro-F1", "P", "R", "% non-entail.", "F1 Table 5-view"],
      ["Sonnet 4.5 – paper (5)", "58.2", "73.1", "64.5", "84.2", "8.3", "76.9"],
      ["Sonnet 5.5 – nhóm (" + sn.runs + ")", { text: f1(sn.EM), options: hi }, { text: f1(sn.F1), options: hi }, f1(sn.P), f1(sn.R), f1(sn.non_ent), f1(sn.t5_F1)],
      ["Haiku 4.5 – paper (5)", "50.6", "67.2", "57.1", "81.8", "10.8", "72.1"],
      ["Haiku 5.5 – nhóm (" + hk.runs + ")", { text: f1(hk.EM), options: hi }, { text: f1(hk.F1), options: hi }, f1(hk.P), f1(hk.R), f1(hk.non_ent), f1(hk.t5_F1)]],
      0.6, 1.4, [3.1, 1.2, 1.5, 1.2, 1.2, 1.95, 2.0], { rowH: 0.6, fs: 14, boldFirstCol: true });
  });
  step(s, 1, 2, "S4: nhận xét", () => T(s, bulletsArr([
    "Sonnet 5.5 đạt EM 61.6 (+3.4 so với Sonnet 4.5) nhưng micro-F1 thấp hơn 1.3 do precision thấp hơn.",
    "Haiku 5.5 trả “non-entailment” 23 % số bài (paper: Haiku 4.5 10.8 %) → bị phạt ở Table 3; khi loại các bài đó (Table 5) F1 = 79.8 – cao hơn mọi mô hình trong paper (≤ 77.8), nhưng chỉ phủ 76.6 % bài.",
    "Lưu ý: Claude 5.5 ≠ mô hình trong paper; không điều khiển được temperature/seed qua CLI; số lượt: Haiku 5.5 chạy 5, Sonnet 5.5 chạy 3 (riêng align-first của Sonnet chỉ 2).",
  ], 14), 0.6, 4.6, 12.15, 2.2));
  step(s, 2, 0, "S5: số bài chứng minh được", () => {
    const labels = ["WordNet-only", "LLM₁", "LLMₐ", "LLM₁ + WN", "LLMₐ + WN"];
    s.addChart(pres.charts.BAR, [{ name: "Paper (Haiku 4.5)", labels, values: [157, 165, 176, 179, 190] }, { name: "Nhóm (Haiku 5.5)", labels, values: [wn, e.proved.LLM1, e.proved.LLMa, e.proved.LLM1_WN, e.proved.LLMa_WN] }], {
      ...chartBase, x: 0.6, y: 1.35, w: 8.0, h: 5.4, barDir: "col", chartColors: [HEX.grey, HEX.teal], title: "S5 · Số bài chứng minh được trên 1000 bài SNLI", titleFontSize: 14,
      showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0", showLegend: true, legendPos: "b", legendFontSize: 12, catAxisLabelFontSize: 12, valAxisMinVal: 0, valAxisMaxVal: 240 });
  });
  step(s, 3, 0, "S5: +42 bài và xu hướng", () => {
    stat(s, 8.9, 1.45, 3.9, "+" + (e.proved.LLMa_WN - wn), "bài thêm (LLMₐ + WN so với WordNet-only). Paper: Haiku 4.5 +33; tốt nhất GPT-OSS-20B +55", HEX.teal);
    T(s, bulletsArr(["Cùng xu hướng: LLM+WN > LLM > WordNet; agentic > one-shot", "KB lọc còn khá ít: chỉ 316/1000 bài có KB khác rỗng sau lọc"], 14), 8.9, 3.1, 3.9, 1.8);
  });
  step(s, 3, 0, "Vì sao số tuyệt đối thấp hơn paper", () => darkCard(s, 8.9, 4.95, 3.9, 1.8, [{ text: "Vì sao thấp hơn paper? ", options: { bold: true, color: HEX.amber } }, { text: "Mốc WordNet-only đã là " + wn + " so với 157 dù không dùng LLM (" + S.wn_only.parse_error + " lỗi parse, " + S.wn_only.prover_error + " lỗi prover): do parser/prover cục bộ khác tác giả.", options: { color: "FFFFFF" } }], 13));
}

// ================================================================== NEW. Limitations vs paper
{
  const s = slide("Giới hạn của thực nghiệm so với paper", SEC3, "Nói thẳng những gì nhóm không làm được và hệ quả khi đọc số liệu.");
  const R = [
    ["Mô hình đã chạy", "Chỉ Claude Haiku 5.5 và Sonnet 5.5 qua CLI (3–5 lượt). Paper chạy 8 LLM (GPT, Gemini, Gemma, Claude 4.5) × 5 lượt; 8 LLM đó nhóm chỉ chấm lại từ output tác giả lưu. Không so điểm tuyệt đối giữa hai bên."],
    ["Ngoại tại", "Một mô hình (Haiku 5.5). Baseline WordNet-only 127 so với 157 của paper: chưa xác định nguyên nhân (tập 1000 bài không giống hệt, phiên bản spaCy/EasyCCG/LangPro). Vì vậy so mức tăng (+42 so với +33), không so điểm tuyệt đối."],
    ["Dữ liệu và baseline", "IAA micro-F1 cao hơn paper 0,6–1,2 điểm; recall WordNet & Rules cao hơn 10 điểm: chưa giải thích được. Paper không nêu độ dài cụm và loại từ nên nhóm tự chọn."],
    ["Kiểm soát thí nghiệm", "CLI không cho đặt temperature, seed nên kết quả dao động giữa các lượt; số lượt khác nhau (Haiku 5, Sonnet 3)."],
    ["Phần cải tiến", "Sonnet: align-first 2 lượt, baseline 3 lượt. Luật validator chọn trên dữ liệu đánh giá (đã kiểm tra chia đôi). Ở ngoại tại, cải tiến chưa có ý nghĩa thống kê."],
  ];
  R.forEach((r, k) => step(s, k < 2 ? 1 : k < 4 ? 2 : 3, 0, "Giới hạn: " + r[0], () => {
    const y = 1.25 + k * 0.98;
    card(s, 0.6, y, 12.15, 0.9);
    T(s, r[0], 0.8, y, 2.5, 0.9, { fontSize: 14, bold: true, color: HEX.brick, valign: "middle" });
    T(s, r[1], 3.35, y, 9.2, 0.9, { fontSize: 12.5, valign: "middle" });
  }));
  step(s, 4, 0, "Kết luận an toàn", () => darkCard(s, 0.6, 6.2, 12.15, 0.7, [{ text: "Kết luận an toàn: ", options: { bold: true, color: HEX.amber } }, { text: "xu hướng của paper tái hiện được; con số tuyệt đối thì không so trực tiếp với paper.", options: { color: "FFFFFF" } }], 15));
}

// ================================================================== 15. From errors to improvements
{
  const err = S.err.fp_types, total = Object.values(err).reduce((a, b) => a + b, 0);
  const lab = { "other_semantic_or_extra": "Thừa / sai ngữ nghĩa khác", "phrasal/multiword_over-specific": "Cụm quá cụ thể", "unneeded_when_LEX_empty": "Thừa khi LEX vàng rỗng", "modifier_dropping(a=…b)": "Bỏ tính từ (trivial)", "valid_in_other_reference": "Đúng ở tham chiếu khác", "direction_swapped": "Sai hướng" };
  const keys = Object.keys(lab);
  const hdrC = (t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: HEX.ink }, fontFace: "Calibri", fontSize: 12, align: "center", valign: "middle" } });
  const cellC = (t, o) => ({ text: String(t), options: Object.assign({ fontFace: "Calibri", fontSize: 12, color: HEX.ink, align: "center", valign: "middle" }, o || {}) });
  const s = slide("Từ lỗi đến cải tiến: chọn 2 hướng hiệu quả nhất", SEC4, "Phân tích lỗi gợi ý hướng cải tiến; bốn hướng đã thử, giữ hai hướng tốt nhất.");
  step(s, 1, 0, "Các loại quan hệ sai của 8 LLM", () => s.addChart(pres.charts.BAR, [{ name: "% quan hệ sai", labels: keys.map((k) => lab[k]), values: keys.map((k) => Math.round((1000 * (err[k] || 0)) / total) / 10) }], {
    ...chartBase, x: 0.6, y: 1.3, w: 5.4, h: 3.6, barDir: "bar", chartColors: [HEX.brick], title: "Quan hệ sai trong output đã lưu của 8 LLM của paper (%)", showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0", showLegend: false, catAxisOrientation: "maxMin", valAxisMaxVal: 45, valAxisMinVal: 0 }));
  step(s, 2, 0, "Gợi ý hướng cải tiến", () => T(s, "15.7 % quan hệ sai là “bỏ tính từ” dù prompt đã cấm; 20.6 % sinh thừa khi LEX vàng rỗng → có thể kiểm tra bằng luật hoặc ép mô hình nghĩ kỹ hơn.", 0.6, 5.0, 5.4, 1.3, { fontSize: 14, color: HEX.mid }));
  step(s, 3, 0, "Bốn hướng đã thử", () => {
    const h = (m, p) => impLookup(m, p), v8 = S.imp_auth8.filter((r) => r.system.startsWith("S1 +")).map((r) => r.dF1);
    const rows = [[hdrC("Hướng đã thử"), hdrC("Cơ sở"), hdrC("Haiku 5.5"), hdrC("Sonnet 5.5"), hdrC("8 LLM paper")],
      ["① Validator (bỏ quan hệ vi phạm)", "CRITIC", sg(h("haiku", "S1").dF1), sg(h("sonnet", "S1").dF1), "+" + Math.min(...v8).toFixed(1) + " … +" + Math.max(...v8).toFixed(1)],
      ["① Refine theo phản hồi validator", "CRITIC, Self-Refine", sg(h("haiku", "S4 ").dF1), sg(h("sonnet", "S4 ").dF1), "–"],
      ["② Prompt align-first", "Noble et al.", sg(h("haiku", "S5 ").dF1), sg(h("sonnet", "S5 ").dF1), "–"],
      ["Bỏ phiếu đa lượt", "Self-Consistency", sg(S.imp_offline_claude.find((r) => r.model === "haiku" && r.system.startsWith("S2")).dF1), sg(S.imp_offline_claude.find((r) => r.model === "sonnet" && r.system.startsWith("S2")).dF1), "≤ +0.7 (mini +3.4)"]];
    s.addTable([rows[0]].concat(rows.slice(1).map((r, i) => r.map((c, j) => cellC(c, { align: j < 2 ? "left" : "center", fill: { color: i < 3 ? HEX.pale : "FFFFFF" }, bold: i < 3 && j === 0, color: i === 3 ? C.text2 : HEX.ink })))),
      { x: 6.2, y: 1.3, w: 6.55, colW: [2.35, 1.35, 0.9, 0.95, 1.0], rowH: [0.5, 0.62, 0.62, 0.62, 0.62], border: { type: "solid", pt: 0.5, color: HEX.line } });
  });
  step(s, 4, 0, "Giữ 2 cải tiến", () => darkCard(s, 6.2, 4.4, 6.55, 1.9, [{ text: "Giữ 2 cải tiến: ", options: { bold: true, color: HEX.amber } }, { text: "① validator + refine (hiệu quả ở mô hình hay vi phạm luật) và ② align-first (hiệu quả ở mô hình nhỏ). ΔF1 = micro-F1 sau − trước, trên 362 bài.", options: { color: "FFFFFF", breakLine: true } }, { text: "Bỏ phiếu chỉ đáng kể ở mô hình yếu nên không giữ.", options: { color: HEX.soft } }], 14));
}

// ================================================================== 16. Improvement 1: validator + refine
{
  const gold = {}, fp = {};
  S.imp_calib.forEach((r) => { if (r.source === "authors' 8 LLMs") fp[r.rule] = r.fp_share_of_flagged_pct; if (r.source.startsWith("claude-haiku")) gold[r.rule] = r.gold_flag_pct; });
  const hdrC = (t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: HEX.ink }, fontFace: "Calibri", fontSize: 13, align: "center", valign: "middle" } });
  const cellC = (t, o) => ({ text: String(t), options: Object.assign({ fontFace: "Calibri", fontSize: 13, color: HEX.ink, align: "center", valign: "middle" }, o || {}) });
  const hk = (p) => impLookup("haiku", p), sn = (p) => impLookup("sonnet", p);
  const s = slide("Cải tiến 1: validator và refine theo phản hồi", SEC4, "Cơ chế → kết quả → refine; mỗi phần biến mất trước khi sang phần sau.");
  step(s, 1, 3, "7 luật được đánh giá, 5 luật được ép", () => {
    H(s, "7 luật được đánh giá · 5 luật được ép (chọn trước khi đo F1)", 0.6, 1.25, 12.1);
    const R = [["R_det", "Mạo từ", "entails(a dog, animal)", true], ["R_aux", "Trợ động từ / “to”", "entails(is red, colored)", true], ["R_pp", "Giới ngữ trong cụm", "entails(dog with spots, animal)", true], ["R_trivial", "Chỉ bỏ từ bổ nghĩa", "entails(old woman, woman)", true], ["R_self", "Hai đối số trùng", "entails(run, run)", true], ["R_lemma", "Chưa lemma hoá", "entails(starts up, run)", false], ["R_ground", "Đối số không có trong câu", "entails(canine, animal)", false]];
    const rows = [[hdrC("Luật"), hdrC("Kiểm tra"), hdrC("Ví dụ vi phạm"), hdrC("Quan hệ vàng bị gắn cờ"), hdrC("Quan hệ gắn cờ mà là sai"), hdrC("Ép?")]];
    R.forEach((r) => rows.push([cellC(r[0], { bold: true, align: "left" }), cellC(r[1], { align: "left" }), cellC(r[2], { align: "left", fontFace: "Courier New", fontSize: 11 }), cellC(gold[r[0]].toFixed(1) + " %"), cellC(fp[r[0]].toFixed(0) + " %"), cellC(r[3] ? "Có" : "Không", { bold: true, color: r[3] ? HEX.teal : HEX.brick })].map((c) => ({ text: c.text, options: Object.assign({}, c.options, { fill: { color: r[3] ? "FFFFFF" : "FBEBE0" } }) }))));
    s.addTable(rows, { x: 0.6, y: 1.75, w: 12.15, colW: [1.3, 2.4, 3.3, 2.0, 2.15, 1.0], rowH: [0.55, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42], border: { type: "solid", pt: 0.5, color: HEX.line }, margin: [0.03, 0.08, 0.03, 0.08] });
  });
  step(s, 2, 3, "Luồng validator và quy tắc chọn luật", () => {
    [["Đầu ra của LLM", HEX.mist, HEX.ink], ["Validator: ép 5 trong 7 luật", HEX.teal, "FFFFFF"], ["Bỏ quan hệ vi phạm (hoặc gửi phản hồi để sửa)", HEX.mist, HEX.ink]].forEach((b, i) => {
      const x = 0.6 + i * 4.2; card(s, x, 5.55, 3.7, 0.75, b[1]); T(s, b[0], x + 0.1, 5.55, 3.5, 0.75, { fontSize: 13, bold: true, align: "center", valign: "middle", color: b[2] }); if (i < 2) arrow(s, x + 3.7, 5.92, x + 4.2, 5.92);
    });
    T(s, "Quy tắc chọn luật (đặt trước khi đo F1): chỉ ép luật gắn cờ ≤ 3.5 % quan hệ vàng. Cột “gắn cờ mà là sai”: tính trên đầu ra thô của 8 LLM trong paper (tỉ lệ sai nền: 41 %).", 0.6, 6.38, 12.15, 0.5, { fontSize: 12, italic: true, color: C.text2 });
  });
  step(s, 4, 5, "Kết quả: ΔF1 trên 8 LLM paper và 2 Claude 5.5", () => {
    const a8 = S.imp_auth8.filter((r) => r.system.startsWith("S1 +")).map((r) => ({ l: short[r.model] + " *", v: r.dF1 }));
    const all = a8.concat([{ l: "Sonnet 5.5", v: sn("S1").dF1 }, { l: "Haiku 5.5", v: hk("S1").dF1 }]).sort((x, y) => y.v - x.v);
    s.addChart(pres.charts.BAR, [{ name: "ΔF1", labels: all.map((x) => x.l), values: all.map((x) => Math.round(x.v * 10) / 10) }], {
      ...chartBase, x: 0.6, y: 1.3, w: 7.6, h: 5.2, barDir: "bar", chartColors: [HEX.teal], title: "ΔF1 khi lọc bằng validator: 8 LLM paper (*, chấm lại) + 2 Claude 5.5 (nhóm chạy)", showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "+0.0;−0.0", showLegend: false, catAxisOrientation: "maxMin", catAxisLabelPos: "low", valAxisMinVal: -2, valAxisMaxVal: 10 });
    stat(s, 8.5, 1.4, 4.3, "+3.3 … +8.0", "ΔF1 trên 8 LLM của paper (CI 95 % đều loại trừ 0); ΔEM +5 … +17", HEX.teal);
    stat(s, 8.5, 3.0, 4.3, "19 / 20", "phép đo dương (10 mô hình = 8 LLM paper + 2 Claude 5.5, 2 chiều): chọn luật trên nửa dữ liệu, đo nửa còn lại; ΔF1 TB +3.4", HEX.mid);
    T(s, bulletsArr(["Sonnet 5.5: " + sg(sn("S1").dF1) + " F1 [2.0; 5.4]", "Haiku 5.5: " + sg(hk("S1").dF1) + " (ít vi phạm: 4.3 % đầu ra)", "Đổi lại recall giảm 1.7–2.5 điểm"], 13), 8.5, 4.65, 4.3, 1.9);
  });
  step(s, 6, 0, "Refine: luồng và phản hồi mẫu", () => {
    [["Đầu ra LLM", HEX.mist, HEX.ink], ["Validator tìm quan hệ vi phạm", HEX.teal, "FFFFFF"], ["Phản hồi: quan hệ nào vi phạm luật nào", HEX.mist, HEX.ink], ["LLM sửa 1 vòng", HEX.mist, HEX.ink]].forEach((b, i) => {
      const x = 0.6 + i * 1.55; card(s, x, 1.35, 1.4, 1.3, b[1]); T(s, b[0], x + 0.05, 1.35, 1.3, 1.3, { fontSize: 12, bold: true, align: "center", valign: "middle", color: b[2] }); if (i < 3) arrow(s, x + 1.4, 2.0, x + 1.55, 2.0);
    });
    card(s, 0.6, 2.95, 6.1, 2.2, HEX.ink);
    T(s, [{ text: "Phản hồi gửi cho mô hình (ví dụ)", options: { bold: true, color: HEX.amber, breakLine: true, fontFace: "Calibri", fontSize: 13 } },
      { text: "- entails(a dog, animal): contains a determiner (a/an/the/...)", options: { color: "FFFFFF", breakLine: true, fontFace: "Courier New", fontSize: 11 } },
      { text: "- entails(old woman, woman): only drops a modifier (the second phrase is contained in the first)", options: { color: "FFFFFF", breakLine: true, fontFace: "Courier New", fontSize: 11 } },
      { text: "Revise: remove or correct only the relations listed above, keep all other relations.", options: { color: HEX.soft, fontFace: "Courier New", fontSize: 11 } }], 0.8, 3.05, 5.7, 2.0);
    T(s, bulletsArr(["Phản hồi do công cụ tạo, không phải mô hình tự nhận xét (CRITIC)", "Chỉ sửa đầu ra có vi phạm: 4.3 % (Haiku) và 15.1 % (Sonnet)", "Tổng ~240 lời gọi, chỉ ≈ 1.8 USD"], 13), 0.6, 5.3, 6.1, 1.5);
  });
  step(s, 7, 0, "Refine: kết quả", () => {
    s.addChart(pres.charts.BAR, [
      { name: "Haiku 5.5", labels: ["Baseline", "Chỉ bỏ quan hệ", "Refine"], values: [hk("S0").F1, hk("S1").F1, hk("S4 ").F1].map((v) => Math.round(v * 10) / 10) },
      { name: "Sonnet 5.5", labels: ["Baseline", "Chỉ bỏ quan hệ", "Refine"], values: [sn("S0").F1, sn("S1").F1, sn("S4 ").F1].map((v) => Math.round(v * 10) / 10) }], {
      ...chartBase, x: 6.95, y: 1.3, w: 5.85, h: 3.9, barDir: "col", chartColors: [HEX.teal, HEX.mid], title: "micro-F1 (%), trục bắt đầu từ 50", showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0", showLegend: true, legendPos: "b", legendFontSize: 11, valAxisMinVal: 50, valAxisMaxVal: 80 });
    card(s, 6.95, 5.35, 5.85, 1.45);
    T(s, [{ text: "Sonnet 5.5: " + sg(sn("S4 ").dF1) + " F1 [" + sn("S4 ").dF1_CI.replace(/[\[\]]/g, "").replace(", ", "; ") + "]", options: { bold: true, color: HEX.teal, breakLine: true } }, { text: "hơn chỉ bỏ quan hệ (" + sg(sn("S1").dF1) + "), vì giữ được recall (82.6 vs 80.8). Haiku 5.5: không đổi vì hầu như không vi phạm." }], 7.15, 5.4, 5.5, 1.35, { fontSize: 13, valign: "middle" });
  });
}

// ================================================================== N5. Improvements in code
{
  const s = slide("Cải tiến trong code: validator, bỏ phiếu và đo bằng bootstrap", SEC4, "Ba hàm nhỏ: violations/filter_lex, vote, compare. Mỗi phần biến mất trước khi sang phần sau.", true);
  step(s, 1, 2, "validate.py: violations và filter_lex", () => {
    H(s, "validate.py: mỗi luật là một phép kiểm tra", 0.6, 1.3, 7.2);
    table(s, [["Quan hệ (bài lady / someone)", "violations(rel, item)"], ["the lady ⊑ someone", "R_det"], ["lady is ⊑ someone", "R_aux, R_lemma"], ["slicing ⊑ cutting", "R_lemma"], ["lady ⊑ someone", "(không vi phạm)"]], 0.6, 1.8, [3.7, 3.5], { fs: 14, rowH: 0.55, align: ["left", "left"] });
    code(s, 8.1, 1.8, 4.65, 2.75, [{ t: "filter_lex(lex, item, enforce)", c: HEX.amber }, "vào : {the lady ⊑ someone,", "       slice ⊑ cut}", "giữ : {slice ⊑ cut}", "bỏ  : the lady ⊑ someone", "      (R_det)"], 12);
    code(s, 0.6, 4.75, 12.15, 1.0, [{ t: "feedback_text → gửi cho LLM sửa (refine):", c: HEX.amber }, "entails(the lady, someone): contains a determiner (a/an/the/...)"], 13);
    T(s, "Hiệu chuẩn (script 08): luật nào gắn cờ ≤ 3,5 % quan hệ vàng thì được ép; 5 trong 7 luật.", 0.6, 5.9, 12.15, 0.6, { fontSize: 14, color: HEX.mid });
  });
  step(s, 3, 4, "vote.py: bỏ phiếu từng quan hệ", () => {
    H(s, "vote.py: bỏ phiếu theo từng quan hệ (3 lượt thật của Haiku 5.5)", 0.6, 1.3, 12);
    const ok = (t) => ({ text: t, options: { color: t === "✓" ? HEX.teal : HEX.brick, bold: true } });
    table(s, [["Quan hệ", "Lượt 1", "Lượt 2", "Lượt 3", "Số phiếu", "Kết quả"], ["slice ⊑ cut", ok("✓"), ok("✓"), ok("✓"), "3", { text: "giữ", options: { bold: true, color: HEX.teal } }], ["lady ⊑ someone", ok("✗"), ok("✓"), ok("✓"), "2", { text: "giữ", options: { bold: true, color: HEX.teal } }], ["lady ⊑ person", ok("✓"), ok("✗"), ok("✗"), "1", "bỏ"]], 0.6, 1.8, [3.4, 1.3, 1.3, 1.3, 1.5, 1.6], { fs: 15, rowH: 0.6 });
    T(s, "Giữ quan hệ nếu có ít nhất k // 2 + 1 phiếu (đa số tuyệt đối); nhãn = nhãn chiếm đa số; nếu là non-entailment thì trả rỗng.", 0.6, 4.4, 12.15, 0.7, { fontSize: 15 });
    darkCard(s, 0.6, 5.3, 12.15, 0.95, [{ text: "Kết quả: ", options: { bold: true, color: HEX.amber } }, { text: "{ slice ⊑ cut, lady ⊑ someone }: đúng đáp án, dù lượt 1 sai.", options: { color: "FFFFFF" } }], 15);
  });
  step(s, 5, 0, "evalx.py: bootstrap theo bài", () => {
    H(s, "evalx.py: khoảng tin cậy bằng bootstrap theo bài", 0.6, 1.3, 12);
    [["362 bài", ""], ["Lấy mẫu có hoàn lại 362 bài", "cùng mẫu cho mọi hệ thống"], ["Tính F1 trước và sau", "trên mẫu đó"], ["ΔF1 của mẫu", "sau trừ trước"], ["Lặp 1000 lần", "CI 95 % = phân vị 2,5 %–97,5 %"]].forEach((b, i) => {
      const x = 0.6 + i * 2.47;
      card(s, x, 1.85, 2.2, 1.35, i === 4 ? HEX.teal : HEX.mist);
      T(s, b[0], x + 0.08, 1.9, 2.04, 0.75, { fontSize: 13, bold: true, align: "center", valign: "middle", color: i === 4 ? "FFFFFF" : HEX.ink });
      T(s, b[1], x + 0.08, 2.65, 2.04, 0.5, { fontSize: 11.5, align: "center", color: i === 4 ? "FFFFFF" : HEX.mid });
      if (i > 0) arrow(s, x - 0.27, 2.52, x, 2.52);
    });
  });
  step(s, 6, 0, "Kết quả mẫu của bootstrap", () => {
    table(s, [["Hệ thống", "ΔF1", "CI 95 %", "Kết luận"], ["Sonnet 5.5 + validator", "+3,6", "[2,0; 5,4]", { text: "loại trừ 0: cải thiện đáng kể", options: { bold: true, color: HEX.teal } }], ["Haiku 5.5 + validator", "−0,3", "[−1,3; 0,5]", "chứa 0: không đáng kể"]], 0.6, 3.6, [3.6, 1.5, 2.2, 4.85], { fs: 15, rowH: 0.65 });
    T(s, "compare() còn trả P(ΔF1 > 0): tỉ lệ mẫu mà hệ thống sau tốt hơn hệ thống trước.", 0.6, 5.75, 12.15, 0.6, { fontSize: 14, color: HEX.mid });
  });
}

// ================================================================== 17. Improvement 2: align-first
{
  const hk = (p) => impLookup("haiku", p), sn = (p) => impLookup("sonnet", p);
  const s = slide("Cải tiến 2: prompt “căn chỉnh trước” (align-first)", SEC4, "Cơ chế bên trái → biến mất → kết quả và độ tin cậy.");
  const box = (x, y, w, h, title, body, fill, tcol) => { card(s, x, y, w, h, fill); T(s, title, x + 0.2, y + 0.12, w - 0.4, 0.35, { fontSize: 13, bold: true, color: tcol === "FFFFFF" ? HEX.amber : HEX.teal, valign: "middle" }); s.addText(body, { x: x + 0.2, y: y + 0.55, w: w - 0.4, h: h - 0.65, fontFace: "Courier New", fontSize: 12, color: tcol, margin: 0, isTextBox: true, valign: "top" }); };
  step(s, 1, 5, "Trước: prompt của paper", () => box(0.6, 1.35, 6.0, 1.55, "Trước (prompt của paper)", "answer: entailment\nrelations: { entails(wood, wooded area) }", HEX.mist, HEX.ink));
  step(s, 2, 5, "Sau: align-first (kết quả thật)", () => { arrow(s, 3.6, 2.95, 3.6, 3.3); box(0.6, 3.35, 6.0, 1.9, "Sau (align-first), kết quả thật của Haiku 5.5", "alignment: woods -> wooded area\nanswer: entailment\nrelations: { entails(wood, wooded area) }", HEX.ink, "FFFFFF"); });
  step(s, 3, 5, "Câu thêm vào cuối prompt", () => {
    card(s, 0.6, 5.4, 6.0, 1.4);
    T(s, [{ text: "Chỉ thêm một câu vào cuối prompt: ", options: { bold: true, color: HEX.teal } }, { text: "“First, on one line starting with ‘alignment:’, list the premise phrases that correspond to differently worded hypothesis phrases as ‘premise phrase -> hypothesis phrase’ …”", options: { italic: true } }], 0.8, 5.45, 5.6, 1.3, { fontSize: 12, valign: "middle" });
  });
  step(s, 4, 5, "Vì sao có thể hiệu quả", () => {
    H(s, "Vì sao có thể hiệu quả?", 7.0, 1.35, 5.8);
    T(s, bulletsArr(["Lỗi hàng đầu là chọn sai cụm (cụm quá cụ thể, quan hệ thừa); căn chỉnh buộc mô hình nhìn P và H từng cụm một trước khi viết quan hệ", "Noble et al. (2025): yêu cầu biểu diễn trung gian giúp ích ngay cả khi không dùng nó", "Không cần công cụ ngoài, không đổi cách chấm (parser bỏ qua dòng alignment)", "Chi phí: thêm ~1 dòng đầu ra; ≈ +20 % tiền mỗi lời gọi ở Haiku, ≈ +50 % ở Sonnet"], 14), 7.0, 1.85, 5.8, 4.8);
  });
  step(s, 6, 0, "Kết quả align-first", () => {
    s.addChart(pres.charts.BAR, [
      { name: "Baseline", labels: ["Haiku 5.5", "Sonnet 5.5"], values: [hk("S0").F1, sn("S0").F1].map((v) => Math.round(v * 10) / 10) },
      { name: "Align-first", labels: ["Haiku 5.5", "Sonnet 5.5"], values: [hk("S5 ").F1, sn("S5 ").F1].map((v) => Math.round(v * 10) / 10) }], {
      ...chartBase, x: 0.6, y: 1.3, w: 5.6, h: 4.0, barDir: "col", chartColors: [HEX.grey, HEX.teal], title: "micro-F1 (%), trục bắt đầu từ 50", showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0", showLegend: true, legendPos: "b", legendFontSize: 11, valAxisMinVal: 50, valAxisMaxVal: 80 });
    stat(s, 0.6, 5.35, 2.7, sg(hk("S5 ").dF1), "F1 Haiku 5.5 [0.9; 4.6], 5 lượt", HEX.teal);
    stat(s, 3.5, 5.35, 2.7, sg(sn("S5 ").dF1), "F1 Sonnet 5.5 [−3.2; 2.2], không đáng kể (align-first 2 lượt, baseline 3)", HEX.brick);
  });
  step(s, 7, 0, "Độ tin cậy và giới hạn", () => {
    H(s, "Độ tin cậy và giới hạn", 6.6, 1.35, 6.2);
    T(s, bulletsArr([
      "Khoảng tin cậy 95 % bằng bootstrap 1000 lần theo bài, cùng lần lấy mẫu cho mọi hệ thống",
      "Hiệu quả phụ thuộc mô hình: mô hình nhỏ được lợi, mô hình mạnh không",
      "Kết hợp với validator không cộng dồn (Haiku: " + hk("S5b").F1.toFixed(1) + " so với " + hk("S5 ").F1.toFixed(1) + ")",
      "Ngoại tại (LangPro): prompt biết nhãn entailment +6 / +5 bài (McNemar p = 0.07 / 0.18): chưa đáng kể",
      "Hạn chế: chỉ hai mô hình Claude 5.5; Sonnet: baseline 3 lượt nhưng align-first chỉ 2 lượt; luật validator chọn trên dữ liệu đánh giá (đã kiểm tra chia đôi); chưa sửa được lỗi “sai ngữ nghĩa” (35.5 %)",
    ], 14), 6.6, 1.85, 6.2, 4.9);
  });
}

// ================================================================== 18. Related work + link to group
{
  const s = slide("Mở rộng tài liệu và liên hệ với nghiên cứu của nhóm", SEC5, "Tài liệu liên quan → liên hệ nhóm → ghi chú về trích dẫn.");
  step(s, 1, 0, "Tài liệu liên quan", () => table(s, [
    ["Hướng", "Công trình", "Quan hệ với bài báo"],
    ["Giải thích NLI", "e-SNLI (Camburu et al., 2018)", "Giải thích văn bản tự do, khó so sánh tự động → LEX có cấu trúc"],
    ["Prover logic tự nhiên", "LangPro (Abzianidze, 2017)", "Bộ chứng minh dùng trong đánh giá ngoại tại"],
    ["Bổ sung KB cho prover", "Yoshikawa et al. 2019; Chen et al. 2021", "Mô hình nhúng / ngôn ngữ sinh tri thức từ vựng cho prover"],
    ["LLM sinh tiên đề", "Noble et al. 2025; Aly et al. 2023", "Gần nhất: LLM cấp tri thức cho prover; bài này dùng quan hệ LEX"],
    ["Cơ sở cải tiến của nhóm", "CRITIC; Self-Refine; Noble et al.", "Validator + refine (CRITIC, Self-Refine); align-first (Noble)"],
  ], 0.6, 1.3, [2.5, 3.65, 6.0], { rowH: [0.45, 0.58, 0.5, 0.58, 0.58, 0.58] }));
  step(s, 2, 0, "Liên hệ với nghiên cứu của nhóm", () => {
    card(s, 0.6, 4.75, 12.15, 1.65, HEX.mist);
    T(s, [{ text: "Liên hệ với nghiên cứu của nhóm", options: { bold: true, color: HEX.teal, fontFace: "Cambria", fontSize: 16, breakLine: true } },
      { text: "Khai phá tri thức từ LLM · giải thích được (đạo đức TTNT) · thiết kế thí nghiệm và độ đo (best-match, bootstrap) · chất lượng dữ liệu (chuẩn hoá lemma/định dạng quyết định điểm số).", options: { breakLine: true } },
      { text: "Hướng tiếp theo: mở rộng sang contradiction/neutral; chạy thêm mô hình qua API chuẩn; bộ chấm tính hợp lý cho lỗi “sai ngữ nghĩa”.", options: { color: HEX.mid } }], 0.85, 4.8, 11.65, 1.55, { fontSize: 13, valign: "middle" });
  });
  step(s, 3, 0, "Ghi chú về trích dẫn", () => T(s, "Bài báo tham chiếu tới bài này: chưa tìm thấy (công bố 09/2026).", 0.6, 6.5, 12.15, 0.4, { fontSize: 12, italic: true, color: C.text2 }));
}

// ================================================================== 19. Conclusion
{
  const s = darkSlide("Kết luận: năm ý, mỗi ý một lần bấm.", "Kết luận và hạn chế");
  T(s, "Kết luận và hạn chế", 0.8, 0.5, 11.7, 0.8, { fontFace: "Cambria", fontSize: 34, bold: true, color: "FFFFFF", valign: "middle" });
  const v8 = S.imp_auth8.filter((r) => r.system.startsWith("S1 +")).map((r) => r.dF1);
  const sn4 = impLookup("sonnet", "S4 "), hk5 = impLookup("haiku", "S5 ");
  const pts = [
    "Bài báo: LEX-NLI – tác vụ giải thích có cấu trúc; LLM tốt nhất vẫn kém người 11.8 điểm F1; KB do LLM sinh giúp LangPro nhưng nhiều quan hệ không hợp lý.",
    "Tái hiện: scorer/parse tự viết, khi chấm lại output tác giả đã lưu (8 LLM), khớp Table 2, 3, 5 (6/8 mô hình từng chữ số, 2/8 lệch ≤ 0.2); nhóm tự chạy Claude 5.5 (cùng mặt bằng); xu hướng ngoại tại tái hiện được.",
    `Cải tiến: (1) validator + refine theo phản hồi: +${Math.min(...v8).toFixed(1)}…+${Math.max(...v8).toFixed(1)} F1 trên 8 LLM của paper (output đã lưu), Sonnet 5.5 ${sg(sn4.dF1)} [${sn4.dF1_CI.replace(/[\[\]]/g, "").replace(", ", "; ")}]; (2) align-first: Haiku 5.5 ${sg(hk5.dF1)} (Sonnet không đổi). Ngoại tại +5/+6 bài, chưa đáng kể.`,
    "Hạn chế của tái hiện: baseline WordNet/LangPro cục bộ lệch paper (127 vs 157); IAA micro-F1 cao hơn 0.6–1.2 và recall WordNet & Rules cao hơn 10 điểm chưa giải thích được; Sonnet 3 lượt (align-first: 2); mô hình khác thế hệ; ngoại tại chỉ một mô hình.",
    "Hạn chế của paper: chỉ nhãn entailment; 362 bài; tham chiếu chưa phủ hết; LEX bỏ qua cú pháp, lượng từ, đồng tham chiếu.",
  ];
  pts.forEach((t, i) => step(s, i + 1, 0, "Ý " + (i + 1), () => T(s, t, 0.8, 1.5 + i * 0.95, 11.8, 0.9, { fontSize: 17, bullet: true, color: "FFFFFF", valign: "middle" })));
  step(s, 6, 0, "Xin cảm ơn", () => T(s, "Xin cảm ơn – Hỏi đáp", 0.8, 6.4, 8, 0.5, { fontFace: "Cambria", fontSize: 22, color: HEX.amber, italic: true, valign: "middle" }));
}

// ------------------------------------------------------------------ notes: spoken script per slide + click list + time estimate
// scripts_vi.json: array (one entry per slide, in slide order) of {"o": opening, "1": text for click 1, "2": ...}
const SCRIPT_FILE = "/home/user/kpdl/slides/scripts_vi.json";
const SCRIPTS = fs.existsSync(SCRIPT_FILE) ? JSON.parse(fs.readFileSync(SCRIPT_FILE, "utf8")) : [];
const wc = (t) => String(t || "").split(/\s+/).filter(Boolean).length;
let totalSec = 0, totalClicks = 0, optSec = 0;
const MD = [];
METAS.forEach((m, idx) => {
  const sc = SCRIPTS[idx] || {};
  const ks = Object.keys(m.events).map(Number).sort((a, b) => a - b);
  const words = Object.values(sc).reduce((a, t) => a + wc(t), 0);
  const est = Math.round(words / 3.0 + ks.length * 1.5) || (4 + ks.length * 8);
  totalSec += est; totalClicks += ks.length; if (m.optional) optSec += est;
  const parts = [];
  if (sc.o) parts.push(sc.o);
  ks.forEach((k) => parts.push(`[Click ${k}: ${m.events[k].join(" · ")}]` + (sc[String(k)] ? "\n" + sc[String(k)] : "")));
  const body = parts.join("\n\n") || m.script;
  m.raw.addNotes((m.optional ? "[CÓ THỂ BỎ QUA NẾU THIẾU GIỜ] " : "") + body + `\n\nƯớc lượng: ~${est} giây (${words} từ).`);
  MD.push({ n: idx + 1, title: m.title, optional: m.optional, est, words, clicks: ks.length, body });
});
const mdText = ["# Kịch bản thuyết trình từng slide", "",
  "Quy ước: đoạn đầu là lời mở slide; mỗi `[Click k]` là một lần bấm (hiện/ẩn đối tượng), kèm lời nói cho lần bấm đó. Thời lượng ước tính theo ~180 từ (âm tiết)/phút cộng 1,5 giây mỗi lần bấm; hãy tập đọc thật để đo lại.", "",
  `Tổng ước tính: ${(totalSec / 60).toFixed(1)} phút đầy đủ; ${((totalSec - optSec) / 60).toFixed(1)} phút nếu bỏ các slide dự phòng (đánh dấu *dự phòng*).`, "",
  "| # | Slide | Số click | Từ | Giây | |", "|---|---|---|---|---|---|"]
  .concat(MD.map((x) => `| ${x.n} | ${x.title} | ${x.clicks} | ${x.words} | ${x.est} | ${x.optional ? "dự phòng" : ""} |`), [""])
  .concat(...MD.map((x) => [`## Slide ${x.n}: ${x.title}${x.optional ? " *(dự phòng)*" : ""}`, "", x.body.replace(/\n\n/g, "\n\n"), "", `*Ước lượng: ~${x.est} giây.*`, ""])).join("\n");
fs.writeFileSync("/home/user/kpdl/docs/KICH_BAN_THUYET_TRINH.md", mdText);

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  if (PREVIEW === null) execFileSync("python3", ["/home/user/kpdl/slides/add_animations.py", OUT], { stdio: "inherit" });
  console.log(`slides: ${nSlides} | clicks: ${totalClicks} | estimated talk time: ${(totalSec / 60).toFixed(1)} min (bỏ các slide dự phòng: ${((totalSec - optSec) / 60).toFixed(1)} min) | ${OUT}`);
  if (process.env.CLICKMAP) METAS.forEach((m, i) => console.log(`#${i + 1} ${m.title}${m.optional ? " (opt)" : ""}: ` + Object.keys(m.events).map(Number).sort((a, b) => a - b).map((k) => k + "=" + m.events[k].join("+")).join(" | ")));
})();


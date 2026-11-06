// Teaching deck (Vietnamese): from intuition to lexnli/scoring.py  (data -> prompt -> llm -> parse -> scoring)
const pptxgen = require("pptxgenjs");
const { applyTheme } = require("/root/.claude/skills/synced/780d3b40-3ae9-4cb6-b0cf-25345e3f12e3_bfb72136-ca67-4fae-8de9-7017cd287932/pptx/scripts/apply_theme.js");
const OUT = "/home/user/kpdl/slides/KPDL_BaiGiang_Code.pptx";

const THEME = {
  name: "LexNLI-Lecture", headFontFace: "Cambria", bodyFontFace: "Calibri",
  colors: { dk1: "262B33", lt1: "FFFFFF", dk2: "4B5563", lt2: "F3F4F6", accent1: "0072B2", accent2: "E69F00",
            accent3: "D55E00", accent4: "7F8FA3", accent5: "009E73", accent6: "CC79A7", hlink: "0072B2", folHlink: "7F8FA3" },
};
const HEX = { ink: "262B33", blue: "0072B2", amber: "E69F00", red: "D55E00", slate: "7F8FA3", green: "009E73", mist: "F3F4F6", mid: "4B5563", grey: "9CA3AF", line: "E1E4E8" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Bài giảng code: từ trực giác đến scoring.py";
pres.author = "Nhóm sinh viên";
const C = pres.SchemeColor;

pres.defineSlideMaster({ title: "DARK", background: { color: HEX.ink }, objects: [],
  slideNumber: { x: 12.3, y: 7.0, w: 0.5, h: 0.3, fontFace: "Calibri", fontSize: 11, color: "C9CED6" } });
pres.defineSlideMaster({
  title: "CONTENT", background: { color: "FFFFFF" },
  objects: [
    { text: { text: "Khai phá dữ liệu · Bài giảng code LEX-NLI", options: { x: 0.6, y: 7.0, w: 8, h: 0.3, fontFace: "Calibri", fontSize: 11, color: C.text2 } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.3, w: 12.1, h: 0.85, fontFace: "Cambria", fontSize: 28, bold: true, color: C.text1, align: "left", valign: "middle", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.3, y: 7.0, w: 0.5, h: 0.3, fontFace: "Calibri", fontSize: 11, color: C.text2 },
});

const TX = { fontFace: "Calibri", color: C.text1, margin: 0, isTextBox: true };
let n = 0;
const seen = new Set();
function content(title, section, notes) {
  if (section && !seen.has(section)) { pres.addSection({ title: section }); seen.add(section); }
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(title, { placeholder: "title" });
  if (notes) s.addNotes(notes);
  n++;
  return s;
}
const card = (s, x, y, w, h, fill) => s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.1, fill: { color: fill || HEX.mist }, line: { color: fill || HEX.mist } });
function badge(s, x, y, d, t, color) {
  s.addShape(pres.ShapeType.ellipse, { x, y, w: d, h: d, fill: { color: color || HEX.blue }, line: { color: color || HEX.blue } });
  s.addText(t, { x, y, w: d, h: d, align: "center", valign: "middle", fontFace: "Calibri", fontSize: 15, bold: true, color: "FFFFFF", margin: 0, isTextBox: true });
}
function arrow(s, x1, y1, x2, y2) {
  s.addShape(pres.ShapeType.line, { x: x1, y: y1, w: x2 - x1, h: y2 - y1, line: { color: HEX.mid, width: 2, endArrowType: "triangle" } });
}
// dark code card; lines = array of strings or {t, c} (colored)
function code(s, x, y, w, h, lines, size) {
  card(s, x, y, w, h, HEX.ink);
  const runs = lines.map((l, i) => {
    const o = typeof l === "string" ? { t: l } : l;
    return { text: o.t, options: { fontFace: "Courier New", fontSize: size || 13, color: o.c || "FFFFFF", breakLine: i < lines.length - 1 } };
  });
  s.addText(runs, { x: x + 0.2, y: y + 0.12, w: w - 0.4, h: h - 0.24, margin: 0, isTextBox: true, valign: "top" });
}
const H = (s, t, x, y, w, color) => s.addText(t, { ...TX, x, y, w, h: 0.4, fontFace: "Cambria", fontSize: 18, bold: true, color: color || HEX.ink });
const P = (s, t, x, y, w, h, size, color) => s.addText(t, { ...TX, x, y, w, h, fontSize: size || 15, valign: "top", color: color || C.text1 });
const B = (arr, size) => arr.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < arr.length - 1, paraSpaceAfter: 6, fontSize: size || 15 } }));
const BL = (s, arr, x, y, w, h, size) => s.addText(B(arr, size), { ...TX, x, y, w, h, valign: "top" });
const rich = (parts) => parts.map((p, i) => ({ text: p[0], options: Object.assign({ breakLine: false }, p[1] || {}) }));
function table(s, rows, x, y, colW, size, rowH) {
  const out = rows.map((r, i) => r.map((c) => ({ text: String(c), options: { bold: i === 0, color: i === 0 ? "FFFFFF" : HEX.ink, fill: { color: i === 0 ? HEX.ink : (i % 2 ? "FFFFFF" : HEX.mist) }, fontFace: "Calibri", fontSize: size || 13, valign: "middle" } })));
  s.addTable(out, { x, y, colW, rowH: rowH || 0.5, border: { type: "solid", pt: 0.5, color: HEX.line }, margin: [0.04, 0.1, 0.04, 0.1] });
}
const SEC = ["A. Trực giác", "B. data.py", "C. prompt.py và llm.py", "D. parse.py", "E. scoring.py", "F. Ghép lại và ôn tập"];

// ---------------------------------------------------------------- 1 title
{
  const s = pres.addSlide({ masterName: "DARK" }); n++;
  s.addText("KHAI PHÁ DỮ LIỆU · BÀI GIẢNG CODE", { ...TX, x: 0.8, y: 0.7, w: 11.5, h: 0.4, fontSize: 14, color: "C9CED6", charSpacing: 2 });
  s.addText("Từ trực giác đến scoring.py", { ...TX, x: 0.8, y: 1.9, w: 11.8, h: 1.2, fontFace: "Cambria", fontSize: 46, bold: true, color: "FFFFFF", valign: "top" });
  s.addText("Đọc hiểu toàn bộ phần lõi của pipeline LEX-NLI: data → prompt → llm → parse → scoring", { ...TX, x: 0.8, y: 3.3, w: 11.8, h: 0.9, fontFace: "Cambria", fontSize: 24, italic: true, color: HEX.amber, valign: "top" });
  s.addText("Paper: Explaining Textual Entailment with Lexical Entailments (arXiv:2609.32491)", { ...TX, x: 0.8, y: 4.7, w: 11.8, h: 0.4, fontSize: 16, color: "C9CED6" });
  s.addText("Nhóm: Nguyễn Hữu Cảnh – Đinh Tuấn Phong", { ...TX, x: 0.8, y: 5.9, w: 11.8, h: 0.4, fontSize: 18, bold: true, color: "FFFFFF" });
}

// ---------------------------------------------------------------- 2 roadmap
{
  const s = content("Lộ trình: dữ liệu chảy qua năm file", SEC[0]);
  const st = [["data.py", "đọc 362 bài + đáp án mẫu"], ["prompt.py", "dựng câu lệnh gửi LLM"], ["llm.py", "gọi LLM, lưu JSONL"], ["parse.py", "chữ → (nhãn, tập quan hệ)"], ["scoring.py", "chấm điểm EM / F1"]];
  st.forEach((t, i) => {
    const x = 0.6 + i * 2.5;
    card(s, x, 1.6, 2.2, 1.5, i === 4 ? HEX.blue : HEX.mist);
    s.addText(t[0], { ...TX, x: x + 0.1, y: 1.72, w: 2.0, h: 0.45, fontFace: "Courier New", fontSize: 17, bold: true, align: "center", color: i === 4 ? "FFFFFF" : HEX.blue });
    s.addText(t[1], { ...TX, x: x + 0.12, y: 2.2, w: 1.96, h: 0.8, fontSize: 13, align: "center", valign: "top", color: i === 4 ? "FFFFFF" : HEX.ink });
    if (i < 4) arrow(s, x + 2.22, 2.35, x + 2.48, 2.35);
  });
  H(s, "Cách học trong buổi này", 0.6, 3.6, 6);
  BL(s, ["Mỗi file: (1) vấn đề nó giải quyết, (2) code chạy thế nào từng bước, (3) ví dụ thật chạy ra gì.", "Bắt đầu bằng trực giác (phần A), vì không hiểu \"tại sao\" thì đọc code chỉ là nhớ cú pháp.", "File quan trọng nhất là scoring.py: thầy cô dễ hỏi nhất, nên chiếm nhiều slide nhất (E)."], 0.6, 4.05, 7.2, 2.6, 15);
  card(s, 8.3, 3.6, 4.45, 3.1, HEX.mist);
  H(s, "Ngoài phạm vi buổi này", 8.55, 3.75, 4);
  BL(s, ["lemma.py, baselines.py", "langpro.py, extrinsic.py", "validate.py, vote.py, evalx.py"], 8.55, 4.25, 4.0, 1.4, 14);
  P(s, "Sẽ học ở các buổi sau (xem docs/HUONG_DAN_DOC_CODE.md).", 8.55, 5.7, 4.0, 0.8, 13, C.text2);
}

// ---------------------------------------------------------------- 3 intuition 1
{
  const s = content("Trực giác 1: thầy giáo cứng nhắc và bạn học giỏi", SEC[0]);
  P(s, "Bài toán: cho hai câu, hỏi câu 1 (P) có kéo theo câu 2 (H) không.", 0.6, 1.4, 12, 0.4, 17);
  const ex = [[{ text: "P: ", options: { bold: true, color: HEX.blue } }, { text: "A zoo keeper holds a chinchilla." }], [{ text: "H: ", options: { bold: true, color: HEX.blue } }, { text: "A person holds a small animal." }]];
  card(s, 0.6, 1.95, 6.2, 1.15, HEX.mist);
  s.addText([ex[0][0], ex[0][1], { text: "", options: { breakLine: true } }, ex[1][0], ex[1][1]], { ...TX, x: 0.85, y: 2.05, w: 5.8, h: 0.95, fontSize: 18, valign: "middle" });
  P(s, "Người đọc thấy ngay: có kéo theo. Nhưng máy cần biết người trông thú là một người, chinchilla là một con vật nhỏ.", 0.6, 3.3, 6.2, 1.0, 15);
  table(s, [["", "Giỏi", "Dở"], ["Thầy (LangPro)", "chứng minh từng bước, không nói bừa", "không biết kiến thức đời sống; chỉ có từ điển WordNet"], ["Bạn học (LLM)", "biết nhiều (\"X là một loại Y\")", "không giải thích rõ; có thể nói sai"]], 7.1, 1.95, [1.5, 2.2, 1.95], 13, [0.45, 0.95, 0.95]);
  card(s, 0.6, 4.6, 12.15, 1.95, HEX.ink);
  s.addText([{ text: "Ý tưởng của paper: ", options: { bold: true, color: HEX.amber } }, { text: "chia việc. Hỏi bạn học: \"cần biết thêm gì để nối hai câu?\". Bạn viết ra các tờ giấy nhỏ. Ta đặt giấy lên bàn thầy; thầy kết luận. Bạn học chỉ viết giấy; người kết luận là thầy.", options: { color: "FFFFFF" } }], { ...TX, x: 0.9, y: 4.7, w: 11.6, h: 1.75, fontSize: 18, valign: "middle" });
}

// ---------------------------------------------------------------- 4 intuition 2
{
  const s = content("Trực giác 2: \"tờ giấy\" là quan hệ a ⊑ b, thầy dùng để thay thế", SEC[0]);
  H(s, "Tờ giấy = một quan hệ", 0.6, 1.35, 6);
  BL(s, ["a ⊑ b đọc là \"a là một loại của b\" (a cụ thể hơn b).", "Trong code viết thành tuple ('chinchilla', 'small animal').", "Cả tập tờ giấy của một bài gọi là LEX (một frozenset các tuple).", "LEX có thể rỗng: có bài suy ra được mà không cần kiến thức từ vựng."], 0.6, 1.8, 5.9, 2.6, 15);
  H(s, "Thầy làm gì với tờ giấy", 6.9, 1.35, 6);
  const steps = [["Câu 1: người trông thú giữ chinchilla", HEX.mist, HEX.ink], ["tờ 1: người trông thú ⊑ người → có người giữ chinchilla", HEX.mist, HEX.ink], ["tờ 2: chinchilla ⊑ vật nhỏ → có người giữ một vật nhỏ", HEX.mist, HEX.ink], ["Trùng với câu 2 → kéo theo", HEX.blue, "FFFFFF"]];
  steps.forEach((t, i) => {
    const y = 1.85 + i * 0.95;
    card(s, 6.9, y, 5.85, 0.72, t[1]);
    s.addText(t[0], { ...TX, x: 7.05, y, w: 5.55, h: 0.72, fontSize: 14, bold: true, valign: "middle", color: t[2] });
    if (i < 3) arrow(s, 9.82, y + 0.74, 9.82, y + 0.93);
  });
  card(s, 0.6, 5.7, 12.15, 0.95, HEX.mist);
  s.addText([{ text: "Không có tờ giấy: ", options: { bold: true, color: HEX.red } }, { text: "thầy không thay được, kết quả \"chưa đủ căn cứ\" (neutral). Nhóm đã kiểm chứng: không KB → neutral; thêm hai tờ → entailment." }], { ...TX, x: 0.85, y: 5.7, w: 11.7, h: 0.95, fontSize: 15, valign: "middle" });
}

// ---------------------------------------------------------------- 5 intuition 3
{
  const s = content("Trực giác 3: bạn học viết sai thì sao? Vì thế phải chấm điểm", SEC[0]);
  table(s, [["LLM sai kiểu nào", "Ví dụ", "Hậu quả"], ["Viết thừa tờ sai (FP)", "chó ⊑ mèo", "thầy tin tờ đó; nếu khớp đúng chỗ nối thì kết luận SAI, thầy không tự phát hiện"], ["Viết thiếu tờ cần thiết (FN)", "quên chinchilla ⊑ vật nhỏ", "thầy kẹt, trả \"chưa đủ căn cứ\" (an toàn hơn, nhưng mất bài)"], ["Viết đúng (TP)", "đúng như người viết", "thầy chứng minh được"]], 0.6, 1.45, [3.0, 3.0, 6.15], 14, [0.5, 0.85, 0.85, 0.7]);
  H(s, "Vì sao paper vẫn chọn cách này", 0.6, 4.6, 6);
  BL(s, ["Danh sách tờ giấy nhìn thấy được, nên chỉ ra được tờ nào sai (không như hỏi LLM \"đúng hay sai?\").", "Muốn biết LLM viết giấy tốt đến đâu thì phải so với giấy của người thật: đó là việc của scoring.py."], 0.6, 5.05, 7.3, 1.7, 15);
  card(s, 8.3, 4.6, 4.45, 2.05, HEX.ink);
  s.addText([{ text: "Hai loại điểm", options: { bold: true, color: HEX.amber, breakLine: true } }, { text: "Nội tại: tờ giấy có giống người viết không (EM, F1) → hôm nay.", options: { color: "FFFFFF", breakLine: true } }, { text: "Ngoại tại: thầy giải được bao nhiêu bài (LangPro) → buổi sau.", options: { color: "FFFFFF" } }], { ...TX, x: 8.55, y: 4.7, w: 4.0, h: 1.85, fontSize: 14, valign: "middle", paraSpaceAfter: 6 });
}

// ---------------------------------------------------------------- 6 task in one page
{
  const s = content("Bài toán LEX-NLI trên một trang và những gì phải code", SEC[0]);
  card(s, 0.6, 1.4, 5.9, 2.2, HEX.mist);
  H(s, "Đầu vào", 0.85, 1.5, 5);
  P(s, "Cặp (P, H) mà đáp án gốc là entailment (362 bài từ SNLI và SICK).", 0.85, 1.95, 5.4, 0.7, 15);
  H(s, "Đầu ra", 0.85, 2.55, 5);
  P(s, "Nhãn + tập LEX nhỏ nhất giải thích vì sao H được suy ra.", 0.85, 3.0, 5.4, 0.6, 15);
  card(s, 6.85, 1.4, 5.9, 2.2, HEX.mist);
  H(s, "Chấm điểm", 7.1, 1.5, 5);
  P(s, "So tập LEX của LLM với 1–4 tập tham chiếu do người viết. Có nhiều đáp án mẫu vì mỗi người có thể diễn đạt khác nhau mà vẫn đúng.", 7.1, 1.95, 5.4, 1.6, 15);
  H(s, "Việc phải code (ứng với năm file)", 0.6, 3.95, 8);
  table(s, [["Việc", "File", "Hàm chính"], ["Nạp dữ liệu và đáp án mẫu", "data.py", "parse_lex_cell, load_items"], ["Dựng prompt đúng như paper", "prompt.py", "build_prompt"], ["Gọi LLM và lưu kết quả", "llm.py", "call_claude, run_model"], ["Đọc câu trả lời", "parse.py", "parse_response"], ["Chấm điểm", "scoring.py", "score_item, aggregate"]], 0.6, 4.4, [5.2, 2.6, 4.35], 13, 0.4);
}

// ---------------------------------------------------------------- 7 data.py 1
{
  const s = content("data.py (1): đáp án mẫu nằm trong CSV thế nào", SEC[1]);
  H(s, "Mỗi dòng của CSV = một bài", 0.6, 1.35, 7);
  P(s, "Các cột: ID, dataset, split, premise, hypothesis, gold_label và năm cột đáp án: Ettore_KB, Jorryt_KB, Lasha_KB, Stefan_KB (4 người gán) + Alternative_KB (LEX thứ 4 thêm khi hợp nhất).", 0.6, 1.8, 6.2, 1.4, 15);
  H(s, "Ba kiểu nội dung của một ô", 0.6, 3.3, 7);
  table(s, [["Trong CSV", "Nghĩa", "Code trả về"], ["(a, b); (c, d)", "người đó viết 2 quan hệ", "frozenset({(a,b),(c,d)})"], ["NO_RELATION", "không cần quan hệ nào (hợp lệ)", "frozenset() rỗng"], ["ô trống (NaN)", "người đó không gán bài này", "None → bỏ, không có trong refs"]], 0.6, 3.75, [1.8, 2.0, 2.6], 12, [0.4, 0.55, 0.55, 0.55]);
  code(s, 7.2, 1.45, 5.55, 5.2, [{ t: "def parse_lex_cell(cell):", c: HEX.amber }, "    if cell is None or (", "        isinstance(cell, float)", "        and pd.isna(cell)):", "        return None", "    cell = str(cell).strip()", "    if cell == \"NO_RELATION\":", "        return frozenset()", "    return frozenset(", "        (norm_text(a), norm_text(b))", "        for a, b in _PAIR.findall(cell))", "", { t: "# Điểm hay nhầm: rỗng ≠ không gán", c: "C9CED6" }, { t: "# rỗng là đáp án hợp lệ; None thì bài", c: "C9CED6" }, { t: "# đó không có đáp án của người ấy", c: "C9CED6" }], 13);
}

// ---------------------------------------------------------------- 8 data.py 2
{
  const s = content("data.py (2): norm_text, regex _PAIR và vì sao dùng frozenset", SEC[1]);
  H(s, "norm_text: chuẩn hoá để so sánh được", 0.6, 1.35, 6);
  BL(s, ["Bỏ khoảng trắng đầu/cuối, bỏ dấu ? và nháy quanh chuỗi.", "Chuyển chữ thường, gộp nhiều khoảng trắng thành một."], 0.6, 1.8, 5.9, 1.2, 14);
  H(s, "_PAIR: tách từng cặp (a, b)", 0.6, 3.0, 6);
  code(s, 0.6, 3.45, 5.9, 1.3, ["\\(\\s*([^(),]+?)\\s*,\\s*([^()]+?)\\s*\\)", { t: "arg1: không chứa ( ) ,   arg2: không chứa ( )", c: "C9CED6" }], 12);
  P(s, "arg2 được phép chứa dấu phẩy, nên cụm dài vẫn đọc được.", 0.6, 4.85, 5.9, 0.5, 13, C.text2);
  card(s, 0.6, 5.45, 5.9, 1.2, HEX.mist);
  s.addText([{ text: "Ví dụ: ", options: { bold: true } }, { text: "ô \"(Woods, Wooded Area)\" → {('woods', 'wooded area')}. Một cặp, hai chuỗi chữ thường." }], { ...TX, x: 0.8, y: 5.45, w: 5.5, h: 1.2, fontSize: 14, valign: "middle" });
  H(s, "Vì sao frozenset, không phải set hay list", 6.9, 1.35, 6);
  BL(s, ["Không sửa được: một tập đáp án không bị vô tình thay đổi khi chạy nhiều thí nghiệm.", "Băm được (hashable): frozenset có thể nằm trong một set khác hoặc làm khoá dict.", "So sánh bằng ==, không quan tâm thứ tự: {a,b} == {b,a}."], 6.9, 1.8, 5.85, 2.3, 14);
  code(s, 6.9, 4.2, 5.85, 2.45, [{ t: "# data.py, dataset_statistics:", c: "C9CED6" }, "non_alt = [l for k, l in it.refs.items()", "           if k != ALT]", "if len(set(non_alt)) == 1 and ALT not in it.refs:", "    unique += 1", { t: "# set(non_alt) đòi phần tử băm được.", c: "C9CED6" }, { t: "# Nếu LEX là set thường → TypeError.", c: "C9CED6" }, { t: "# Quan hệ là tuple (băm được) nên ổn.", c: "C9CED6" }], 12);
}

// ---------------------------------------------------------------- 9 data.py 3
{
  const s = content("data.py (3): Item, load_items và dataset_statistics", SEC[1]);
  code(s, 0.6, 1.4, 6.2, 3.1, [{ t: "@dataclass", c: HEX.amber }, "class Item:", "    id, dataset, split", "    premise, hypothesis, gold_label", "    refs: dict[str, Lex]   # cột → LEX", "", "    @property", "    def ref_sets(self):", "        return list(self.refs.values())"], 14);
  P(s, "load_items: đọc CSV bằng pandas, với mỗi dòng và mỗi cột đáp án gọi parse_lex_cell; cột nào trả None thì không đưa vào refs.", 0.6, 4.65, 6.2, 1.1, 14);
  P(s, "Kết quả: danh sách 362 Item. Mọi file sau chỉ làm việc với Item, không đụng CSV nữa.", 0.6, 5.75, 6.2, 0.9, 14, C.text2);
  H(s, "Kiểm chứng Table 2 của paper", 7.2, 1.35, 5.5);
  table(s, [["Chỉ số", "Paper", "Nhóm"], ["Tổng số bài", "362", "362"], ["SNLI / SICK", "280 / 82", "280 / 82"], ["Bài có đáp án duy nhất", "223", "223"], ["Bài có LEX thứ 4", "22", "22"], ["Tổng số LEX", "1108", "1108"], ["Kích thước 0/1/2/3+ (%)", "29/51/14/6", "29/51/14/6"]], 7.2, 1.8, [2.8, 1.35, 1.4], 13, 0.5);
  P(s, "Khớp tuyệt đối là bằng chứng đầu tiên rằng việc đọc dữ liệu đúng.", 7.2, 5.45, 5.55, 0.8, 14, C.text2);
}

// ---------------------------------------------------------------- 10 prompt.py 1
{
  const s = content("prompt.py (1): prompt gồm bốn khối ghép lại", SEC[2]);
  const bl = [["HEADER", "định nghĩa nhiệm vụ + 6 luật định dạng (lemma, không mạo từ, không giới ngữ, không tầm thường, ...)"], ["EXAMPLES", "9 ví dụ; nhiều ví dụ có thêm \"unwanted output\" để chỉ cái KHÔNG được viết"], ["CALIBRATION", "6 dòng nhắc giữ độ chính xác (không sinh quan hệ thừa)"], ["FOOTER", "khuôn đầu ra + chỗ điền premise / hypothesis"]];
  bl.forEach((b, i) => {
    const y = 1.45 + i * 1.12;
    badge(s, 0.6, y + 0.12, 0.55, String(i + 1));
    s.addText(b[0], { ...TX, x: 1.35, y, w: 2.1, h: 0.8, fontFace: "Courier New", fontSize: 16, bold: true, color: HEX.blue, valign: "middle" });
    s.addText(b[1], { ...TX, x: 3.5, y, w: 4.0, h: 0.95, fontSize: 14, valign: "middle" });
  });
  code(s, 7.9, 1.45, 4.85, 3.5, [{ t: "def build_prompt(premise, hypothesis, *,", c: HEX.amber }, "    few_shot=True,", "    calibration=True,", "    align_first=False,", "    given_entailment=False):", "  parts = [HEADER]", "  if few_shot: parts.append(examples)", "  if calibration: parts.append(CALIB)", "  parts.append(footer.replace(...))", "  return \"\\n\".join(parts)"], 13);
  card(s, 7.9, 5.1, 4.85, 1.55, HEX.mist);
  s.addText([{ text: "Kiểm chứng: ", options: { bold: true } }, { text: "prompt chép tay từ Appendix B, đối chiếu với prompt tác giả dùng: giống từng dòng (129/129). Dài khoảng 6.900 ký tự." }], { ...TX, x: 8.1, y: 5.1, w: 4.45, h: 1.55, fontSize: 14, valign: "middle" });
}

// ---------------------------------------------------------------- 11 prompt.py 2
{
  const s = content("prompt.py (2): một ví dụ few-shot và các tuỳ chọn của nhóm", SEC[2]);
  H(s, "Ví dụ 4 trong prompt (có unwanted output)", 0.6, 1.35, 7);
  code(s, 0.6, 1.8, 6.4, 2.9, [{ t: "premise: A black race car starts up in front", c: "C9CED6" }, { t: "         of a crowd of people.", c: "C9CED6" }, { t: "hypothesis: A car is running.", c: "C9CED6" }, { t: "correct output:", c: HEX.green }, "  answer: entailment", "  relations: { entails(start up, run) }", { t: "unwanted output:", c: HEX.red }, "  entails(starts up, is running)", { t: "  (chưa lemma hoá, thừa động từ \"is\")", c: "C9CED6" }], 13);
  P(s, "Chỉ ra cả cái sai giúp LLM tránh đúng các lỗi hay gặp: dạng từ chưa lemma, thừa mạo từ, quan hệ tầm thường.", 0.6, 4.85, 6.4, 1.0, 14);
  H(s, "Hai tuỳ chọn do nhóm thêm", 7.4, 1.35, 5.4);
  card(s, 7.4, 1.85, 5.35, 2.1, HEX.mist);
  s.addText([{ text: "align_first=True", options: { bold: true, fontFace: "Courier New", color: HEX.blue, breakLine: true } }, { text: "Yêu cầu LLM viết một dòng \"alignment: cụm trong P -> cụm trong H\" trước khi trả lời (ý tưởng của Noble et al., 2025). Đây là cải tiến 2 của nhóm." }], { ...TX, x: 7.6, y: 1.9, w: 4.95, h: 2.0, fontSize: 14, valign: "middle", paraSpaceAfter: 4 });
  card(s, 7.4, 4.1, 5.35, 2.1, HEX.mist);
  s.addText([{ text: "given_entailment=True", options: { bold: true, fontFace: "Courier New", color: HEX.blue, breakLine: true } }, { text: "Nói trước rằng cặp này là entailment, dùng ở thí nghiệm ngoại tại (các bài SNLI đã biết nhãn entailment)." }], { ...TX, x: 7.6, y: 4.15, w: 4.95, h: 2.0, fontSize: 14, valign: "middle", paraSpaceAfter: 4 });
  P(s, "Mặc định cả hai tắt, nên prompt mặc định đúng bằng prompt của paper.", 7.4, 6.3, 5.35, 0.5, 13, C.text2);
}

// ---------------------------------------------------------------- 12 llm.py 1
{
  const s = content("llm.py (1): call_claude, mỗi lời gọi độc lập", SEC[2]);
  code(s, 0.6, 1.4, 7.1, 3.6, [{ t: "cmd = [\"claude\", \"-p\",", c: HEX.amber }, "       \"--model\", model,", "       \"--tools\", \"\",", "       \"--system-prompt\", SYSTEM,", "       \"--no-session-persistence\",", "       \"--output-format\", \"json\"]", "pr = subprocess.run(cmd, input=prompt,", "       capture_output=True, text=True,", "       timeout=timeout, env=env)", "out = json.loads(pr.stdout)", "return {raw, cost, served_model, error}"], 13);
  H(s, "Vì sao thiết kế như vậy", 8.0, 1.35, 4.7);
  BL(s, ["Không tool, không lưu phiên: mỗi bài là một lời gọi sạch, không nhớ bài trước.", "System prompt trung tính; prompt của paper là tin nhắn duy nhất.", "Giữ tham số mặc định của mô hình (paper cũng không cố định top_p, seed).", "Bỏ biến MAX_THINKING_TOKENS để không ép suy nghĩ thêm."], 8.0, 1.8, 4.75, 3.3, 14);
  card(s, 0.6, 5.25, 12.15, 1.4, HEX.mist);
  s.addText([{ text: "Hàm không bao giờ ném lỗi: ", options: { bold: true } }, { text: "thử lại 2 lần (nghỉ 2s, 4s); hết lần vẫn lỗi thì trả error đầy đủ và raw rỗng. Bài đó bị bỏ khỏi chấm điểm (cột \"Support\" < 100%), không bị đổi thành \"neutral\". Tên mô hình thật sự phục vụ được lưu ở served_model." }], { ...TX, x: 0.85, y: 5.25, w: 11.65, h: 1.4, fontSize: 14, valign: "middle" });
}

// ---------------------------------------------------------------- 13 llm.py 2
{
  const s = content("llm.py (2): run_model chạy song song và chạy tiếp được", SEC[2]);
  const st = [["Đọc file JSONL đã có", "lấy tập (run, id) đã xong, không lỗi"], ["Lập danh sách việc", "mọi (lượt, bài) chưa xong"], ["ThreadPoolExecutor", "8 luồng gọi call_claude song song"], ["Ghi từng dòng JSON", "có khoá (lock), flush ngay"]];
  st.forEach((t, i) => {
    const y = 1.4 + i * 0.95;
    badge(s, 0.6, y + 0.1, 0.55, String(i + 1));
    s.addText(t[0], { ...TX, x: 1.35, y, w: 3.2, h: 0.75, fontSize: 16, bold: true, valign: "middle" });
    s.addText(t[1], { ...TX, x: 4.6, y, w: 3.3, h: 0.75, fontSize: 14, valign: "middle", color: C.text2 });
  });
  H(s, "Vì sao lưu JSONL từng dòng", 8.3, 1.35, 4.5);
  BL(s, ["Mất mạng hay hết hạn mức giữa chừng thì chạy lại, chỉ làm phần còn thiếu.", "Giữ nguyên câu trả lời thô: chấm lại bằng parser mới mà không tốn thêm tiền.", "Mỗi dòng ghi cả chi phí và mô hình phục vụ để kiểm toán."], 8.3, 1.8, 4.45, 3.0, 14);
  table(s, [["Thực tế chạy", "Số liệu"], ["Haiku 5.5", "5 lượt × 362 bài"], ["Sonnet 5.5", "3 lượt × 362 bài"], ["8 LLM của paper", "không chạy lại: dùng output tác giả đã lưu"]], 0.6, 5.45, [3.2, 4.7], 12, 0.33);
}

// ---------------------------------------------------------------- 14 parse.py 1
{
  const s = content("parse.py (1): biến câu trả lời bằng chữ thành dữ liệu", SEC[3]);
  card(s, 0.6, 1.4, 5.2, 2.0, HEX.mist);
  P(s, "LLM trả về chữ:", 0.8, 1.5, 4.8, 0.3, 14, C.text2);
  s.addText("answer: entailment\nrelations: { entails(zoo keeper, person),\n   entails(chinchilla, small animal) }", { x: 0.8, y: 1.85, w: 4.9, h: 1.4, fontFace: "Courier New", fontSize: 12, color: HEX.ink, margin: 0, isTextBox: true, valign: "top" });
  arrow(s, 3.2, 3.45, 3.2, 3.8);
  card(s, 0.6, 3.85, 5.2, 1.7, HEX.ink);
  s.addText("('entailment',\n frozenset({('zoo keeper','person'),\n            ('chinchilla','small animal')}))", { x: 0.8, y: 3.95, w: 4.9, h: 1.5, fontFace: "Courier New", fontSize: 12, color: "FFFFFF", margin: 0, isTextBox: true, valign: "middle" });
  P(s, "Code chấm điểm cần cấu trúc, không cần chữ. parse_response làm bước chuyển này.", 0.6, 5.75, 5.2, 0.9, 14, C.text2);
  H(s, "Chạy qua sáu bước", 6.2, 1.35, 6);
  const sp = ["Chuỗi rỗng → (None, None).", "Tìm dòng answer: bằng _ANSWER (không phân biệt hoa thường).", "Nếu là non-entailment → trả ngay (nhãn, tập rỗng).", "Tìm khối relations: { ... } bằng _REL_BLOCK (dự phòng nếu thiếu ngoặc).", "Tách quan hệ: thử dạng hàm entails(a, b) bằng _FUNCTOR; không được thì thử a ⊑ b, a -> b bằng _ARROW.", "norm_text từng đối số rồi gom thành frozenset."];
  sp.forEach((t, i) => {
    const y = 1.85 + i * 0.8;
    badge(s, 6.2, y + 0.05, 0.45, String(i + 1));
    s.addText(t, { ...TX, x: 6.8, y, w: 5.95, h: 0.7, fontSize: 14, valign: "middle" });
  });
}

// ---------------------------------------------------------------- 15 parse.py 2
{
  const s = content("parse.py (2): kết quả chạy thật trên các câu trả lời mẫu", SEC[3]);
  table(s, [["Đầu vào (rút gọn)", "Kết quả"], ["answer: entailment / relations: { entails(zoo keeper, person), entails(chinchilla, small animal) }", "('entailment', {(chinchilla, small animal), (zoo keeper, person)})"], ["answer: entailment / relations: { }", "('entailment', frozenset())  → rỗng hợp lệ"], ["answer: non-entailment", "('non-entailment', frozenset())"], ["có dòng alignment: ... và entails(Wood, Wooded Area)", "('entailment', {('wood','wooded area')})  → bỏ dòng alignment, chữ hoa thành thường"], ["Answer: Entailment / Relations: { woman ⊑ person }", "('entailment', {('woman','person')})  → hiểu cả ký hiệu ⊑"], ["\"blah blah\"  hoặc  \"\"", "(None, None)  → không đọc được"]], 0.6, 1.45, [6.6, 5.55], 12, [0.45, 0.8, 0.65, 0.55, 0.8, 0.7, 0.55]);
  card(s, 0.6, 6.1, 12.15, 0.65, HEX.mist);
  s.addText("Parser khoan dung với biến thể bề mặt (hoa/thường, ký hiệu, ```), nhưng không đoán nghĩa.", { ...TX, x: 0.85, y: 6.1, w: 11.65, h: 0.65, fontSize: 14, valign: "middle" });
}

// ---------------------------------------------------------------- 16 parse.py 3
{
  const s = content("parse.py (3): ba kiểu \"rỗng\" và việc parser cố ý không làm", SEC[3]);
  table(s, [["Kết quả", "Nghĩa", "Scoring xử lý"], ["frozenset() (label entailment)", "LLM nói rõ: không cần quan hệ nào", "hợp lệ; khớp đáp án rỗng thì đúng"], ["('non-entailment', frozenset())", "LLM nói không suy ra được", "bị phạt: +1 FP, EM = 0 (slide E)"], ["(None, None)", "không đọc được câu trả lời", "bỏ khỏi chấm điểm (giảm Support)"]], 0.6, 1.45, [3.9, 4.0, 4.25], 14, [0.5, 0.85, 0.85, 0.85]);
  H(s, "Parser cố ý không sửa lỗi của mô hình", 0.6, 4.7, 8);
  BL(s, ["Nếu LLM viết entails(starts up, is running), parse giữ nguyên \"starts up\", \"is running\"; không bỏ \"is\", không lemma hoá.", "Đúng yêu cầu của paper (§6.1): không hậu xử lý tự động, để đo đúng khả năng của mô hình.", "Việc lemma hoá để chấm khoan dung hơn nằm riêng ở lemma.py."], 0.6, 5.15, 12.1, 1.6, 14);
}

// ---------------------------------------------------------------- 17 scoring 1
{
  const s = content("scoring.py (1): ba con số TP, FP, FN và bốn độ đo", SEC[4]);
  table(s, [["Ký hiệu", "Nghĩa", "Ví dụ"], ["TP (trúng)", "LLM viết, người cũng viết", "cả hai có chinchilla ⊑ small animal"], ["FP (thừa)", "LLM viết, người không viết", "LLM thêm chinchilla ⊑ car"], ["FN (sót)", "người viết, LLM không viết", "LLM quên zoo keeper ⊑ person"]], 0.6, 1.4, [1.6, 2.6, 3.0], 13, 0.5);
  BL(s, ["Precision = TP / (TP + FP): ít viết bừa", "Recall = TP / (TP + FN): ít bỏ sót", "F1 = 2·TP / (2·TP + FP + FN)", "EM: bài đó đúng y hệt một đáp án mẫu"], 0.6, 3.6, 7.2, 2.0, 15);
  H(s, "Ví dụ ba bài", 8.2, 1.35, 4.5);
  table(s, [["Bài", "Mẫu", "LLM", "TP/FP/FN", "EM"], ["1", "{a⊑b, c⊑d}", "{a⊑b, c⊑d}", "2/0/0", "đúng"], ["2", "{e⊑f}", "{e⊑f, g⊑h}", "1/1/0", "sai"], ["3", "{}", "{}", "0/0/0", "đúng"]], 8.2, 1.8, [0.4, 1.1, 1.2, 1.0, 0.8], 11, 0.5);
  card(s, 0.6, 5.75, 12.15, 0.95, HEX.ink);
  s.addText([{ text: "Cộng lại (micro): ", options: { bold: true, color: HEX.amber } }, { text: "TP=3, FP=1, FN=0 → Precision 75%, Recall 100%, F1 = 6/7 = 85,7%, EM = 2/3 = 66,7%.", options: { color: "FFFFFF" } }], { ...TX, x: 0.9, y: 5.75, w: 11.6, h: 0.95, fontSize: 16, valign: "middle" });
}

// ---------------------------------------------------------------- 18 scoring 2
{
  const s = content("scoring.py (2): score_item, so với từng đáp án mẫu rồi chọn tốt nhất", SEC[4]);
  code(s, 0.6, 1.4, 6.8, 4.3, [{ t: "def score_item(pred, refs):", c: HEX.amber }, "  for name, ref in sorted(refs.items()):", "    tp = len(pred & ref)", "    fp = len(pred - ref)", "    fn = len(ref - pred)", "    k = _key(tp, fp, fn)", "    if best_key is None or k > best_key:", "      best, best_key, best_name = ..., k, name", "  exact = any(pred == r for r in refs.values())", "  return ItemScore(tp, fp, fn, exact, best_name)", "", { t: "def _key(tp, fp, fn):", c: HEX.amber }, "  denom = 2*tp + fp + fn", "  f1 = 1.0 if denom == 0 else 2*tp/denom", "  return (f1, tp, -fp, -fn)"], 12);
  H(s, "Đọc từng điểm", 7.8, 1.35, 5);
  BL(s, ["pred & ref: giao hai tập → TP. pred - ref: LLM thừa → FP. ref - pred: LLM thiếu → FN.", "Chọn đáp án mẫu cho điểm cao nhất theo khoá (F1, TP, −FP, −FN): hoà F1 thì ưu tiên nhiều TP, rồi ít FP, rồi ít FN.", "Rỗng so với rỗng: denom = 0 nên F1 = 1 (đúng hoàn toàn).", "sorted(...) giúp hoà thì luôn chọn cùng một người: kết quả tái lập được."], 7.8, 1.8, 4.95, 4.0, 14);
  card(s, 0.6, 5.85, 12.15, 0.85, HEX.mist);
  s.addText([{ text: "Lưu ý: ", options: { bold: true } }, { text: "\"best_ref\" chỉ là người khớp nhất cho bài này, không có nghĩa người đó tốt hơn người khác. Ba người cùng đáp án thì lấy người đứng đầu theo thứ tự tên." }], { ...TX, x: 0.85, y: 5.85, w: 11.65, h: 0.85, fontSize: 14, valign: "middle" });
}

// ---------------------------------------------------------------- 19 scoring 3 worked
{
  const s = content("scoring.py (3): chạy thử trên bài \"woods → wooded area\"", SEC[4]);
  P(s, "P: A man and a woman are walking together through the woods\nH: A man and a woman are walking through a wooded area", 0.6, 1.4, 12, 0.8, 14, C.text2);
  P(s, "Đáp án mẫu: Jorryt, Lasha, Stefan đều gán {(woods, wooded area)}; Ettore và Alternative không gán bài này.", 0.6, 2.25, 12, 0.5, 14);
  table(s, [["Dự đoán của LLM", "TP", "FP", "FN", "EM", "best_ref"], ["{(woods, wooded area)}", "1", "0", "0", "đúng", "Jorryt_KB"], ["{}  (rỗng)", "0", "0", "1", "sai", "Jorryt_KB"]], 0.6, 2.95, [4.6, 1.0, 1.0, 1.0, 1.6, 2.95], 14, 0.55);
  card(s, 0.6, 4.9, 6.0, 1.8, HEX.mist);
  s.addText([{ text: "Dòng 1: ", options: { bold: true } }, { text: "khớp hệt cả ba người → hoàn toàn đúng.", options: { breakLine: true } }, { text: "Dòng 2: ", options: { bold: true } }, { text: "dự đoán rỗng bỏ sót một quan hệ → FN = 1." }], { ...TX, x: 0.85, y: 4.9, w: 5.5, h: 1.8, fontSize: 15, valign: "middle", paraSpaceAfter: 6 });
  card(s, 6.75, 4.9, 6.0, 1.8, HEX.mist);
  s.addText([{ text: "Hai đáp án mẫu khác nhau: ", options: { bold: true, breakLine: true } }, { text: "Ettore={a⊑b}, Stefan={a⊑b, c⊑d}; LLM viết {a⊑b}. So với Ettore F1 = 1, so với Stefan F1 = 2/3 → chọn Ettore; EM đúng vì bằng đáp án của Ettore." }], { ...TX, x: 7.0, y: 4.9, w: 5.5, h: 1.8, fontSize: 14, valign: "middle", paraSpaceAfter: 4 });
}

// ---------------------------------------------------------------- 20 scoring 4 aggregate
{
  const s = content("scoring.py (4): aggregate, cộng dồn (micro) rồi mới tính", SEC[4]);
  code(s, 0.6, 1.4, 6.6, 3.5, [{ t: "def aggregate(scores):", c: HEX.amber }, "  tp = sum(s.tp for s in scores)", "  fp = sum(s.fp for s in scores)", "  fn = sum(s.fn for s in scores)", "  p = tp/(tp+fp) if tp+fp else 1.0", "  r = tp/(tp+fn) if tp+fn else 1.0", "  f1 = 2*tp/(2*tp+fp+fn) if ... else 1.0", "  em = mean(s.exact for s in scores)", "  return Metrics(n, em, p, r, f1)"], 13);
  H(s, "Micro nghĩa là gì", 7.6, 1.35, 5);
  BL(s, ["Cộng TP, FP, FN của mọi bài trước, rồi mới tính P, R, F1 một lần.", "Khác với macro (tính F1 từng bài rồi lấy trung bình): bài có nhiều quan hệ ảnh hưởng nhiều hơn."], 7.6, 1.8, 5.15, 1.8, 14);
  H(s, "Hai quy ước đã được kiểm chứng", 7.6, 3.7, 5.2);
  BL(s, ["Precision không xác định (LLM không viết gì) → báo cáo là 100, đúng cách Table 3.", "EM = tỉ lệ bài có dự đoán bằng một đáp án mẫu."], 7.6, 4.15, 5.15, 1.7, 14);
  card(s, 0.6, 5.15, 6.6, 1.5, HEX.mist);
  s.addText([{ text: "Dự đoán bị lỗi API (None): ", options: { bold: true } }, { text: "không có ItemScore, bài đó rơi khỏi mẫu số; đó là cột Support < 100% của paper." }], { ...TX, x: 0.85, y: 5.15, w: 6.1, h: 1.5, fontSize: 14, valign: "middle" });
}

// ---------------------------------------------------------------- 21 scoring 5 non-entailment
{
  const s = content("scoring.py (5): LLM nói non-entailment thì tính thế nào", SEC[4]);
  P(s, "Các bài trong tập đều có đáp án gốc là entailment. LLM trả lời non-entailment là sai nhãn. Phải phạt, nhưng paper không nói rõ cách tính.", 0.6, 1.4, 12.1, 0.8, 15);
  code(s, 0.6, 2.35, 6.2, 2.1, [{ t: "NON_ENTAILMENT = (\"<non-entailment>\",", c: HEX.amber }, "                  \"<non-entailment>\")", "", "if penalize_non_entailment and", "   labels[id] == \"non-entailment\":", "    pred = frozenset({NON_ENTAILMENT})"], 13);
  P(s, "Quan hệ giả này không bao giờ trùng đáp án nào, kể cả đáp án rỗng.", 0.6, 4.55, 6.2, 0.7, 14, C.text2);
  table(s, [["Đáp án mẫu", "LLM trả lời", "TP", "FP", "FN", "EM"], ["{a⊑b}", "non-entailment", "0", "1", "1", "sai"], ["{a⊑b, c⊑d}", "non-entailment", "0", "1", "2", "sai"], ["{} (rỗng)", "non-entailment", "0", "1", "0", "sai"]], 7.1, 2.35, [1.4, 1.75, 0.5, 0.5, 0.5, 0.6], 12, 0.5);
  H(s, "Vì sao không để rỗng?", 7.1, 4.55, 5.6);
  P(s, "Nếu coi là rỗng thì với 29% bài có đáp án rỗng, rỗng khớp rỗng và LLM được điểm tuyệt đối dù sai nhãn. Tờ giả buộc luôn bị phạt.", 7.1, 4.95, 5.65, 1.3, 14);
  card(s, 0.6, 5.35, 6.2, 1.3, HEX.ink);
  s.addText([{ text: "Bằng chứng: ", options: { bold: true, color: HEX.amber } }, { text: "áp quy tắc này lên 14.480 output đã lưu thì khớp Table 3 (6/8 mô hình đúng từng chữ số, 2/8 lệch ≤ 0,2). Đây là suy luận có kiểm chứng, không phải điều paper viết ra.", options: { color: "FFFFFF" } }], { ...TX, x: 0.85, y: 5.35, w: 5.7, h: 1.3, fontSize: 13, valign: "middle" });
}

// ---------------------------------------------------------------- 22 scoring 6 variants
{
  const s = content("scoring.py (6): per_item_scores, evaluate_run và các biến thể", SEC[4]);
  P(s, "per_item_scores chấm từng bài và trả dict id → ItemScore (cần cho bootstrap). evaluate_run chỉ gọi nó rồi aggregate.", 0.6, 1.4, 12.1, 0.7, 15);
  table(s, [["Tham số", "Tác dụng", "Dùng ở"], ["(mặc định)", "chấm thô: phải khớp từng chữ", "Table 3 (raw)"], ["lemmatize", "đưa dự đoán và đáp án về lemma (lemma.py)", "cột lemmatized"], ["order_agnostic", "(a,b) coi như (b,a): unordered() sắp xếp hai đối số", "cột unordered"], ["drop_non_entailment", "bỏ hẳn bài LLM trả lời non-entailment", "Table 5"], ["penalize_non_entailment", "tính bài đó là NON_ENTAILMENT (slide trước)", "Table 3"]], 0.6, 2.2, [3.3, 5.7, 3.15], 13, 0.55);
  card(s, 0.6, 5.65, 12.15, 1.05, HEX.mist);
  s.addText([{ text: "Table 3 và Table 5 khác nhau ở đâu: ", options: { bold: true } }, { text: "cùng output, nhưng Table 3 phạt bài non-entailment, Table 5 loại chúng. Haiku 5.5 trả lời non-entailment 23,4% bài nên chênh lệch giữa hai bảng rất lớn (F1 64,7 so với 79,8)." }], { ...TX, x: 0.85, y: 5.65, w: 11.65, h: 1.05, fontSize: 14, valign: "middle" });
}

// ---------------------------------------------------------------- 23 end-to-end
{
  const s = content("Ghép lại: một bài đi qua cả pipeline", SEC[5]);
  const st = [["data.py", "Item: P, H và các tập tham chiếu"], ["prompt.py", "build_prompt(P, H) → chuỗi dài ~6.900 ký tự"], ["llm.py", "call_claude → \"answer: entailment\\nrelations: {...}\""], ["parse.py", "→ ('entailment', frozenset({...}))"], ["scoring.py", "score_item → TP/FP/FN, EM → aggregate → F1"]];
  st.forEach((t, i) => {
    const y = 1.45 + i * 0.98;
    card(s, 0.6, y, 2.4, 0.78, i === 4 ? HEX.blue : HEX.mist);
    s.addText(t[0], { ...TX, x: 0.6, y, w: 2.4, h: 0.78, fontFace: "Courier New", fontSize: 15, bold: true, align: "center", valign: "middle", color: i === 4 ? "FFFFFF" : HEX.blue });
    s.addText(t[1], { ...TX, x: 3.25, y, w: 5.1, h: 0.78, fontSize: 14, valign: "middle" });
    if (i < 4) arrow(s, 1.8, y + 0.78, 1.8, y + 0.98);
  });
  code(s, 8.6, 1.45, 4.15, 4.8, [{ t: "items = load_items()", c: HEX.amber }, "it = items[2]", "p = build_prompt(it.premise,", "                 it.hypothesis)", "r = call_claude(p, \"haiku\")", "lab, pred = parse_response(", "                 r[\"raw\"])", "s = score_item(pred, it.refs)", { t: "# → ItemScore(tp, fp, fn,", c: "C9CED6" }, { t: "#     exact, best_ref)", c: "C9CED6" }], 12);
  P(s, "Các script 04 và 04b trong scripts/ làm đúng chuỗi này cho cả 362 bài × nhiều lượt.", 0.6, 6.4, 12, 0.4, 13, C.text2);
}

// ---------------------------------------------------------------- 24 quiz
{
  const s = content("Tự kiểm tra: sáu câu hỏi", SEC[5]);
  const q = [
    "parse_response(\"answer: entailment\") (không có dòng relations) trả về gì?",
    "LLM viết entails(a dog, an animal). Parser có xoá \"a\", \"an\" không? Vì sao?",
    "Đáp án mẫu {woods ⊑ wooded area}, LLM trả lời non-entailment. TP, FP, FN, EM?",
    "Ô CSV để trống và ô NO_RELATION khác nhau thế nào khi nạp?",
    "Vì sao parse_lex_cell trả frozenset mà không trả set?",
    "Hai đáp án mẫu: Ettore={a⊑b}, Stefan={a⊑b, c⊑d}; LLM viết {a⊑b, c⊑d}. Best_ref và EM?",
  ];
  q.forEach((t, i) => {
    const y = 1.4 + i * 0.9;
    badge(s, 0.6, y + 0.05, 0.5, String(i + 1));
    s.addText(t, { ...TX, x: 1.3, y, w: 11.4, h: 0.7, fontSize: 16, valign: "middle" });
  });
  P(s, "Gợi ý: nhìn lại slide parse.py (3), scoring.py (2) và (5), data.py (1) và (2).", 0.6, 6.5, 12, 0.4, 13, C.text2);
}

// ---------------------------------------------------------------- 25 answers
{
  const s = content("Đáp án và câu thầy cô hay hỏi", SEC[5]);
  const a = [
    "('entailment', frozenset()): có label entailment mà không có relations thì coi là tập rỗng.",
    "Không. Parser chỉ norm_text (chữ thường, gọn khoảng trắng), giữ \"a dog\", \"an animal\"; paper cấm sửa tự động. Validator sau này sẽ gắn cờ.",
    "TP=0, FP=1, FN=1, EM sai (dự đoán là tờ giả NON_ENTAILMENT).",
    "Ô trống → None: người đó không gán, không vào refs. NO_RELATION → frozenset() rỗng: đáp án hợp lệ \"không cần quan hệ\".",
    "frozenset băm được và không sửa được; cần cho set(non_alt) trong dataset_statistics.",
    "Với Ettore F1 = 2/3, với Stefan F1 = 1 → best_ref = Stefan; EM đúng (bằng đáp án của Stefan).",
  ];
  a.forEach((t, i) => {
    const y = 1.35 + i * 0.72;
    badge(s, 0.6, y + 0.05, 0.42, String(i + 1), HEX.green);
    s.addText(t, { ...TX, x: 1.2, y, w: 11.5, h: 0.62, fontSize: 13, valign: "middle" });
  });
  card(s, 0.6, 5.75, 12.15, 1.0, HEX.ink);
  s.addText([{ text: "Nếu thầy hỏi \"phần nào tự viết?\": ", options: { bold: true, color: HEX.amber } }, { text: "toàn bộ lexnli/ trừ third_party/ là nhóm tự viết. Dữ liệu 362 bài và output thô của 8 LLM lấy từ repo tác giả; prompt chép tay từ Appendix B; LLM tự chạy chỉ gồm Haiku 5.5 và Sonnet 5.5.", options: { color: "FFFFFF" } }], { ...TX, x: 0.9, y: 5.75, w: 11.6, h: 1.0, fontSize: 13, valign: "middle" });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("slides:", n, OUT);
})();

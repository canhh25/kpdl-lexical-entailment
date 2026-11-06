// Midterm report deck (Vietnamese) - Explaining Textual Entailment with Lexical Entailments
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const { applyTheme } = require("/root/.claude/skills/synced/780d3b40-3ae9-4cb6-b0cf-25345e3f12e3_bfb72136-ca67-4fae-8de9-7017cd287932/pptx/scripts/apply_theme.js");

const S = JSON.parse(fs.readFileSync("/home/user/kpdl/results/summary.json", "utf8"));
const OUT = "/home/user/kpdl/slides/KPDL_GiuaKy_LexicalEntailment.pptx";

const THEME = {
  name: "LexNLI",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: { dk1: "262B33", lt1: "FFFFFF", dk2: "4B5563", lt2: "F3F4F6", accent1: "0072B2", accent2: "E69F00",
            accent3: "D55E00", accent4: "7F8FA3", accent5: "009E73", accent6: "CC79A7", hlink: "0072B2", folHlink: "7F8FA3" },
};
const HEX = { ink: "262B33", teal: "0072B2", amber: "E69F00", brick: "D55E00", slate: "7F8FA3", sage: "009E73", mist: "F3F4F6", mid: "4B5563", grey: "9CA3AF" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Explaining Textual Entailment with Lexical Entailments - Báo cáo giữa kỳ KPDL";
pres.author = "Nhóm sinh viên";
const C = pres.SchemeColor;

pres.defineSlideMaster({
  title: "DARK", background: { color: HEX.ink },
  objects: [],
  slideNumber: { x: 12.3, y: 7.0, w: 0.5, h: 0.3, fontFace: "Calibri", fontSize: 11, color: "C9CED6" },
});
pres.defineSlideMaster({
  title: "CONTENT", background: { color: "FFFFFF" },
  objects: [
    { text: { text: "Khai phá dữ liệu · Báo cáo tiểu luận giữa kỳ", options: { x: 0.6, y: 7.0, w: 8, h: 0.3, fontFace: "Calibri", fontSize: 11, color: C.text2 } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.3, w: 12.1, h: 0.85, fontFace: "Cambria", fontSize: 28, bold: true, color: C.text1, align: "left", valign: "middle", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.3, y: 7.0, w: 0.5, h: 0.3, fontFace: "Calibri", fontSize: 11, color: C.text2 },
});

const TX = { fontFace: "Calibri", color: C.text1, margin: 0, isTextBox: true };
let n = 0;
const seenSections = new Set();
function content(title, notes, section) {
  if (section && !seenSections.has(section)) { pres.addSection({ title: section }); seenSections.add(section); }
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(title, { placeholder: "title" });
  if (notes) s.addNotes(notes);
  n++;
  return s;
}
function card(s, x, y, w, h, name, fill) {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.12, fill: { color: fill || HEX.mist }, line: { color: fill || HEX.mist }, objectName: name });
}
function badge(s, x, y, d, txt, color) {
  s.addShape(pres.ShapeType.ellipse, { x, y, w: d, h: d, fill: { color: color || HEX.teal }, line: { color: color || HEX.teal }, objectName: "badge " + txt });
  s.addText(txt, { x, y, w: d, h: d, align: "center", valign: "middle", fontFace: "Calibri", fontSize: 16, bold: true, color: "FFFFFF", margin: 0, isTextBox: true });
}
function arrow(s, x1, y1, x2, y2, color) {
  s.addShape(pres.ShapeType.line, { x: x1, y: y1, w: x2 - x1, h: y2 - y1, line: { color: color || HEX.mid, width: 2, endArrowType: "triangle" }, objectName: "arrow" });
}
function stat(s, x, y, w, big, label, color) {
  s.addText(big, { ...TX, x, y, w, h: 0.8, fontFace: "Cambria", fontSize: 40, bold: true, color: color || HEX.teal, align: "left" });
  s.addText(label, { ...TX, x, y: y + 0.82, w, h: 0.5, fontSize: 14, color: C.text2, valign: "top" });
}
const bullets = (arr, size) => arr.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < arr.length - 1, paraSpaceAfter: 6, fontSize: size || 16 } }));
const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);

// ------------------------------------------------------------------ 1. Title
{
  const s = pres.addSlide({ masterName: "DARK" });
  s.addText("TRƯỜNG ĐẠI HỌC CÔNG NGHỆ · ĐẠI HỌC QUỐC GIA HÀ NỘI", { ...TX, x: 0.8, y: 0.6, w: 11.5, h: 0.4, fontSize: 14, color: "C9CED6", charSpacing: 2 });
  s.addText("Explaining Textual Entailment with Lexical Entailments", { ...TX, x: 0.8, y: 1.7, w: 11.8, h: 1.5, fontFace: "Cambria", fontSize: 44, bold: true, color: "FFFFFF", valign: "top" });
  s.addText("Dùng LLM cung cấp quan hệ từ vựng cho chứng minh hình thức", { ...TX, x: 0.8, y: 3.35, w: 11.8, h: 0.6, fontFace: "Cambria", fontSize: 26, color: HEX.amber, italic: true });
  s.addText("de Jong, Morača, Cesari, Abzianidze · arXiv:2609.32491 [cs.CL], 09/2026", { ...TX, x: 0.8, y: 4.25, w: 11.8, h: 0.4, fontSize: 16, color: "C9CED6" });
  s.addText([{ text: "Báo cáo tiểu luận giữa kỳ – Khai phá dữ liệu", options: { bold: true, breakLine: true } },
             { text: "Học kỳ 1, năm học 2026–2027 · Nhóm: Nguyễn Hữu Cảnh – Đinh Tuấn Phong" }],
    { ...TX, x: 0.8, y: 5.6, w: 11.8, h: 0.9, fontSize: 18, color: "FFFFFF" });
  s.addNotes("Giới thiệu đề tài: bài báo mới (09/2026) về giải thích suy diễn văn bản bằng quan hệ từ vựng và dùng LLM làm nguồn tri thức cho bộ chứng minh LangPro. ~20 giây.");
  n++;
}

// ------------------------------------------------------------------ 2. Context
{
  const s = content("Bối cảnh: LLM suy luận tốt nhưng ta không biết nó dùng tri thức gì", "Động cơ: LLM bão hoà các benchmark NLI nhưng thiếu minh bạch; hệ logic minh bạch nhưng thiếu tri thức từ vựng. Ý tưởng kết hợp. ~45s", "I. Phân tích bài báo");
  s.addText(bullets([
    "NLI: cho tiền đề P, giả thuyết H – P có kéo theo H không?",
    "LLM đạt kết quả cao nhưng không rõ chúng dùng tri thức từ vựng nào, có đúng không.",
    "Hệ logic (LangPro) chứng minh minh bạch, nhưng thiếu tri thức từ vựng (WordNet không phủ hết).",
    "Ý tưởng: LLM chỉ đề xuất quan hệ kéo theo từ vựng; LangPro làm phần suy luận.",
  ], 18), { ...TX, x: 0.6, y: 1.45, w: 6.1, h: 5.0, valign: "top" });
  // example card
  card(s, 7.1, 1.45, 5.65, 5.1, "example card");
  s.addText("Ví dụ (Figure 1 của paper)", { ...TX, x: 7.35, y: 1.6, w: 5.2, h: 0.35, fontSize: 14, bold: true, color: HEX.teal });
  s.addText([{ text: "P: ", options: { bold: true, color: HEX.teal } }, { text: "A zoo keeper holds a chinchilla.", options: { breakLine: true } },
             { text: "H: ", options: { bold: true, color: HEX.teal } }, { text: "A person holds a small animal." }], { ...TX, x: 7.35, y: 2.0, w: 5.2, h: 0.9, fontSize: 16 });
  arrow(s, 9.9, 3.0, 9.9, 3.45);
  s.addText("LLM sinh LEX (quan hệ từ vựng)", { ...TX, x: 7.35, y: 3.5, w: 5.2, h: 0.3, fontSize: 14, bold: true, color: HEX.mid, align: "center" });
  s.addText([{ text: "zoo keeper ⊑ person", options: { breakLine: true } }, { text: "chinchilla ⊑ small animal" }],
    { ...TX, x: 7.55, y: 3.9, w: 4.8, h: 0.8, fontSize: 18, fontFace: "Cambria", bold: true, align: "center", color: HEX.ink });
  arrow(s, 9.9, 4.8, 9.9, 5.25);
  s.addText("LangPro + KB  →  tableau đóng  →  entailment", { ...TX, x: 7.35, y: 5.3, w: 5.2, h: 0.6, fontSize: 15, bold: true, align: "center", color: HEX.brick });
  s.addText("Không có KB: LangPro trả neutral (kiểm chứng trong thực nghiệm của nhóm)", { ...TX, x: 7.35, y: 5.9, w: 5.2, h: 0.5, fontSize: 12, color: C.text2, align: "center" });
}

// ------------------------------------------------------------------ 3. Authors
{
  const s = content("Tác giả và công bố", "Ba tác giả đầu là sinh viên Utrecht (dự án trong môn Reasoning with Natural Language, TLMV25020), Lasha Abzianidze là tác giả LangPro. Bài công bố tại AKBC 2026 (ACL Anthology); trên ACL Anthology ba sinh viên chỉ có đúng bài này, Lasha Abzianidze có nhiều công bố. Số trích dẫn: tra Google Scholar.", "I. Phân tích bài báo");
  const people = [
    ["Jorryt de Jong", "Utrecht University", "Tác giả đầu (first author) · tác giả repo kbprojection · ACL Anthology: 1 bài"],
    ["Stefan Morača", "Utrecht University", "Tác giả 2 · pipeline agentic · ACL Anthology: 1 bài"],
    ["Ettore Cesari", "Utrecht University", "Tác giả 3 · thư viện kbprojection (MIT) · ACL Anthology: 1 bài"],
  ];
  people.forEach((p, i) => {
    const x = 0.6 + i * 2.62;
    card(s, x, 1.45, 2.45, 2.0, "author card " + i);
    s.addText(p[0], { ...TX, x: x + 0.15, y: 1.6, w: 2.15, h: 0.6, fontFace: "Cambria", fontSize: 17, bold: true, valign: "top" });
    s.addText(p[1], { ...TX, x: x + 0.15, y: 2.2, w: 2.15, h: 0.3, fontSize: 14, color: HEX.teal, bold: true });
    s.addText(p[2], { ...TX, x: x + 0.15, y: 2.55, w: 2.15, h: 0.8, fontSize: 13, color: C.text2, valign: "top" });
  });
  card(s, 0.6, 3.65, 7.7, 3.1, "abzianidze card");
  s.addText("Lasha Abzianidze (tác giả liên hệ)", { ...TX, x: 0.8, y: 3.8, w: 7.3, h: 0.4, fontFace: "Cambria", fontSize: 19, bold: true });
  s.addText(bullets([
    "Assistant Professor, Linguistics – Institute for Language Sciences, Utrecht University",
    "Tác giả LangPro (EMNLP 2017 demo); PhD Tilburg 2017: “A natural proof system for natural language”",
    "Learning as Abduction (2020); SpaceNLI (2023); sách “Semantics and Deep Learning” (Cambridge, 2025)",
    "Gần đây: NLI tiếng Pháp kết hợp LLM và prover (2025), MERGE (2026); đồng tác giả nhiều nhất: Johan Bos (15), Rik van Noord (6)",
    "Google Scholar (11/2026): 1107 trích dẫn (793 từ 2021) · h-index 15 · i10-index 19",
  ], 13), { ...TX, x: 0.8, y: 4.3, w: 7.3, h: 2.35, valign: "top" });
  card(s, 8.55, 1.45, 4.2, 5.3, "paper meta card", HEX.ink);
  s.addText("Về bài báo", { ...TX, x: 8.8, y: 1.6, w: 3.7, h: 0.4, fontFace: "Cambria", fontSize: 19, bold: true, color: HEX.amber });
  s.addText(bullets([
    "Công bố: AKBC 2026, 11th Workshop on Automated Knowledge Base Construction (ACL Anthology); arXiv:2609.32491v1, cs.CL",
    "Tài trợ NWO: “Towards Explainable Natural Language Reasoning for AI”",
    "Bài báo “phát triển từ đồ án sinh viên” trong môn Reasoning with Natural Language (TLMV25020, Utrecht); công bố đầu tiên của ba sinh viên, tác giả liên hệ là L. Abzianidze",
    "Mã & dữ liệu: github.com/jorrytdejong/kbprojection (MIT)",
    "Bài mới nên chưa có số trích dẫn để so sánh",
  ], 14).map((b) => ({ text: b.text, options: { ...b.options, color: "FFFFFF" } })), { ...TX, x: 8.8, y: 2.1, w: 3.75, h: 4.5, valign: "top" });
}

// ------------------------------------------------------------------ 4. Problem statement
{
  const s = content("Phát biểu bài toán LEX-NLI", "Định nghĩa LEX: tập quan hệ kéo theo có hướng giữa từ/cụm từ; minimality, lemma hoá, hướng, định dạng. LEX có thể rỗng khi suy diễn chỉ dựa cú pháp. ~60s", "I. Phân tích bài báo");
  card(s, 0.6, 1.4, 5.9, 2.35, "input card");
  s.addText("Đầu vào", { ...TX, x: 0.8, y: 1.5, w: 5.5, h: 0.35, fontSize: 14, bold: true, color: HEX.teal });
  s.addText("Cặp (P, H) có nhãn entailment (từ SNLI/SICK).", { ...TX, x: 0.8, y: 1.9, w: 5.5, h: 0.4, fontSize: 16 });
  s.addText("Đầu ra", { ...TX, x: 0.8, y: 2.45, w: 5.5, h: 0.35, fontSize: 14, bold: true, color: HEX.teal });
  s.addText("Nhãn suy diễn + tập LEX = { a ⊑ b } nhỏ nhất giải thích vì sao H được suy ra từ P.", { ...TX, x: 0.8, y: 2.85, w: 5.5, h: 0.8, fontSize: 16, valign: "top" });
  s.addText("Bốn tính chất của LEX", { ...TX, x: 0.6, y: 4.0, w: 5.9, h: 0.4, fontFace: "Cambria", fontSize: 19, bold: true });
  const props = [["Tối thiểu", "bỏ quan hệ không cần, không chỉ “bỏ tính từ”"], ["Lemma hoá", "không mạo từ, trợ động từ, “to”, giới ngữ"], ["Đúng hướng", "arg1 cụ thể hơn arg2 (obese ⊑ fat)"], ["Định dạng", "đầu ra có cấu trúc, so sánh tự động"]];
  props.forEach((p, i) => {
    const y = 4.5 + i * 0.58;
    badge(s, 0.6, y, 0.42, String(i + 1));
    s.addText([{ text: p[0] + ": ", options: { bold: true } }, { text: p[1] }], { ...TX, x: 1.15, y, w: 5.4, h: 0.45, fontSize: 14, valign: "middle" });
  });
  // examples
  card(s, 6.9, 1.4, 5.85, 5.35, "examples card");
  s.addText("Ví dụ", { ...TX, x: 7.15, y: 1.5, w: 5.3, h: 0.35, fontSize: 14, bold: true, color: HEX.teal });
  const ex = [
    ["P: A person who is obese is holding a chinchilla.\nH: A fat person is holding a small animal.", "{ chinchilla ⊑ small animal, obese ⊑ fat }"],
    ["P: A woman dressed in red clothing is dancing inside a crowd.\nH: A woman in red is dancing in a crowd.", "{ }  (LEX rỗng – chỉ cần cú pháp)"],
    ["P: No person is cooking.\nH: No cook is cooking in the kitchen.", "{ cook ⊑ person }  (phủ định đảo hướng)"],
  ];
  ex.forEach((e, i) => {
    const y = 1.95 + i * 1.6;
    s.addText(e[0], { ...TX, x: 7.15, y, w: 5.4, h: 0.85, fontSize: 13, color: C.text2, valign: "top" });
    s.addText(e[1], { ...TX, x: 7.15, y: y + 0.88, w: 5.4, h: 0.5, fontFace: "Cambria", fontSize: 16, bold: true, color: HEX.ink });
  });
}

// ------------------------------------------------------------------ 5. Contributions & structure
{
  const s = content("Đóng góp chính và bố cục bài báo", "Ba đóng góp: tập kiểm thử có nhiều tham chiếu, đánh giá 8 LLM, dùng LLM làm bộ sinh KB cho LangPro. ~45s", "I. Phân tích bài báo");
  const cs = [["1", "Tập kiểm thử", "362 bài entailment (SNLI+SICK) kèm 1–4 tập LEX tham chiếu do người gán nhãn."],
              ["2", "Đánh giá nội tại", "8 LLM (GPT-5.4, Claude 4.5, Gemini 3.x, GPT-OSS, Gemma 3) trên EM và micro-F1."],
              ["3", "Đánh giá ngoại tại", "LLM làm bộ sinh KB cho LangPro: one-shot và agentic, trên 1000 bài SNLI."]];
  cs.forEach((c, i) => {
    const x = 0.6 + i * 4.1;
    card(s, x, 1.45, 3.9, 2.7, "contribution " + c[0]);
    badge(s, x + 0.2, 1.65, 0.55, c[0]);
    s.addText(c[1], { ...TX, x: x + 0.9, y: 1.65, w: 2.9, h: 0.55, fontFace: "Cambria", fontSize: 18, bold: true, valign: "middle" });
    s.addText(c[2], { ...TX, x: x + 0.2, y: 2.4, w: 3.5, h: 1.6, fontSize: 15, valign: "top" });
  });
  s.addText("Bố cục", { ...TX, x: 0.6, y: 4.4, w: 4, h: 0.4, fontFace: "Cambria", fontSize: 19, bold: true });
  const secs = ["§1–2 Giới thiệu, công trình liên quan", "§3 Giải thích có cấu trúc bằng LEX", "§4 Xây dựng tập kiểm thử", "§5 LEX cho chứng minh hình thức", "§6–7 Thí nghiệm, kết quả", "§8–9 Phân tích, kết luận"];
  secs.forEach((t, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    s.addText(t, { ...TX, x: 0.6 + col * 6.1, y: 4.9 + row * 0.6, w: 5.9, h: 0.45, fontSize: 15 });
  });
}

// ------------------------------------------------------------------ 6. Data
{
  const t2 = S.table2.stats;
  const s = content("Dữ liệu: 362 bài entailment, nhiều tham chiếu LEX", "Quy trình: 4 tác giả chọn 70-100 bài, mỗi bài được 3 người gán LEX độc lập, rồi adjudication. 20% LEX có >1 quan hệ, 29% rỗng. ~60s", "I. Phân tích bài báo");
  stat(s, 0.6, 1.45, 2.8, String(t2.total_problems), "bài toán (280 SNLI · 82 SICK)");
  stat(s, 3.6, 1.45, 2.8, String(t2.total_lex), "tập LEX tham chiếu (kể cả LEX thứ 4)", HEX.brick);
  stat(s, 6.6, 1.45, 2.8, "80.9 %", "EM trung bình giữa người gán nhãn (IAA)", HEX.mid);
  stat(s, 9.6, 1.45, 3.2, "84.9 %", "micro-F1 trung bình giữa người gán nhãn", HEX.slate);
  s.addText("Quy trình xây dựng", { ...TX, x: 0.6, y: 3.45, w: 6, h: 0.4, fontFace: "Cambria", fontSize: 19, bold: true });
  const steps = ["Mỗi tác giả chọn 70–100 bài entailment (20–30 % có LEX rỗng)", "Mỗi bài được 2 người khác gán LEX độc lập → 3 LEX/bài", "Adjudication: sửa lỗi, giữ biến thể hợp lệ, thêm LEX thứ 4 (22 bài)"];
  steps.forEach((t, i) => { badge(s, 0.6, 4.0 + i * 0.85, 0.5, String(i + 1)); s.addText(t, { ...TX, x: 1.3, y: 4.0 + i * 0.85, w: 5.3, h: 0.7, fontSize: 15, valign: "middle" }); });
  s.addChart(pres.charts.BAR, [{ name: "Tỉ lệ LEX (%)", labels: ["0 quan hệ", "1 quan hệ", "2 quan hệ", "≥3 quan hệ"], values: [t2.size0_pct, t2.size1_pct, t2.size2_pct, t2.size3plus_pct].map((v) => Math.round(v * 10) / 10) }], {
    x: 7.2, y: 3.4, w: 5.6, h: 3.4, barDir: "col", chartColors: [HEX.teal], showTitle: true, title: "Phân bố kích thước LEX (%)", titleFontFace: "Calibri", titleFontSize: 14, titleColor: HEX.ink,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 12, dataLabelColor: HEX.ink, dataLabelFontFace: "Calibri", dataLabelFormatCode: "0.0", showLegend: false,
    catAxisLabelColor: HEX.mid, catAxisLabelFontSize: 12, catAxisLabelFontFace: "Calibri", valAxisLabelColor: HEX.mid, valAxisLabelFontSize: 11, valAxisLabelFontFace: "Calibri", valAxisMaxVal: 60,
    valGridLine: { color: "E1E4E8", size: 0.5 }, catGridLine: { style: "none" },
  });
}

// ------------------------------------------------------------------ 7. Method overview
{
  const s = content("Phương pháp: một pipeline, hai cách đánh giá", "Bài toán NLI -> LLM -> (nhãn, LEX). Nội tại: so với tham chiếu. Ngoại tại: nạp KB vào LangPro. ~60s", "I. Phân tích bài báo");
  const box = (x, y, w, h, t, fill, col) => { card(s, x, y, w, h, "box " + t, fill); s.addText(t, { ...TX, x: x + 0.1, y, w: w - 0.2, h, fontSize: 15, bold: true, align: "center", valign: "middle", color: col || HEX.ink }); };
  box(0.6, 3.1, 2.2, 1.3, "Bài toán NLI\n(P, H)", HEX.mist);
  box(3.4, 3.1, 2.4, 1.3, "LLM + prompt\n(9 ví dụ, 6 quy tắc)", HEX.teal, "FFFFFF");
  box(6.4, 3.1, 2.1, 1.3, "Nhãn + tập LEX\n{ a ⊑ b }", HEX.mist);
  arrow(s, 2.8, 3.75, 3.4, 3.75); arrow(s, 5.8, 3.75, 6.4, 3.75);
  // branches
  arrow(s, 8.5, 3.55, 9.2, 2.3); arrow(s, 8.5, 3.95, 9.2, 5.2);
  card(s, 9.2, 1.7, 3.6, 1.7, "intrinsic");
  s.addText([{ text: "Nội tại (intrinsic)", options: { bold: true, color: HEX.teal, breakLine: true } }, { text: "So với 1–4 LEX tham chiếu: Exact Match, micro-F1 (+ lemma, + không phân biệt thứ tự)" }], { ...TX, x: 9.35, y: 1.8, w: 3.3, h: 1.5, fontSize: 15, valign: "top" });
  card(s, 9.2, 4.2, 3.6, 2.0, "extrinsic");
  s.addText([{ text: "Ngoại tại (extrinsic)", options: { bold: true, color: HEX.brick, breakLine: true } }, { text: "LEX → KB isa_wn(a,b) → LangPro (tableau). Đo số bài chứng minh được; one-shot vs agentic (critic → refine)" }], { ...TX, x: 9.35, y: 4.3, w: 3.3, h: 1.8, fontSize: 15, valign: "top" });
  s.addText("Điểm nhấn: LLM không dự đoán nhãn hay dịch sang logic – chỉ đề xuất tri thức từ vựng; LangPro tự quyết định tri thức đó có đủ để chứng minh hay không.", { ...TX, x: 0.6, y: 1.5, w: 8.2, h: 1.2, fontSize: 18, color: HEX.mid, italic: true, valign: "top" });
  s.addText("Điều kiện thí nghiệm: 8 LLM × 5 lượt (nội tại); 5 LLM nhỏ trên 1000 bài SNLI (ngoại tại)", { ...TX, x: 0.6, y: 5.0, w: 8.2, h: 0.8, fontSize: 16, color: C.text2, valign: "top" });
}

// ------------------------------------------------------------------ 8. Prompt
{
  const s = content("Prompt: quy tắc định dạng + 9 ví dụ + hiệu chỉnh độ chính xác", "Appendix B-C: ablation 4 mức prompt, chọn few-shot precision (micro-F1 69.2). Nhóm đã đối chiếu prompt chép tay với prompt tác giả dùng: giống từng dòng. ~60s", "I. Phân tích bài báo");
  s.addText(bullets([
    "Định nghĩa: ⊑ giữa các cụm từ lemma hoá",
    "6 quy tắc: hợp lý, không bỏ tính từ, không trợ động từ, lemma, không mạo từ, không giới ngữ",
    "9 ví dụ (8 entailment, 1 non-entailment) kèm “unwanted output” + giải thích",
    "Khối calibration: chỉ xuất quan hệ cần thiết, không dùng suy diễn xã hội/sự kiện",
    "Đầu ra: answer + relations; mỗi mô hình chạy 5 lần",
  ], 17), { ...TX, x: 0.6, y: 1.45, w: 6.4, h: 4.6, valign: "top" });
  card(s, 0.6, 5.55, 6.4, 1.2, "output format", HEX.ink);
  s.addText("answer: entailment\nrelations: { entails(start up, run) }", { x: 0.85, y: 5.65, w: 6, h: 1.0, fontFace: "Courier New", fontSize: 15, color: "FFFFFF", margin: 0, isTextBox: true, valign: "middle" });
  s.addChart(pres.charts.BAR, [{ name: "micro-F1 (%)", labels: ["Zero-shot cơ bản", "Zero-shot + quy tắc", "Few-shot", "Few-shot precision"], values: [43.8, 53.5, 65.2, 69.2] }], {
    x: 7.3, y: 1.45, w: 5.5, h: 5.3, barDir: "col", chartColors: [HEX.teal], showTitle: true, title: "Chọn prompt (Appendix C): micro-F1 trung bình 4 mô hình", titleFontSize: 14, titleFontFace: "Calibri", titleColor: HEX.ink,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 12, dataLabelColor: HEX.ink, dataLabelFontFace: "Calibri", dataLabelFormatCode: "0.0", showLegend: false,
    catAxisLabelColor: HEX.mid, catAxisLabelFontSize: 12, catAxisLabelFontFace: "Calibri", valAxisLabelColor: HEX.mid, valAxisLabelFontSize: 11, valAxisLabelFontFace: "Calibri", valAxisMaxVal: 80, valAxisMinVal: 0,
    valGridLine: { color: "E1E4E8", size: 0.5 }, catGridLine: { style: "none" },
  });
}

// ------------------------------------------------------------------ 9. Metrics & baselines
{
  const s = content("Độ đo và các hệ so sánh", "Best-match trên nhiều tham chiếu; non-entailment bị phạt (khác mọi LEX vàng kể cả rỗng). Ba baseline. ~60s", "I. Phân tích bài báo");
  s.addText("Độ đo (so với mọi tham chiếu, lấy khớp tốt nhất)", { ...TX, x: 0.6, y: 1.4, w: 6.2, h: 0.4, fontFace: "Cambria", fontSize: 18, bold: true });
  s.addText(bullets([
    "Exact Match (EM): tập dự đoán trùng một tham chiếu",
    "micro-P / R / F1: cộng TP, FP, FN qua các bài",
    "Lemmatized F1: lemma hoá cả hai phía bằng POS theo ngữ cảnh",
    "Argument-unordered F1: a ⊑ b ≡ b ⊑ a",
    "Dự đoán non-entailment = LEX khác mọi LEX vàng (kể cả rỗng)",
  ], 15), { ...TX, x: 0.6, y: 1.9, w: 6.2, h: 4.2, valign: "top" });
  s.addText("Baseline", { ...TX, x: 7.2, y: 1.4, w: 5.5, h: 0.4, fontFace: "Cambria", fontSize: 18, bold: true });
  const bl = [["Empty LEX", "luôn trả tập rỗng (chặn dưới)"], ["WordNet & Rules", "span chỉ có ở P / chỉ có ở H, giữ nếu WordNet xác nhận ⊑"], ["WordNet & Oracle", "nhìn tham chiếu, giữ quan hệ WordNet xác nhận: precision 100 %"]];
  bl.forEach((b, i) => {
    const y = 1.95 + i * 1.5;
    card(s, 7.2, y, 5.55, 1.3, "baseline " + i);
    s.addText(b[0], { ...TX, x: 7.4, y: y + 0.12, w: 5.2, h: 0.4, fontSize: 16, bold: true, color: HEX.teal });
    s.addText(b[1], { ...TX, x: 7.4, y: y + 0.55, w: 5.2, h: 0.65, fontSize: 14, valign: "top" });
  });
}

// ------------------------------------------------------------------ 10. Paper results (intrinsic + extrinsic, merged)
{
  const short = { "anthropic/claude-sonnet-4.5": "Sonnet 4.5", "google/gemini-3.1-flash-lite": "Gem 3.1 FL", "google/gemini-3.5-flash": "Gem 3.5 Fl", "openai/gpt-5.4": "GPT-5.4", "anthropic/claude-haiku-4.5": "Haiku 4.5", "openai/gpt-5.4-mini": "GPT-5.4 mini", "openai/gpt-oss-20b": "GPT-OSS 20B", "google/gemma-3-4b-it": "Gemma 3 4B" };
  const labels = S.t3.map((r) => short[r.model]);
  const s = content("Kết quả của paper: LLM kém người, KB từ LLM giúp prover", "Trái: Table 3 (nội tại). Phải: Table 4 (ngoại tại; LangPro+WordNet chứng minh 157/1000). Phát hiện tinh tế: chỉ 1/14 (one-shot) và 3/15 (agentic) bài thêm là nhờ quan hệ hợp lý; còn lại bù lỗi parser. ~75s", "I. Phân tích bài báo");
  const common = { barDir: "bar", showTitle: true, titleFontSize: 13, titleFontFace: "Calibri", titleColor: HEX.ink, showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 11, dataLabelColor: HEX.ink, dataLabelFontFace: "Calibri", dataLabelFormatCode: "0.0", catAxisOrientation: "maxMin",
    catAxisLabelColor: HEX.mid, catAxisLabelFontSize: 11, catAxisLabelFontFace: "Calibri", valAxisLabelColor: HEX.mid, valAxisLabelFontSize: 10, valAxisLabelFontFace: "Calibri", valGridLine: { color: "E1E4E8", size: 0.5 }, catGridLine: { style: "none" } };
  s.addChart(pres.charts.BAR, [{ name: "micro-F1 raw (%)", labels, values: S.t3.map((r) => r.paper_F1) }], { ...common, x: 0.6, y: 1.3, w: 6.0, h: 4.1, chartColors: [HEX.slate], title: "Nội tại: micro-F1 (Table 3)", showLegend: false, valAxisMaxVal: 100, valAxisMinVal: 0 });
  const m5 = ["Gem 3.1 FL", "Haiku 4.5", "GPT-5.4 mini", "GPT-OSS 20B", "Gemma 3 4B"];
  s.addChart(pres.charts.BAR, [{ name: "LLM₁ (one-shot)", labels: m5, values: [165, 165, 162, 158, 163] }, { name: "LLMₐ + WordNet (agentic)", labels: m5, values: [193, 190, 199, 212, 182] }],
    { ...common, x: 6.8, y: 1.3, w: 6.0, h: 4.1, chartColors: [HEX.slate, HEX.teal], title: "Ngoại tại: bài chứng minh được /1000 (Table 4)", dataLabelFormatCode: "0", showLegend: true, legendPos: "b", legendFontSize: 11, legendFontFace: "Calibri", legendColor: HEX.mid, valAxisMinVal: 0, valAxisMaxVal: 240 });
  card(s, 0.6, 5.55, 12.2, 1.25, "paper takeaways", HEX.mist);
  s.addText(bullets(["Tốt nhất 73.1 F1 / 58.2 EM, kém người (84.9 / 80.9); recall ≫ precision: sinh thừa quan hệ", "LangPro + WordNet: 157 bài; thêm KB của LLM: tối đa 212 (GPT-OSS-20B, agentic)", "Nhưng chỉ 1/14 và 3/15 bài “được cứu” nhờ quan hệ hợp lý: nhiều bài chỉ bù lỗi parser"], 13), { ...TX, x: 0.85, y: 5.62, w: 11.7, h: 1.12, valign: "middle" });
}

// ================================================================== Part II
// ------------------------------------------------------------------ 11. Software, data and six steps (merged)
{
  const s = content("Phần mềm, dữ liệu và sáu bước code lại paper", "Công cụ & dữ liệu; phần tự viết vs phần dùng lại; sáu bước code lại (chi tiết: docs/CAC_BUOC_CODE_LAI_PAPER.md). ~60s", "II. Thực nghiệm của nhóm");
  const st = ["Dựng môi trường", "Dữ liệu + prompt", "Gọi LLM + parse", "Độ đo", "Baseline", "Ngoại tại"];
  st.forEach((t, i) => {
    const x = 0.6 + i * 2.05;
    card(s, x, 1.3, 1.95, 1.0, "step card " + (i + 1));
    badge(s, x + 0.12, 1.42, 0.4, String(i + 1), i < 4 ? HEX.teal : HEX.brick);
    s.addText(t, { ...TX, x: x + 0.12, y: 1.86, w: 1.75, h: 0.38, fontSize: 13, bold: true, valign: "middle" });
  });
  const rows = [
    ["Thành phần", "Mô tả / địa chỉ", "Ghi chú"],
    ["Mã tác giả", "github.com/jorrytdejong/kbprojection (MIT)", "Tham chiếu, dữ liệu, kết quả lưu sẵn"],
    ["Mã nhóm", "gói lexnli/ (Python 3.13), ~1060 dòng: data, prompt, parse, scoring, lemma, baselines, llm, langpro, extrinsic", "Tự viết từ đầu theo paper"],
    ["Dữ liệu", "362 bài SNLI/SICK (1108 tập LEX); 1000 bài SNLI entailment", "Lấy từ repo tác giả"],
    ["Prover + parser", "LangPro (nhánh nl) + SWI-Prolog; EasyCCG + spaCy; WordNet 3.0 (NLTK)", "Cài cục bộ"],
    ["LLM", "Claude Haiku 5.5, Sonnet 5.5 (CLI claude -p); 8 LLM khác: chỉ chấm lại output tác giả đã lưu", "Không chạy lại các LLM khác"],
  ];
  s.addTable(rows.map((r, i) => r.map((c) => ({ text: c, options: { bold: i === 0, color: i === 0 ? "FFFFFF" : HEX.ink, fill: { color: i === 0 ? HEX.ink : (i % 2 ? "FFFFFF" : HEX.mist) }, fontFace: "Calibri", fontSize: 13, valign: "middle" } }))),
    { x: 0.6, y: 2.6, w: 12.15, colW: [1.9, 6.65, 3.6], rowH: [0.45, 0.6, 0.75, 0.6, 0.75, 0.75], border: { type: "solid", pt: 0.5, color: "E1E4E8" }, margin: [0.04, 0.1, 0.04, 0.1] });
}

// ------------------------------------------------------------------ 14. Scenarios
{
  const s = content("Kịch bản thực nghiệm: giống và khác tác giả", "Năm kịch bản. S1-S3 kiểm chứng cài đặt; S4-S5 là thực nghiệm mới với Claude 5.5. ~60s", "II. Thực nghiệm của nhóm");
  const rows = [
    ["", "Nội dung", "Giống tác giả", "Khác tác giả"],
    ["S1", "Thống kê dữ liệu + IAA (Table 2)", "Cùng dữ liệu, cùng định nghĩa", "Mã tự viết"],
    ["S2", "Chấm lại 14480 câu trả lời của 8 LLM (Table 3, 5)", "Cùng câu trả lời thô", "Parser + scorer tự viết"],
    ["S3", "Baseline: Empty, WordNet & Rules/Oracle", "Mô tả trong §6.1", "Cài đặt tự viết; chi tiết ứng viên suy từ mô tả"],
    ["S4", "LLM mới: Haiku 5.5 ×5, Sonnet 5.5 ×3 (362 bài)", "Cùng prompt, cùng độ đo", "Mô hình khác; 3–5 lượt; chạy qua CLI"],
    ["S5", "LangPro + KB: WordNet-only, LLM₁, LLMₐ (± WN)", "Cùng 1000 bài, cùng cấu hình", "Haiku 5.5; parser/prover chạy cục bộ; critic/refine tự viết"],
  ];
  s.addTable(rows.map((r, i) => r.map((c, j) => ({ text: c, options: { bold: i === 0 || j === 0, color: i === 0 ? "FFFFFF" : HEX.ink, fill: { color: i === 0 ? HEX.ink : (i % 2 ? "FFFFFF" : HEX.mist) }, fontFace: "Calibri", fontSize: 14, valign: "middle" } }))),
    { x: 0.6, y: 1.4, w: 12.15, colW: [0.7, 4.65, 3.3, 3.5], rowH: [0.5, 0.85, 0.85, 0.85, 0.85, 0.95], border: { type: "solid", pt: 0.5, color: "E1E4E8" }, margin: [0.05, 0.1, 0.05, 0.1] });
}

// ------------------------------------------------------------------ 15. S1
{
  const t2 = S.table2.stats, ia = S.table2.iaa;
  const s = content("S1 – Dữ liệu và độ đồng thuận giữa người gán nhãn: khớp Table 2", "Thống kê khớp tuyệt đối. IAA: EM lệch <=0.4; F1 lệch 0.6-1.2 (phiên bản annotation / luật chọn khi hoà). ~45s", "II. Thực nghiệm của nhóm");
  const hdr = (t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: HEX.ink }, fontFace: "Calibri", fontSize: 13, align: "center", valign: "middle" } });
  const cell = (t, o) => ({ text: String(t), options: Object.assign({ fontFace: "Calibri", fontSize: 13, color: HEX.ink, align: "center", valign: "middle" }, o || {}) });
  const stats = [["Tổng số bài", 362, t2.total_problems], ["SNLI / SICK", "280 / 82", t2.snli + " / " + t2.sick], ["Bài có LEX duy nhất", 223, 223], ["Bài có LEX thứ 4", 22, t2.alt_lex_problems], ["Tổng số LEX", 1108, t2.total_lex], ["Kích thước 0/1/2/3+ (%)", "29/51/14/6", [t2.size0_pct, t2.size1_pct, t2.size2_pct, t2.size3plus_pct].map((v) => Math.round(v)).join("/")]];
  s.addText("Thống kê dữ liệu", { ...TX, x: 0.6, y: 1.35, w: 6, h: 0.4, fontFace: "Cambria", fontSize: 18, bold: true });
  s.addTable([[hdr("Chỉ số"), hdr("Paper"), hdr("Nhóm")]].concat(stats.map((r, i) => [cell(r[0], { align: "left", fill: { color: i % 2 ? "FFFFFF" : HEX.mist } }), cell(r[1], { fill: { color: i % 2 ? "FFFFFF" : HEX.mist } }), cell(r[2], { bold: true, color: HEX.teal, fill: { color: i % 2 ? "FFFFFF" : HEX.mist } })])),
    { x: 0.6, y: 1.85, w: 5.9, colW: [2.9, 1.5, 1.5], rowH: 0.55, border: { type: "solid", pt: 0.5, color: "E1E4E8" } });
  s.addText("Annotator vs rest (EM / micro-F1, %)", { ...TX, x: 6.9, y: 1.35, w: 6, h: 0.4, fontFace: "Cambria", fontSize: 18, bold: true });
  const names = { Ettore: "Annotator-1", Jorryt: "Annotator-2", Lasha: "Annotator-3", Stefan: "Annotator-4" };
  s.addTable([[hdr("Người gán"), hdr("n"), hdr("EM paper"), hdr("EM nhóm"), hdr("F1 paper"), hdr("F1 nhóm")]].concat(ia.map((r, i) => {
    const f = { fill: { color: i % 2 ? "FFFFFF" : HEX.mist } };
    return [cell(names[r.annotator], Object.assign({ align: "left" }, f)), cell(r.n, f), cell(f1(r.paper_EM), f), cell(f1(r.EM), Object.assign({ bold: true, color: HEX.teal }, f)), cell(f1(r.paper_microF1), f), cell(f1(r.microF1), Object.assign({ bold: true, color: HEX.teal }, f))];
  })), { x: 6.9, y: 1.85, w: 5.85, colW: [1.55, 0.6, 0.9, 0.9, 0.95, 0.95], rowH: 0.55, border: { type: "solid", pt: 0.5, color: "E1E4E8" } });
  s.addText("Thống kê dữ liệu khớp tuyệt đối. IAA: EM lệch ≤ 0.4 điểm, micro-F1 cao hơn 0.6–1.2 điểm (khả năng do luật chọn tham chiếu khi hoà / phiên bản annotation).", { ...TX, x: 6.9, y: 4.9, w: 5.85, h: 1.2, fontSize: 14, color: HEX.mid, valign: "top" });
  s.addText("Phát hiện nhỏ: tập 362 bài có 2 bài gán nhãn gốc không phải entailment (1 contradiction, 1 neutral).", { ...TX, x: 0.6, y: 5.8, w: 5.9, h: 0.8, fontSize: 13, color: C.text2, valign: "top" });
}

// ------------------------------------------------------------------ 16. S2
{
  const short = { "anthropic/claude-sonnet-4.5": "Sonnet 4.5", "google/gemini-3.1-flash-lite": "Gem 3.1 FL", "google/gemini-3.5-flash": "Gem 3.5 Fl", "openai/gpt-5.4": "GPT-5.4", "anthropic/claude-haiku-4.5": "Haiku 4.5", "openai/gpt-5.4-mini": "GPT-5.4 mini", "openai/gpt-oss-20b": "GPT-OSS 20B", "google/gemma-3-4b-it": "Gemma 3 4B" };
  const labels = S.t3.map((r) => short[r.model]);
  const s = content("S2 – Chấm lại 14480 câu trả lời đã lưu: scorer tự viết tái hiện Table 3", "6/8 mô hình khớp từng chữ số; Sonnet 4.5 và GPT-5.4 mini lệch 0.1-0.2. Giả thuyết non-entailment bị phạt được kiểm chứng: bỏ nhãn ra thì ra số của REPORT.md. ~60s", "II. Thực nghiệm của nhóm");
  s.addChart(pres.charts.BAR, [{ name: "Paper (Table 3)", labels, values: S.t3.map((r) => r.paper_F1) }, { name: "Nhóm (replay)", labels, values: S.t3.map((r) => Math.round(r.F1 * 10) / 10) }], {
    x: 0.6, y: 1.35, w: 8.2, h: 5.4, barDir: "col", chartColors: [HEX.grey, HEX.teal], showTitle: true, title: "micro-F1 raw (%)", titleFontSize: 14, titleFontFace: "Calibri", titleColor: HEX.ink,
    showLegend: true, legendPos: "b", legendFontSize: 12, legendFontFace: "Calibri", legendColor: HEX.mid, catAxisLabelColor: HEX.mid, catAxisLabelFontSize: 11, catAxisLabelFontFace: "Calibri",
    valAxisLabelColor: HEX.mid, valAxisLabelFontSize: 11, valAxisLabelFontFace: "Calibri", valAxisMinVal: 0, valAxisMaxVal: 90, valGridLine: { color: "E1E4E8", size: 0.5 }, catGridLine: { style: "none" },
  });
  stat(s, 9.1, 1.45, 3.7, "6 / 8", "mô hình khớp Table 3 từng chữ số (EM, F1, P, R, Δ); 2 còn lại lệch ≤ 0.2", HEX.teal);
  s.addText(bullets([
    "Sonnet 4.5 và GPT-5.4 mini: lệch ≤ 0.2 điểm (ca biên của parser/làm tròn)",
    "Table 5 (loại bài non-entailment): khớp ≤ 0.2 điểm",
    "Bỏ nhãn: kết quả trùng REPORT.md của tác giả (≤ 0.2) → xác nhận cách phạt non-entailment",
  ], 14), { ...TX, x: 9.1, y: 3.05, w: 3.7, h: 3.7, valign: "top" });
}

// ------------------------------------------------------------------ 17. S3
{
  const s = content("S3 – Baseline: Empty khớp; hai baseline WordNet hào phóng hơn", "Empty khớp. WordNet&Oracle: EM khớp 64.1 nhưng recall 57.4 vs 54.4. WordNet&Rules: P, EM gần; recall 50.3 vs 40.0 - paper không nêu đủ chi tiết sinh ứng viên. ~45s", "II. Thực nghiệm của nhóm");
  const hdr = (t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: HEX.ink }, fontFace: "Calibri", fontSize: 14, align: "center", valign: "middle" } });
  const cell = (t, o) => ({ text: String(t), options: Object.assign({ fontFace: "Calibri", fontSize: 14, color: HEX.ink, align: "center", valign: "middle" }, o || {}) });
  const rows = [[hdr("Hệ thống"), hdr("EM paper"), hdr("EM nhóm"), hdr("F1 paper"), hdr("F1 nhóm"), hdr("P paper | nhóm"), hdr("R paper | nhóm")]];
  S.base.forEach((r, i) => { const f = { fill: { color: i % 2 ? "FFFFFF" : HEX.mist } }; rows.push([cell(r.system, Object.assign({ align: "left", bold: true }, f)), cell(f1(r.paper_EM), f), cell(f1(r.EM), Object.assign({ bold: true, color: HEX.teal }, f)), cell(f1(r.paper_F1), f), cell(f1(r.F1), Object.assign({ bold: true, color: HEX.teal }, f)), cell(f1(r.paper_P) + " | " + f1(r.P), f), cell(f1(r.paper_R) + " | " + f1(r.R), f)]); });
  s.addTable(rows, { x: 0.6, y: 1.5, w: 12.15, colW: [2.6, 1.3, 1.3, 1.3, 1.3, 2.2, 2.15], rowH: 0.7, border: { type: "solid", pt: 0.5, color: "E1E4E8" } });
  card(s, 0.6, 4.5, 12.15, 2.2, "reading card");
  s.addText(bullets([
    "Empty LEX: 37.0 % bài có tham chiếu rỗng – khớp tuyệt đối.",
    "WordNet & Oracle: EM khớp 64.1; recall 57.4 vs 54.4 – ~57 % quan hệ vàng có trong WordNet (bao đóng hypernym/entailment/similar-to).",
    "WordNet & Rules: precision gần (69.0 vs 70.2), recall cao hơn 10 điểm: paper không nêu độ dài span/lọc ứng viên → phải suy đoán.",
  ], 14), { ...TX, x: 0.85, y: 4.6, w: 11.7, h: 2.0, valign: "middle" });
}

// ------------------------------------------------------------------ 18. S4
{
  const cl = Object.fromEntries(S.claude.map((r) => [r.model, r]));
  const hk = cl["claude-haiku-5-5"], sn = cl["claude-sonnet-5-5"];
  const s = content("S4 – Claude 5.5 trên LEX-NLI: gần thế hệ 4.5, Haiku thận trọng hơn", "Haiku 5.5 hay trả non-entailment (23%) nên bị phạt nặng ở Table 3, nhưng ở Table 5 lại cao nhất (79.8 > 77.8 tốt nhất của paper) - chọn lọc nhưng chính xác. Sonnet 5.5: EM cao hơn Sonnet 4.5. ~75s", "II. Thực nghiệm của nhóm");
  const hdr = (t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: HEX.ink }, fontFace: "Calibri", fontSize: 13, align: "center", valign: "middle" } });
  const cell = (t, o) => ({ text: String(t), options: Object.assign({ fontFace: "Calibri", fontSize: 13, color: HEX.ink, align: "center", valign: "middle" }, o || {}) });
  const row = (name, em, f, p, r, nonent, t5, hi, fill) => [cell(name, { align: "left", bold: true, fill: { color: fill } }), cell(em, { fill: { color: fill }, bold: hi, color: hi ? HEX.teal : HEX.ink }), cell(f, { fill: { color: fill }, bold: hi, color: hi ? HEX.teal : HEX.ink }), cell(p, { fill: { color: fill } }), cell(r, { fill: { color: fill } }), cell(nonent, { fill: { color: fill } }), cell(t5, { fill: { color: fill } })];
  const rows = [[hdr("Mô hình (số lượt)"), hdr("EM"), hdr("micro-F1"), hdr("P"), hdr("R"), hdr("% non-entail."), hdr("F1 Table 5-view")],
    row("Sonnet 4.5 – paper (5)", "58.2", "73.1", "64.5", "84.2", "8.3", "76.9", false, HEX.mist),
    row("Sonnet 5.5 – nhóm (" + sn.runs + ")", f1(sn.EM), f1(sn.F1), f1(sn.P), f1(sn.R), f1(sn.non_ent), f1(sn.t5_F1), true, "FFFFFF"),
    row("Haiku 4.5 – paper (5)", "50.6", "67.2", "57.1", "81.8", "10.8", "72.1", false, HEX.mist),
    row("Haiku 5.5 – nhóm (" + hk.runs + ")", f1(hk.EM), f1(hk.F1), f1(hk.P), f1(hk.R), f1(hk.non_ent), f1(hk.t5_F1), true, "FFFFFF")];
  s.addTable(rows, { x: 0.6, y: 1.4, w: 12.15, colW: [3.1, 1.2, 1.5, 1.2, 1.2, 1.95, 2.0], rowH: 0.6, border: { type: "solid", pt: 0.5, color: "E1E4E8" } });
  s.addText(bullets([
    "Sonnet 5.5 đạt EM 61.6 (+3.4 so với Sonnet 4.5) nhưng micro-F1 thấp hơn 1.3 do precision thấp hơn.",
    "Haiku 5.5 trả “non-entailment” 23 % số bài (paper: Haiku 4.5 10.8 %) → bị phạt ở Table 3; khi loại các bài đó (Table 5) F1 = 79.8 – cao hơn mọi mô hình trong paper (≤ 77.8), nhưng chỉ phủ 76.6 % bài.",
    "Lưu ý: Claude 5.5 ≠ mô hình trong paper; không điều khiển được temperature/seed qua CLI; Sonnet chỉ 3 lượt.",
  ], 14), { ...TX, x: 0.6, y: 4.6, w: 12.15, h: 2.2, valign: "top" });
}

// ------------------------------------------------------------------ 19. S5
{
  const e = S.ext;
  const wn = S.wn_only.proved;
  const s = content("S5 – Ngoại tại: LangPro + KB do Claude Haiku 5.5 sinh", "Baseline cục bộ 127 (paper 157) do stack parser/prover khác; so sánh theo mức tăng tương đối so với baseline. ~75s", "II. Thực nghiệm của nhóm");
  if (e) {
    const labels = ["WordNet-only", "LLM₁", "LLMₐ", "LLM₁ + WN", "LLMₐ + WN"];
    s.addChart(pres.charts.BAR, [
      { name: "Paper (Haiku 4.5)", labels, values: [157, 165, 176, 179, 190] },
      { name: "Nhóm (Haiku 5.5)", labels, values: [wn, e.proved.LLM1, e.proved.LLMa, e.proved.LLM1_WN, e.proved.LLMa_WN] },
    ], {
      x: 0.6, y: 1.35, w: 8.0, h: 5.4, barDir: "col", chartColors: [HEX.grey, HEX.teal], showTitle: true, title: "Số bài chứng minh được trên 1000 bài SNLI", titleFontSize: 14, titleFontFace: "Calibri", titleColor: HEX.ink,
      showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 11, dataLabelColor: HEX.ink, dataLabelFontFace: "Calibri", dataLabelFormatCode: "0",
      showLegend: true, legendPos: "b", legendFontSize: 12, legendFontFace: "Calibri", legendColor: HEX.mid, catAxisLabelColor: HEX.mid, catAxisLabelFontSize: 12, catAxisLabelFontFace: "Calibri",
      valAxisLabelColor: HEX.mid, valAxisLabelFontSize: 11, valAxisLabelFontFace: "Calibri", valAxisMinVal: 0, valAxisMaxVal: 240, valGridLine: { color: "E1E4E8", size: 0.5 }, catGridLine: { style: "none" },
    });
    stat(s, 8.9, 1.45, 3.9, "+" + (e.proved.LLMa_WN - wn), "bài thêm so với WordNet-only (paper: +33)", HEX.teal);
    s.addText(bullets([
      "Baseline cục bộ " + wn + " vs 157 của paper (" + S.wn_only.parse_error + " lỗi parse, " + S.wn_only.prover_error + " lỗi prover): parser/prover cục bộ khác server tác giả",
      "Cùng xu hướng: LLM+WN > LLM > WordNet; agentic > one-shot",
      "KB lọc còn khá ít: chỉ " + 316 + "/1000 bài có KB khác rỗng sau lọc",
    ], 14), { ...TX, x: 8.9, y: 3.1, w: 3.9, h: 3.6, valign: "top" });
  } else {
    s.addText("(kết quả đang chạy)", { ...TX, x: 0.6, y: 3, w: 8, h: 1, fontSize: 24 });
  }
}

// ================================================================== Part III - improvements (2 chosen)
const impLookup = (model, prefix) => S.imp_claude.find((r) => r.model === model && r.system.startsWith(prefix));
const sg = (v) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1);
const SEC3 = "III. Cải tiến";
const chartBase = { titleFontFace: "Calibri", titleFontSize: 13, titleColor: HEX.ink, dataLabelFontFace: "Calibri", dataLabelColor: HEX.ink, dataLabelFontSize: 11, catAxisLabelColor: HEX.mid, catAxisLabelFontSize: 11, catAxisLabelFontFace: "Calibri", valAxisLabelColor: HEX.mid, valAxisLabelFontSize: 10, valAxisLabelFontFace: "Calibri", valGridLine: { color: "E1E4E8", size: 0.5 }, catGridLine: { style: "none" } };
const hdrC = (t, fs) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: HEX.ink }, fontFace: "Calibri", fontSize: fs || 13, align: "center", valign: "middle" } });
const cellC = (t, o) => ({ text: String(t), options: Object.assign({ fontFace: "Calibri", fontSize: 13, color: HEX.ink, align: "center", valign: "middle" }, o || {}) });

// ------------------------------------------------------------------ 18. From errors to the two chosen improvements
{
  const err = S.err.fp_types, total = Object.values(err).reduce((a, b) => a + b, 0);
  const lab = { "other_semantic_or_extra": "Thừa / sai ngữ nghĩa khác", "phrasal/multiword_over-specific": "Cụm quá cụ thể", "unneeded_when_LEX_empty": "Thừa khi LEX vàng rỗng", "modifier_dropping(a=…b)": "Bỏ tính từ (trivial)", "valid_in_other_reference": "Đúng ở tham chiếu khác", "direction_swapped": "Sai hướng" };
  const keys = Object.keys(lab);
  const s = content("Từ lỗi đến cải tiến: chọn 2 hướng hiệu quả nhất", "Trái: phân tích lỗi trên 14480 câu trả lời đã lưu (chấm lại bằng scorer của nhóm). Phải: bốn hướng đã thử, mỗi hướng dựa trên một paper; giữ 2 hướng cho kết quả tốt nhất. Bỏ phiếu cho lợi ít (<=+1.1 ở hai mô hình Claude). ~90s", SEC3);
  s.addChart(pres.charts.BAR, [{ name: "% quan hệ sai", labels: keys.map((k) => lab[k]), values: keys.map((k) => Math.round((1000 * (err[k] || 0)) / total) / 10) }], {
    ...chartBase, x: 0.6, y: 1.3, w: 5.4, h: 3.6, barDir: "bar", chartColors: [HEX.brick], showTitle: true, title: "Quan hệ dương tính giả của 8 LLM (%)", showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0", showLegend: false, catAxisOrientation: "maxMin", valAxisMaxVal: 45, valAxisMinVal: 0 });
  s.addText("15.7 % quan hệ sai là “bỏ tính từ” dù prompt đã cấm; 20.6 % sinh thừa khi LEX vàng rỗng → có thể kiểm tra bằng luật hoặc ép mô hình nghĩ kỹ hơn.", { ...TX, x: 0.6, y: 5.0, w: 5.4, h: 0.9, fontSize: 13, color: HEX.mid, valign: "top" });
  const h = (m, p) => impLookup(m, p), v8 = S.imp_auth8.filter((r) => r.system.startsWith("S1 +")).map((r) => r.dF1);
  const rows = [[hdrC("Hướng đã thử"), hdrC("Cơ sở"), hdrC("Haiku 5.5"), hdrC("Sonnet 5.5"), hdrC("8 LLM paper")],
    ["① Validator (bỏ quan hệ vi phạm)", "CRITIC", sg(h("haiku", "S1").dF1), sg(h("sonnet", "S1").dF1), "+" + Math.min(...v8).toFixed(1) + " … +" + Math.max(...v8).toFixed(1)],
    ["① Refine theo phản hồi validator", "CRITIC, Self-Refine", sg(h("haiku", "S4 ").dF1), sg(h("sonnet", "S4 ").dF1), "–"],
    ["② Prompt align-first", "Noble et al.", sg(h("haiku", "S5 ").dF1), sg(h("sonnet", "S5 ").dF1), "–"],
    ["Bỏ phiếu đa lượt", "Self-Consistency", sg(S.imp_offline_claude.find((r) => r.model === "haiku" && r.system.startsWith("S2")).dF1), sg(S.imp_offline_claude.find((r) => r.model === "sonnet" && r.system.startsWith("S2")).dF1), "≤ +0.7 (mini +3.4)"]];
  const fills = ["", HEX.mist, HEX.mist, HEX.mist, "FFFFFF"];
  s.addTable([rows[0]].concat(rows.slice(1).map((r, i) => r.map((c, j) => cellC(c, { align: j < 2 ? "left" : "center", fill: { color: i < 3 ? "E3EEF7" : "FFFFFF" }, bold: i < 3 && j === 0, color: i === 3 ? C.text2 : HEX.ink })))),
    { x: 6.2, y: 1.3, w: 6.55, colW: [2.35, 1.35, 0.9, 0.95, 1.0], rowH: [0.5, 0.62, 0.62, 0.62, 0.62], border: { type: "solid", pt: 0.5, color: "E1E4E8" }, fontSize: 12 });
  card(s, 6.2, 4.4, 6.55, 1.5, "chosen", HEX.ink);
  s.addText([{ text: "Giữ 2 cải tiến: ", options: { bold: true, color: HEX.amber } }, { text: "① validator + refine (hiệu quả ở mô hình hay vi phạm luật) và ② align-first (hiệu quả ở mô hình nhỏ). ΔF1 = micro-F1 sau − trước, trên 362 bài.", options: { color: "FFFFFF", breakLine: true } }, { text: "Bỏ phiếu chỉ đáng kể ở mô hình yếu nên không giữ.", options: { color: "C9CED6" } }], { ...TX, x: 6.45, y: 4.48, w: 6.1, h: 1.35, fontSize: 13, valign: "middle" });
}

// ------------------------------------------------------------------ 19. Improvement 1 - validator mechanism
{
  const gold = {}, fp = {};
  S.imp_calib.forEach((r) => { if (r.source === "authors' 8 LLMs") fp[r.rule] = r.fp_share_of_flagged_pct; if (r.source.startsWith("claude-haiku")) gold[r.rule] = r.gold_flag_pct; });
  const s = content("Cải tiến 1: bộ kiểm tra luật (validator) – cách hoạt động", "Mỗi luật là một quy tắc của chính prompt. Hiệu chuẩn: luật nào hiếm khi gắn cờ nhầm quan hệ vàng thì được ép. 5/7 luật được ép; R_lemma và R_ground bỏ vì gắn cờ 7-9% quan hệ vàng. Dựa trên CRITIC: phản hồi từ công cụ ngoài. ~90s", SEC3);
  const R = [["R_det", "Mạo từ", "entails(a dog, animal)", true], ["R_aux", "Trợ động từ / “to”", "entails(is red, colored)", true], ["R_pp", "Giới ngữ trong cụm", "entails(dog with spots, animal)", true], ["R_trivial", "Chỉ bỏ từ bổ nghĩa", "entails(old woman, woman)", true], ["R_self", "Hai đối số trùng", "entails(run, run)", true], ["R_lemma", "Chưa lemma hoá", "entails(starts up, run)", false], ["R_ground", "Đối số không có trong câu", "entails(canine, animal)", false]];
  const rows = [[hdrC("Luật"), hdrC("Kiểm tra"), hdrC("Ví dụ vi phạm"), hdrC("Quan hệ vàng bị gắn cờ"), hdrC("Quan hệ bị gắn cờ mà là sai"), hdrC("Ép?")]];
  R.forEach((r, i) => rows.push([cellC(r[0], { bold: true, align: "left" }), cellC(r[1], { align: "left" }), cellC(r[2], { align: "left", fontFace: "Courier New", fontSize: 11 }), cellC(gold[r[0]].toFixed(1) + " %"), cellC(fp[r[0]].toFixed(0) + " %"), cellC(r[3] ? "Có" : "Không", { bold: true, color: r[3] ? HEX.teal : HEX.brick })].map((c) => ({ text: c.text, options: Object.assign({}, c.options, { fill: { color: r[3] ? "FFFFFF" : "FBEBE0" } }) }))));
  s.addTable(rows, { x: 0.6, y: 1.3, w: 12.15, colW: [1.3, 2.4, 3.3, 2.0, 2.15, 1.0], rowH: [0.62, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45], border: { type: "solid", pt: 0.5, color: "E1E4E8" }, margin: [0.03, 0.08, 0.03, 0.08] });
  const boxes = [["Đầu ra của LLM", HEX.mist, HEX.ink], ["Validator: kiểm tra 5 luật", HEX.teal, "FFFFFF"], ["Bỏ quan hệ vi phạm (hoặc gửi phản hồi: slide sau)", HEX.mist, HEX.ink]];
  boxes.forEach((b, i) => { const x = 0.6 + i * 4.2; card(s, x, 5.45, 3.7, 0.85, "flow " + i, b[1]); s.addText(b[0], { ...TX, x: x + 0.1, y: 5.45, w: 3.5, h: 0.85, fontSize: 13, bold: true, align: "center", valign: "middle", color: b[2] }); if (i < 2) arrow(s, x + 3.7, 5.87, x + 4.2, 5.87); });
  s.addText("Quy tắc chọn luật (đặt trước khi đo F1): chỉ ép luật gắn cờ ≤ 3.5 % quan hệ vàng. Cột “bị gắn cờ mà là sai”: tính trên đầu ra thô của 8 LLM trong paper (tỉ lệ sai nền: 41 %).", { ...TX, x: 0.6, y: 6.4, w: 12.15, h: 0.5, fontSize: 12, italic: true, color: C.text2 });
}

// ------------------------------------------------------------------ 20. Improvement 1 - results
{
  const short = { "anthropic/claude-sonnet-4.5": "Sonnet 4.5", "google/gemini-3.1-flash-lite": "Gem 3.1 FL", "google/gemini-3.5-flash": "Gem 3.5 Fl", "openai/gpt-5.4": "GPT-5.4", "anthropic/claude-haiku-4.5": "Haiku 4.5", "openai/gpt-5.4-mini": "GPT-5.4 mini", "openai/gpt-oss-20b": "GPT-OSS 20B", "google/gemma-3-4b-it": "Gemma 3 4B" };
  const a8 = S.imp_auth8.filter((r) => r.system.startsWith("S1 +")).map((r) => ({ l: short[r.model] + " *", v: r.dF1, e: r.dEM }));
  const mine = [{ l: "Sonnet 5.5", v: impLookup("sonnet", "S1").dF1, e: impLookup("sonnet", "S1").dEM }, { l: "Haiku 5.5", v: impLookup("haiku", "S1").dF1, e: impLookup("haiku", "S1").dEM }];
  const all = a8.concat(mine).sort((x, y) => y.v - x.v);
  const s = content("Cải tiến 1 – kết quả: validator tăng F1 ở 9/10 mô hình", "* = output đã lưu của tác giả, chỉ chấm lại (không chạy lại mô hình). Sonnet 5.5 tăng 3.6 (CI 2.0-5.4); Haiku 5.5 ít vi phạm (4.3% đầu ra) nên không đổi. Kiểm tra chia đôi: chọn luật trên nửa A, đo nửa B và ngược lại: +3.4 trung bình, 19/20 dương. ~90s", SEC3);
  s.addChart(pres.charts.BAR, [{ name: "ΔF1", labels: all.map((x) => x.l), values: all.map((x) => Math.round(x.v * 10) / 10) }], {
    ...chartBase, x: 0.6, y: 1.3, w: 7.6, h: 5.2, barDir: "bar", chartColors: [HEX.teal], showTitle: true, title: "ΔF1 (điểm) khi lọc bằng validator, nhãn * = chỉ chấm lại output đã lưu", showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "+0.0;−0.0", showLegend: false, catAxisOrientation: "maxMin", catAxisLabelPos: "low", valAxisMinVal: -2, valAxisMaxVal: 10 });
  stat(s, 8.5, 1.4, 4.3, "+3.3 … +8.0", "ΔF1 trên 8 LLM của paper (CI 95 % đều loại trừ 0); ΔEM +5 … +17", HEX.teal);
  stat(s, 8.5, 3.0, 4.3, "19 / 20", "phép đo dương khi chọn luật trên nửa dữ liệu, đo trên nửa còn lại (ΔF1 TB +3.4)", HEX.mid);
  s.addText(bullets(["Sonnet 5.5: " + sg(impLookup("sonnet", "S1").dF1) + " F1 [2.0; 5.4]", "Haiku 5.5: " + sg(impLookup("haiku", "S1").dF1) + " (ít vi phạm: 4.3 % đầu ra)", "Đổi lại recall giảm 1.7–2.5 điểm"], 13), { ...TX, x: 8.5, y: 4.65, w: 4.3, h: 1.9, valign: "top" });
}

// ------------------------------------------------------------------ 21. Improvement 1b - refine
{
  const hk = (p) => impLookup("haiku", p), sn = (p) => impLookup("sonnet", p);
  const s = content("Cải tiến 1 (tiếp): cho mô hình sửa theo phản hồi của validator", "CRITIC: phản hồi từ công cụ ngoài, không phải mô hình tự nhận xét. Self-Refine: vòng sinh-phản hồi-sửa. Sonnet: refine tốt hơn chỉ bỏ vì giữ lại recall (82.6 vs 80.8). Chỉ ~240 lời gọi (4.3% đầu ra Haiku, 15.1% Sonnet). ~90s", SEC3);
  const steps = [["Đầu ra LLM", HEX.mist, HEX.ink], ["Validator tìm quan hệ vi phạm", HEX.teal, "FFFFFF"], ["Phản hồi: quan hệ nào vi phạm luật nào", HEX.mist, HEX.ink], ["LLM sửa 1 vòng", HEX.mist, HEX.ink]];
  steps.forEach((b, i) => { const x = 0.6 + i * 1.55; card(s, x, 1.35, 1.4, 1.3, "refine step " + i, b[1]); s.addText(b[0], { ...TX, x: x + 0.05, y: 1.35, w: 1.3, h: 1.3, fontSize: 12, bold: true, align: "center", valign: "middle", color: b[2] }); if (i < 3) arrow(s, x + 1.4, 2.0, x + 1.55, 2.0); });
  card(s, 0.6, 2.95, 6.1, 2.2, "feedback example", HEX.ink);
  s.addText([{ text: "Phản hồi gửi cho mô hình (ví dụ)", options: { bold: true, color: HEX.amber, breakLine: true, fontFace: "Calibri", fontSize: 13 } },
    { text: "- entails(a dog, animal): contains a determiner (a/an/the/...)", options: { color: "FFFFFF", breakLine: true, fontFace: "Courier New", fontSize: 11 } },
    { text: "- entails(old woman, woman): only drops a modifier (the second phrase is contained in the first)", options: { color: "FFFFFF", breakLine: true, fontFace: "Courier New", fontSize: 11 } },
    { text: "Revise: remove or correct only the relations listed above, keep all other relations.", options: { color: "C9CED6", fontFace: "Courier New", fontSize: 11 } }], { x: 0.8, y: 3.05, w: 5.7, h: 2.0, margin: 0, isTextBox: true, valign: "top" });
  s.addText(bullets(["Phản hồi do công cụ tạo, không phải mô hình tự nhận xét (CRITIC)", "Chỉ sửa đầu ra có vi phạm: 4.3 % (Haiku) và 15.1 % (Sonnet)", "Tổng ~240 lời gọi, chỉ ≈ 1.8 USD"], 13), { ...TX, x: 0.6, y: 5.3, w: 6.1, h: 1.5, valign: "top" });
  s.addChart(pres.charts.BAR, [
    { name: "Haiku 5.5", labels: ["Baseline", "Chỉ bỏ quan hệ", "Refine"], values: [hk("S0").F1, hk("S1").F1, hk("S4 ").F1].map((v) => Math.round(v * 10) / 10) },
    { name: "Sonnet 5.5", labels: ["Baseline", "Chỉ bỏ quan hệ", "Refine"], values: [sn("S0").F1, sn("S1").F1, sn("S4 ").F1].map((v) => Math.round(v * 10) / 10) }], {
    ...chartBase, x: 6.95, y: 1.3, w: 5.85, h: 3.9, barDir: "col", chartColors: [HEX.teal, HEX.mid], showTitle: true, title: "micro-F1 (%), trục bắt đầu từ 50", showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0", showLegend: true, legendPos: "b", legendFontSize: 11, legendFontFace: "Calibri", legendColor: HEX.mid, valAxisMinVal: 50, valAxisMaxVal: 80 });
  card(s, 6.95, 5.35, 5.85, 1.45, "refine result", HEX.mist);
  s.addText([{ text: "Sonnet 5.5: " + sg(sn("S4 ").dF1) + " F1 [" + sn("S4 ").dF1_CI.replace(/[\[\]]/g, "").replace(", ", "; ") + "]", options: { bold: true, color: HEX.teal, breakLine: true } }, { text: "hơn chỉ bỏ quan hệ (" + sg(sn("S1").dF1) + "), vì giữ được recall (82.6 vs 80.8). Haiku 5.5: không đổi vì hầu như không vi phạm." }], { ...TX, x: 7.15, y: 5.4, w: 5.5, h: 1.35, fontSize: 13, valign: "middle" });
}

// ------------------------------------------------------------------ 22. Improvement 2 - align-first mechanism
{
  const s = content("Cải tiến 2: prompt “căn chỉnh trước” (align-first)", "Noble et al.: bắt mô hình viết biểu diễn trung gian trước khi trả lời giúp ích ngay cả khi không dùng biểu diễn đó. Ở đây biểu diễn trung gian là căn chỉnh cụm từ P->H. Parser bỏ qua dòng alignment nên cách chấm không đổi. Chi phí mỗi lời gọi tăng ~20% (Haiku) và ~50% (Sonnet). ~90s", SEC3);
  const box = (x, y, w, h, title, body, fill, tcol) => { card(s, x, y, w, h, title, fill); s.addText(title, { ...TX, x: x + 0.2, y: y + 0.12, w: w - 0.4, h: 0.35, fontSize: 13, bold: true, color: tcol === "FFFFFF" ? HEX.amber : HEX.teal }); s.addText(body, { x: x + 0.2, y: y + 0.55, w: w - 0.4, h: h - 0.65, fontFace: "Courier New", fontSize: 12, color: tcol, margin: 0, isTextBox: true, valign: "top" }); };
  box(0.6, 1.35, 6.0, 1.55, "Trước (prompt của paper)", "answer: entailment\nrelations: { entails(wood, wooded area) }", HEX.mist, HEX.ink);
  arrow(s, 3.6, 2.95, 3.6, 3.3);
  box(0.6, 3.35, 6.0, 1.9, "Sau (align-first), kết quả thật của Haiku 5.5", "alignment: woods -> wooded area\nanswer: entailment\nrelations: { entails(wood, wooded area) }", HEX.ink, "FFFFFF");
  card(s, 0.6, 5.4, 6.0, 1.4, "instruction", HEX.mist);
  s.addText([{ text: "Chỉ thêm một câu vào cuối prompt: ", options: { bold: true, color: HEX.teal } }, { text: "“First, on one line starting with ‘alignment:’, list the premise phrases that correspond to differently worded hypothesis phrases as ‘premise phrase -> hypothesis phrase’ …”", options: { italic: true } }], { ...TX, x: 0.8, y: 5.45, w: 5.6, h: 1.3, fontSize: 12, valign: "middle" });
  s.addText("Vì sao có thể hiệu quả?", { ...TX, x: 7.0, y: 1.35, w: 5.8, h: 0.4, fontFace: "Cambria", fontSize: 18, bold: true });
  s.addText(bullets([
    "Lỗi hàng đầu là chọn sai cụm (cụm quá cụ thể, quan hệ thừa); căn chỉnh buộc mô hình nhìn P và H từng cụm một trước khi viết quan hệ",
    "Noble et al. (2025): yêu cầu biểu diễn trung gian giúp ích ngay cả khi không dùng nó",
    "Không cần công cụ ngoài, không đổi cách chấm (parser bỏ qua dòng alignment)",
    "Chi phí: thêm ~1 dòng đầu ra; ≈ +20 % tiền mỗi lời gọi ở Haiku, ≈ +50 % ở Sonnet",
  ], 14), { ...TX, x: 7.0, y: 1.85, w: 5.8, h: 3.7, valign: "top" });
  card(s, 7.0, 5.4, 5.8, 1.4, "design note", HEX.ink);
  s.addText([{ text: "Thiết kế thí nghiệm: ", options: { bold: true, color: HEX.amber } }, { text: "cùng 362 bài, cùng cách chấm; Haiku 5 lượt, Sonnet 2 lượt; so với baseline cùng mô hình.", options: { color: "FFFFFF" } }], { ...TX, x: 7.2, y: 5.45, w: 5.4, h: 1.3, fontSize: 13, valign: "middle" });
}

// ------------------------------------------------------------------ 23. Improvement 2 - results + reliability
{
  const hk = (p) => impLookup("haiku", p), sn = (p) => impLookup("sonnet", p);
  const s = content("Cải tiến 2 – kết quả, độ tin cậy và hạn chế", "Haiku: +2.9 F1, CI 0.9-4.6. Sonnet: không đáng kể. Hiệu quả phụ thuộc mô hình. Ngoại tại: prompt biết nhãn +6/+5 bài nhưng McNemar p=0.07/0.18 (chưa đáng kể). Hạn chế: chỉ hai mô hình Claude; luật chọn trên dữ liệu đánh giá (đã kiểm tra chia đôi). ~90s", SEC3);
  s.addChart(pres.charts.BAR, [
    { name: "Baseline", labels: ["Haiku 5.5", "Sonnet 5.5"], values: [hk("S0").F1, sn("S0").F1].map((v) => Math.round(v * 10) / 10) },
    { name: "Align-first", labels: ["Haiku 5.5", "Sonnet 5.5"], values: [hk("S5 ").F1, sn("S5 ").F1].map((v) => Math.round(v * 10) / 10) }], {
    ...chartBase, x: 0.6, y: 1.3, w: 5.6, h: 4.0, barDir: "col", chartColors: [HEX.grey, HEX.teal], showTitle: true, title: "micro-F1 (%), trục bắt đầu từ 50", showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0", showLegend: true, legendPos: "b", legendFontSize: 11, legendFontFace: "Calibri", legendColor: HEX.mid, valAxisMinVal: 50, valAxisMaxVal: 80 });
  stat(s, 0.6, 5.35, 2.7, sg(hk("S5 ").dF1), "F1 Haiku 5.5 [0.9; 4.6], 5 lượt", HEX.teal);
  stat(s, 3.5, 5.35, 2.7, sg(sn("S5 ").dF1), "F1 Sonnet 5.5 [−3.2; 2.2], không đáng kể", HEX.brick);
  s.addText("Độ tin cậy và giới hạn", { ...TX, x: 6.6, y: 1.35, w: 6.2, h: 0.4, fontFace: "Cambria", fontSize: 18, bold: true });
  s.addText(bullets([
    "Khoảng tin cậy 95 % bằng bootstrap 1000 lần theo bài, cùng lần lấy mẫu cho mọi hệ thống",
    "Hiệu quả phụ thuộc mô hình: mô hình nhỏ được lợi, mô hình mạnh không",
    "Kết hợp với validator không cộng dồn (Haiku: " + hk("S5b").F1.toFixed(1) + " so với " + hk("S5 ").F1.toFixed(1) + ")",
    "Ngoại tại (LangPro): prompt biết nhãn entailment +6 / +5 bài (McNemar p = 0.07 / 0.18): chưa đáng kể",
    "Hạn chế: chỉ hai mô hình Claude 5.5; Sonnet 2 lượt; luật validator chọn trên dữ liệu đánh giá (đã kiểm tra chia đôi); chưa sửa được lỗi “sai ngữ nghĩa” (35.5 %)",
  ], 15), { ...TX, x: 6.6, y: 1.85, w: 6.2, h: 4.9, valign: "top" });
}

// ================================================================== Part IV
// ------------------------------------------------------------------ 24. Related work + link to group research (merged)
{
  const s = content("Mở rộng tài liệu và liên hệ với nghiên cứu của nhóm", "Phân tích mở rộng: tài liệu liên quan nhất được bài báo tham chiếu + cơ sở cải tiến. Bài tham chiếu tới bài này: chưa tìm thấy (09/2026). Phần liên hệ nhóm cần chỉnh theo hướng thực tế. ~75s", "IV. Mở rộng và liên hệ");
  const rows = [
    ["Hướng", "Công trình", "Quan hệ với bài báo"],
    ["Giải thích NLI", "e-SNLI (Camburu et al., 2018)", "Giải thích văn bản tự do, khó so sánh tự động → LEX có cấu trúc"],
    ["Prover logic tự nhiên", "LangPro (Abzianidze, 2017)", "Bộ chứng minh dùng trong đánh giá ngoại tại"],
    ["Bổ sung KB cho prover", "Yoshikawa et al. 2019; Chen et al. 2021", "Mô hình nhúng / ngôn ngữ sinh tri thức từ vựng cho prover"],
    ["LLM sinh tiên đề", "Noble et al. 2025; Aly et al. 2023", "Gần nhất: LLM cấp tri thức cho prover; bài này dùng quan hệ LEX"],
    ["Cơ sở cải tiến của nhóm", "CRITIC; Self-Refine; Noble et al.", "Validator + refine (CRITIC, Self-Refine); align-first (Noble)"],
  ];
  s.addTable(rows.map((r, i) => r.map((c) => ({ text: c, options: { bold: i === 0, color: i === 0 ? "FFFFFF" : HEX.ink, fill: { color: i === 0 ? HEX.ink : (i % 2 ? "FFFFFF" : HEX.mist) }, fontFace: "Calibri", fontSize: 13, valign: "middle" } }))),
    { x: 0.6, y: 1.3, w: 12.15, colW: [2.5, 3.65, 6.0], rowH: [0.45, 0.58, 0.5, 0.58, 0.58, 0.58], border: { type: "solid", pt: 0.5, color: "E1E4E8" }, margin: [0.04, 0.1, 0.04, 0.1] });
  card(s, 0.6, 4.75, 12.15, 1.65, "link to group", HEX.mist);
  s.addText([{ text: "Liên hệ với nghiên cứu của nhóm", options: { bold: true, color: HEX.teal, fontFace: "Cambria", fontSize: 16, breakLine: true } },
    { text: "Khai phá tri thức từ LLM · giải thích được (đạo đức TTNT) · thiết kế thí nghiệm và độ đo (best-match, bootstrap) · chất lượng dữ liệu (chuẩn hoá lemma/định dạng quyết định điểm số).", options: { breakLine: true } },
    { text: "Hướng tiếp theo: mở rộng sang contradiction/neutral; chạy thêm mô hình qua API chuẩn; bộ chấm tính hợp lý cho lỗi “sai ngữ nghĩa”.", options: { color: HEX.mid } }], { ...TX, x: 0.85, y: 4.8, w: 11.65, h: 1.55, fontSize: 13, valign: "middle" });
  s.addText("Bài báo tham chiếu tới bài này: chưa tìm thấy (công bố 09/2026). Chưa tra được số trích dẫn Scholar/DBLP từ môi trường làm việc.", { ...TX, x: 0.6, y: 6.5, w: 12.15, h: 0.4, fontSize: 12, italic: true, color: C.text2 });
}

// ------------------------------------------------------------------ 24. Conclusion
{
  const s = pres.addSlide({ masterName: "DARK" });
  s.addText("Kết luận và hạn chế", { ...TX, x: 0.8, y: 0.5, w: 11.7, h: 0.8, fontFace: "Cambria", fontSize: 34, bold: true, color: "FFFFFF" });
  s.addText(bullets([
    "Bài báo: LEX-NLI – tác vụ giải thích có cấu trúc; LLM tốt nhất vẫn kém người 11.8 điểm F1; KB do LLM sinh giúp LangPro nhưng nhiều quan hệ không hợp lý.",
    "Tái hiện: scorer/parse tự viết khớp Table 2, 3, 5 (6/8 mô hình khớp từng chữ số, 2/8 lệch ≤ 0.2); Claude 5.5 cùng mặt bằng; xu hướng ngoại tại tái hiện được.",
    "Cải tiến: (1) validator + refine theo phản hồi: +3.3…+8.0 F1 trên 8 LLM (output đã lưu), Sonnet 5.5 +4.5; (2) align-first: Haiku 5.5 +2.9 (Sonnet không đổi). Ngoại tại +5/+6 bài, chưa đáng kể.",
    "Hạn chế của tái hiện: baseline WordNet và LangPro cục bộ lệch paper (127 vs 157); Sonnet chỉ 3 lượt; mô hình khác thế hệ; một mô hình cho ngoại tại.",
    "Hạn chế của paper: chỉ nhãn entailment; 362 bài; tham chiếu chưa phủ hết; LEX bỏ qua cú pháp, lượng từ, đồng tham chiếu.",
  ].map((b) => b), 17).map((b) => ({ text: b.text, options: { ...b.options, color: "FFFFFF", paraSpaceAfter: 10 } })), { ...TX, x: 0.8, y: 1.6, w: 11.8, h: 4.6, valign: "top" });
  s.addText("Xin cảm ơn – Hỏi đáp", { ...TX, x: 0.8, y: 6.3, w: 8, h: 0.5, fontFace: "Cambria", fontSize: 22, color: HEX.amber, italic: true });
  s.addNotes("Tổng kết. ~45s + hỏi đáp.");
  n++;
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("slides:", n, OUT);
})();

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
  colors: { dk1: "1B2A41", lt1: "FFFFFF", dk2: "324A5F", lt2: "EEF3F7", accent1: "0F8B8D", accent2: "F2A541",
            accent3: "C8553D", accent4: "6C8EAD", accent5: "7A9E7E", accent6: "8A5A83", hlink: "0F8B8D", folHlink: "6C8EAD" },
};
const HEX = { ink: "1B2A41", teal: "0F8B8D", amber: "F2A541", brick: "C8553D", slate: "6C8EAD", sage: "7A9E7E", mist: "EEF3F7", mid: "324A5F", grey: "8A9BB0" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Explaining Textual Entailment with Lexical Entailments - Báo cáo giữa kỳ KPDL";
pres.author = "Nhóm sinh viên";
const C = pres.SchemeColor;

pres.defineSlideMaster({
  title: "DARK", background: { color: HEX.ink },
  objects: [],
  slideNumber: { x: 12.3, y: 7.0, w: 0.5, h: 0.3, fontFace: "Calibri", fontSize: 11, color: "CADCFC" },
});
pres.defineSlideMaster({
  title: "CONTENT", background: { color: "FFFFFF" },
  objects: [
    { text: { text: "Cơ sở khai phá dữ liệu · Báo cáo tiểu luận giữa kỳ", options: { x: 0.6, y: 7.0, w: 8, h: 0.3, fontFace: "Calibri", fontSize: 11, color: C.text2 } } },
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
  s.addText("TRƯỜNG ĐẠI HỌC CÔNG NGHỆ · ĐẠI HỌC QUỐC GIA HÀ NỘI", { ...TX, x: 0.8, y: 0.6, w: 11.5, h: 0.4, fontSize: 14, color: "CADCFC", charSpacing: 2 });
  s.addText("Explaining Textual Entailment with Lexical Entailments", { ...TX, x: 0.8, y: 1.7, w: 11.8, h: 1.5, fontFace: "Cambria", fontSize: 44, bold: true, color: "FFFFFF", valign: "top" });
  s.addText("Dùng LLM cung cấp quan hệ từ vựng cho chứng minh hình thức", { ...TX, x: 0.8, y: 3.35, w: 11.8, h: 0.6, fontFace: "Cambria", fontSize: 26, color: HEX.amber, italic: true });
  s.addText("de Jong, Morača, Cesari, Abzianidze · arXiv:2609.32491 [cs.CL], 09/2026", { ...TX, x: 0.8, y: 4.25, w: 11.8, h: 0.4, fontSize: 16, color: "CADCFC" });
  s.addText([{ text: "Báo cáo tiểu luận giữa kỳ – Cơ sở khai phá dữ liệu", options: { bold: true, breakLine: true } },
             { text: "Học kỳ 1, năm học 2026–2027 · Nhóm: [Họ tên SV 1] – [Họ tên SV 2]" }],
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
  const s = content("Tác giả và công bố", "Ba tác giả đầu là sinh viên Utrecht (dự án trong môn Reasoning with Natural Language, TLMV25020), Lasha Abzianidze là tác giả LangPro. Số trích dẫn cần tra Google Scholar/DBLP (không truy cập được từ môi trường làm việc).", "I. Phân tích bài báo");
  const people = [
    ["Jorryt de Jong", "Utrecht University", "Tác giả 1 · tác giả repo kbprojection"],
    ["Stefan Morača", "Utrecht University", "Tác giả 2 · pipeline agentic"],
    ["Ettore Cesari", "Utrecht University", "Tác giả 3 · thư viện kbprojection (MIT)"],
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
  ], 14), { ...TX, x: 0.8, y: 4.3, w: 7.3, h: 2.3, valign: "top" });
  card(s, 8.55, 1.45, 4.2, 5.3, "paper meta card", HEX.ink);
  s.addText("Về bài báo", { ...TX, x: 8.8, y: 1.6, w: 3.7, h: 0.4, fontFace: "Cambria", fontSize: 19, bold: true, color: HEX.amber });
  s.addText(bullets([
    "arXiv:2609.32491v1, cs.CL, 26/09/2026",
    "Tài trợ NWO: “Towards Explainable Natural Language Reasoning for AI”",
    "Xuất phát từ đồ án môn Reasoning with Natural Language (Utrecht)",
    "Mã & dữ liệu: github.com/jorrytdejong/kbprojection (MIT)",
    "Bài rất mới (09/2026): chưa tra được số trích dẫn",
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
    valGridLine: { color: "DDE5EC", size: 0.5 }, catGridLine: { style: "none" },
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
    valGridLine: { color: "DDE5EC", size: 0.5 }, catGridLine: { style: "none" },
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

// ------------------------------------------------------------------ 10. Paper results intrinsic
{
  const short = { "anthropic/claude-sonnet-4.5": "Sonnet 4.5", "google/gemini-3.1-flash-lite": "Gem 3.1 FL", "google/gemini-3.5-flash": "Gem 3.5 Fl", "openai/gpt-5.4": "GPT-5.4", "anthropic/claude-haiku-4.5": "Haiku 4.5", "openai/gpt-5.4-mini": "GPT-5.4 mini", "openai/gpt-oss-20b": "GPT-OSS 20B", "google/gemma-3-4b-it": "Gemma 3 4B" };
  const labels = S.t3.map((r) => short[r.model]);
  const s = content("Paper – nội tại: LLM tốt nhất còn kém người 11.8 điểm F1", "Table 3 của paper. Recall cao hơn precision -> sinh thừa quan hệ. WordNet&Oracle là baseline mạnh. ~60s", "I. Phân tích bài báo");
  s.addChart(pres.charts.BAR, [{ name: "micro-F1 raw (%)", labels, values: S.t3.map((r) => r.paper_F1) }], {
    x: 0.6, y: 1.35, w: 7.4, h: 5.4, barDir: "bar", chartColors: [HEX.slate], showTitle: true, title: "micro-F1 (raw) – Table 3 của paper", titleFontSize: 14, titleFontFace: "Calibri", titleColor: HEX.ink,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 12, dataLabelColor: HEX.ink, dataLabelFontFace: "Calibri", dataLabelFormatCode: "0.0", showLegend: false, catAxisOrientation: "maxMin",
    catAxisLabelColor: HEX.mid, catAxisLabelFontSize: 12, catAxisLabelFontFace: "Calibri", valAxisLabelColor: HEX.mid, valAxisLabelFontSize: 11, valAxisLabelFontFace: "Calibri", valAxisMaxVal: 100, valAxisMinVal: 0,
    valGridLine: { color: "DDE5EC", size: 0.5 }, catGridLine: { style: "none" },
  });
  stat(s, 8.4, 1.45, 4.3, "73.1 vs 84.9", "micro-F1: LLM tốt nhất (Sonnet 4.5) vs người gán nhãn", HEX.brick);
  stat(s, 8.4, 3.05, 4.3, "58.2 vs 80.9", "Exact Match: Sonnet 4.5 vs người", HEX.brick);
  s.addText(bullets(["Recall (80–84 %) ≫ precision (57–65 %): sinh thừa", "Gemma 3 4B thấp hơn cả baseline WordNet & Rules", "WordNet & Oracle (F1 70.5) ngang LLM tốt"], 14), { ...TX, x: 8.4, y: 4.75, w: 4.4, h: 2.0, valign: "top" });
}

// ------------------------------------------------------------------ 11. Paper results extrinsic
{
  const s = content("Paper – ngoại tại: KB từ LLM giúp LangPro chứng minh thêm", "Table 4. LangPro+WordNet chứng minh 157/1000. Agentic cải thiện; GPT-OSS-20B tốt nhất (212). Nhiều quan hệ không hợp lý về ngữ nghĩa (13/14 bài thêm là kém). ~60s", "I. Phân tích bài báo");
  s.addChart(pres.charts.BAR, [
    { name: "LLM₁", labels: ["Gem 3.1 FL", "Haiku 4.5", "GPT-5.4 mini", "GPT-OSS 20B", "Gemma 3 4B"], values: [165, 165, 162, 158, 163] },
    { name: "LLMₐ (agentic)", labels: ["Gem 3.1 FL", "Haiku 4.5", "GPT-5.4 mini", "GPT-OSS 20B", "Gemma 3 4B"], values: [180, 176, 183, 194, 163] },
    { name: "LLM₁ + WordNet", labels: ["Gem 3.1 FL", "Haiku 4.5", "GPT-5.4 mini", "GPT-OSS 20B", "Gemma 3 4B"], values: [179, 179, 178, 174, 182] },
    { name: "LLMₐ + WordNet", labels: ["Gem 3.1 FL", "Haiku 4.5", "GPT-5.4 mini", "GPT-OSS 20B", "Gemma 3 4B"], values: [193, 190, 199, 212, 182] },
  ], {
    x: 0.6, y: 1.35, w: 8.0, h: 5.4, barDir: "col", chartColors: [HEX.grey, HEX.slate, HEX.teal, HEX.mid], showTitle: true, title: "Số bài chứng minh được trên 1000 bài SNLI (Table 4)", titleFontSize: 14, titleFontFace: "Calibri", titleColor: HEX.ink,
    showLegend: true, legendPos: "b", legendFontSize: 12, legendFontFace: "Calibri", legendColor: HEX.mid, catAxisLabelColor: HEX.mid, catAxisLabelFontSize: 12, catAxisLabelFontFace: "Calibri",
    valAxisLabelColor: HEX.mid, valAxisLabelFontSize: 11, valAxisLabelFontFace: "Calibri", valAxisMinVal: 0, valAxisMaxVal: 240, valGridLine: { color: "DDE5EC", size: 0.5 }, catGridLine: { style: "none" },
  });
  stat(s, 8.9, 1.45, 3.9, "157", "bài LangPro + WordNet chứng minh được (baseline)", HEX.mid);
  s.addText(bullets(["Tốt nhất: GPT-OSS-20B + agentic + WordNet = 212", "Agentic tăng độ phủ ở mọi mô hình, trừ Gemma", "Phần lớn bài thêm nhờ quan hệ không hợp lý về ngữ nghĩa, bù lỗi parser (Table 7–8)"], 14), { ...TX, x: 8.9, y: 3.0, w: 3.9, h: 3.7, valign: "top" });
}

// ================================================================== Part II
// ------------------------------------------------------------------ 12. Software & data
{
  const s = content("Phần mềm, công cụ và dữ liệu sử dụng", "Công cụ & dữ liệu; phần tự viết vs phần dùng lại. ~45s", "II. Thực nghiệm của nhóm");
  const rows = [
    ["Thành phần", "Mô tả / địa chỉ", "Ghi chú"],
    ["Mã tác giả", "github.com/jorrytdejong/kbprojection (MIT)", "Tham chiếu, dữ liệu, kết quả lưu sẵn"],
    ["Mã nhóm", "gói lexnli/ (Python 3.13): data, prompt, parse, scoring, lemma, baselines, llm, langpro, extrinsic", "Tự viết từ đầu theo paper"],
    ["Dữ liệu LEX-NLI", "362 bài SNLI/SICK, 1108 tập LEX (csv)", "Từ repo tác giả"],
    ["Dữ liệu ngoại tại", "1000 bài entailment SNLI-train (jsonl)", "Từ repo tác giả"],
    ["Prover", "LangPro (nhánh nl) + SWI-Prolog 9.0.4", "Cài cục bộ"],
    ["Parser", "EasyCCG + mô hình rebank, spaCy en_core_web_sm", "Cài cục bộ"],
    ["Tri thức", "WordNet 3.0 (NLTK), NLTK tagger/lemmatizer", ""],
    ["LLM", "Claude Haiku 5.5, Sonnet 5.5 (CLI claude -p)", "Thay cho các mô hình trong paper"],
  ];
  s.addTable(rows.map((r, i) => r.map((c, j) => ({ text: c, options: { bold: i === 0, color: i === 0 ? "FFFFFF" : HEX.ink, fill: { color: i === 0 ? HEX.ink : (i % 2 ? "FFFFFF" : HEX.mist) }, fontFace: "Calibri", fontSize: 13, valign: "middle" } }))),
    { x: 0.6, y: 1.4, w: 12.15, colW: [2.2, 6.45, 3.5], rowH: 0.56, border: { type: "solid", pt: 0.5, color: "DDE5EC" }, margin: [0.04, 0.1, 0.04, 0.1] });
}

// ------------------------------------------------------------------ 13. Steps
{
  const s = content("Sáu bước code lại paper", "Chi tiết trong tài liệu CAC_BUOC_CODE_LAI_PAPER.md. ~60s", "II. Thực nghiệm của nhóm");
  const st = [["Dựng môi trường", "LangPro, EasyCCG, WordNet; tái hiện Figure 1"], ["Dữ liệu & prompt", "Nạp 362 bài; prompt Appendix B (giống 100 %)"], ["Gọi LLM & parse", "Gọi độc lập từng bài; trích answer/relations"],
              ["Độ đo", "Best-match, EM, micro-F1, lemma, unordered, phạt non-entailment"], ["Baseline", "Empty, WordNet & Rules, WordNet & Oracle"], ["Ngoại tại", "KB → LangPro; one-shot và agentic (critic → refine)"]];
  st.forEach((c, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 0.6 + col * 4.1, y = 1.45 + row * 2.75;
    card(s, x, y, 3.9, 2.5, "step " + (i + 1));
    badge(s, x + 0.2, y + 0.2, 0.55, String(i + 1), i < 4 ? HEX.teal : HEX.brick);
    s.addText(c[0], { ...TX, x: x + 0.9, y: y + 0.2, w: 2.9, h: 0.55, fontFace: "Cambria", fontSize: 18, bold: true, valign: "middle" });
    s.addText(c[1], { ...TX, x: x + 0.2, y: y + 1.0, w: 3.5, h: 1.3, fontSize: 15, valign: "top" });
  });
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
    { x: 0.6, y: 1.4, w: 12.15, colW: [0.7, 4.65, 3.3, 3.5], rowH: [0.5, 0.85, 0.85, 0.85, 0.85, 0.95], border: { type: "solid", pt: 0.5, color: "DDE5EC" }, margin: [0.05, 0.1, 0.05, 0.1] });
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
    { x: 0.6, y: 1.85, w: 5.9, colW: [2.9, 1.5, 1.5], rowH: 0.55, border: { type: "solid", pt: 0.5, color: "DDE5EC" } });
  s.addText("Annotator vs rest (EM / micro-F1, %)", { ...TX, x: 6.9, y: 1.35, w: 6, h: 0.4, fontFace: "Cambria", fontSize: 18, bold: true });
  const names = { Ettore: "Annotator-1", Jorryt: "Annotator-2", Lasha: "Annotator-3", Stefan: "Annotator-4" };
  s.addTable([[hdr("Người gán"), hdr("n"), hdr("EM paper"), hdr("EM nhóm"), hdr("F1 paper"), hdr("F1 nhóm")]].concat(ia.map((r, i) => {
    const f = { fill: { color: i % 2 ? "FFFFFF" : HEX.mist } };
    return [cell(names[r.annotator], Object.assign({ align: "left" }, f)), cell(r.n, f), cell(f1(r.paper_EM), f), cell(f1(r.EM), Object.assign({ bold: true, color: HEX.teal }, f)), cell(f1(r.paper_microF1), f), cell(f1(r.microF1), Object.assign({ bold: true, color: HEX.teal }, f))];
  })), { x: 6.9, y: 1.85, w: 5.85, colW: [1.55, 0.6, 0.9, 0.9, 0.95, 0.95], rowH: 0.55, border: { type: "solid", pt: 0.5, color: "DDE5EC" } });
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
    valAxisLabelColor: HEX.mid, valAxisLabelFontSize: 11, valAxisLabelFontFace: "Calibri", valAxisMinVal: 0, valAxisMaxVal: 90, valGridLine: { color: "DDE5EC", size: 0.5 }, catGridLine: { style: "none" },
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
  s.addTable(rows, { x: 0.6, y: 1.5, w: 12.15, colW: [2.6, 1.3, 1.3, 1.3, 1.3, 2.2, 2.15], rowH: 0.7, border: { type: "solid", pt: 0.5, color: "DDE5EC" } });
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
  s.addTable(rows, { x: 0.6, y: 1.4, w: 12.15, colW: [3.1, 1.2, 1.5, 1.2, 1.2, 1.95, 2.0], rowH: 0.6, border: { type: "solid", pt: 0.5, color: "DDE5EC" } });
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
      valAxisLabelColor: HEX.mid, valAxisLabelFontSize: 11, valAxisLabelFontFace: "Calibri", valAxisMinVal: 0, valAxisMaxVal: 240, valGridLine: { color: "DDE5EC", size: 0.5 }, catGridLine: { style: "none" },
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

// ------------------------------------------------------------------ 20. Error analysis
{
  const err = S.err.fp_types;
  const total = Object.values(err).reduce((a, b) => a + b, 0);
  const lab = { "other_semantic_or_extra": "Quan hệ thừa / sai ngữ nghĩa khác", "phrasal/multiword_over-specific": "Cụm quá cụ thể (phrasal)", "unneeded_when_LEX_empty": "Thừa khi LEX vàng rỗng", "modifier_dropping(a=…b)": "Bỏ tính từ (trivial)", "valid_in_other_reference": "Đúng ở tham chiếu khác", "direction_swapped": "Sai hướng" };
  const keys = Object.keys(lab);
  const s = content("Phân tích lỗi: 8 LLM thường sinh thừa quan hệ", "Phân tích trên 14480 câu trả lời đã lưu bằng scorer của nhóm. 15.7% FP vẫn là bỏ tính từ dù prompt cấm. 20.6% FP xảy ra khi LEX vàng rỗng. ~60s", "II. Thực nghiệm của nhóm");
  s.addChart(pres.charts.BAR, [{ name: "% quan hệ sai", labels: keys.map((k) => lab[k]), values: keys.map((k) => Math.round((1000 * (err[k] || 0)) / total) / 10) }], {
    x: 0.6, y: 1.35, w: 7.6, h: 5.4, barDir: "bar", chartColors: [HEX.brick], showTitle: true, title: "Phân loại quan hệ dương tính giả (% của " + total + ")", titleFontSize: 14, titleFontFace: "Calibri", titleColor: HEX.ink,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 12, dataLabelColor: HEX.ink, dataLabelFontFace: "Calibri", dataLabelFormatCode: "0.0", showLegend: false, catAxisOrientation: "maxMin",
    catAxisLabelColor: HEX.mid, catAxisLabelFontSize: 12, catAxisLabelFontFace: "Calibri", valAxisLabelColor: HEX.mid, valAxisLabelFontSize: 11, valAxisLabelFontFace: "Calibri", valAxisMaxVal: 45, valAxisMinVal: 0,
    valGridLine: { color: "DDE5EC", size: 0.5 }, catGridLine: { style: "none" },
  });
  s.addText(bullets([
    "Khi có tham chiếu rỗng, 54–99 % câu trả lời vẫn đưa ra ≥ 1 quan hệ",
    "15.7 % lỗi vẫn là “bỏ tính từ” dù prompt cấm rõ",
    "Sai hướng chỉ 0.5 % → mô hình hiểu hướng ⊑; lỗi chính là chọn span và độ cần thiết",
    "Tỉ lệ trả non-entailment 4.8–22.4 % (đáp án đúng gần như luôn là entailment)",
  ], 14), { ...TX, x: 8.5, y: 1.5, w: 4.3, h: 5.2, valign: "top" });
}

// ------------------------------------------------------------------ 21. Improvements (implemented)
const impLookup = (model, prefix) => S.imp_claude.find((r) => r.model === model && r.system.startsWith(prefix));
{
  const hv = (m, p) => impLookup(m, p);
  const s = content("Cải tiến đã cài đặt: 4 hướng, đo trước/sau", "Mỗi cải tiến dựa trên một paper trong bộ đã đọc (CRITIC, Self-Refine, Self-Consistency, Noble 2025). Kết quả có khoảng tin cậy bootstrap theo bài; chi phí API ~10 USD. Nhấn mạnh: hiệu quả phụ thuộc mô hình. ~90s", "III. Mở rộng và liên hệ");
  const sg = (v) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1);
  const val8 = S.imp_auth8.filter((r) => r.system.startsWith("S1 +")).map((r) => r.dF1);
  const cards = [
    ["Bộ kiểm tra luật (validator)", "CRITIC: công cụ ngoài kiểm chứng đầu ra", "+" + Math.min(...val8).toFixed(1) + " … +" + Math.max(...val8).toFixed(1) + " F1 trên cả 8 LLM của paper; Sonnet 5.5 " + sg(hv("sonnet", "S1").dF1) + "; Haiku 5.5 " + sg(hv("haiku", "S1").dF1) + " (không đáng kể: ít vi phạm)"],
    ["Refine theo phản hồi validator", "Self-Refine / CRITIC: một vòng sửa", "Sonnet 5.5 " + sg(hv("sonnet", "S4 ").dF1) + " F1, hơn chỉ bỏ quan hệ (" + sg(hv("sonnet", "S1").dF1) + "); chỉ ~240 lời gọi"],
    ["Prompt căn chỉnh trước", "Noble et al.: biểu diễn trung gian", "Haiku 5.5 " + sg(hv("haiku", "S5 ").dF1) + " F1 [0.9; 4.6]; Sonnet 5.5 " + sg(hv("sonnet", "S5 ").dF1) + " (không đáng kể)"],
    ["Bỏ phiếu đa lượt", "Self-Consistency: đa số theo quan hệ", "≤ +0.7 F1 ở mô hình mạnh, +3.4 ở GPT-5.4 mini; Haiku: align + vote + validator " + sg(hv("haiku", "S5c").dF1) + " F1"],
  ];
  cards.forEach((c, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.6 + col * 6.15, y = 1.4 + row * 2.05;
    card(s, x, y, 5.95, 1.9, "improvement " + (i + 1));
    badge(s, x + 0.15, y + 0.15, 0.45, String(i + 1), HEX.teal);
    s.addText(c[0], { ...TX, x: x + 0.75, y: y + 0.12, w: 5.1, h: 0.45, fontFace: "Cambria", fontSize: 16, bold: true, valign: "middle" });
    s.addText(c[1], { ...TX, x: x + 0.2, y: y + 0.62, w: 5.6, h: 0.3, fontSize: 12, italic: true, color: HEX.mid });
    s.addText(c[2], { ...TX, x: x + 0.2, y: y + 0.95, w: 5.6, h: 0.9, fontSize: 14, valign: "top", bold: true, color: HEX.ink });
  });
  card(s, 0.6, 5.6, 12.1, 1.15, "robustness strip", HEX.ink);
  s.addText([{ text: "Kiểm tra chia đôi (chọn luật nửa này, đo nửa kia): ", options: { bold: true, color: HEX.amber } }, { text: "ΔF1 trung bình +3.4, dương ở 19/20 phép đo.  ", options: { color: "FFFFFF", breakLine: true } },
             { text: "Ngoại tại (LangPro, 1000 bài): ", options: { bold: true, color: HEX.amber } }, { text: "prompt biết nhãn +6 / +5 bài (McNemar p = 0.07 / 0.18: chưa đáng kể).", options: { color: "FFFFFF" } }],
    { ...TX, x: 0.85, y: 5.65, w: 11.6, h: 1.05, fontSize: 14, valign: "middle" });
}

// ------------------------------------------------------------------ 21b. Before / after chart
{
  const pick = (m, p) => impLookup(m, p).F1;
  const labels = ["Baseline", "Validator", "Refine + lọc", "Align-first", "Vote + validator"];
  const s = content("Trước và sau cải tiến: micro-F1 trên 362 bài", "Trục bắt đầu từ 50 để nhìn rõ chênh lệch; nhãn số hiển thị giá trị thật. Sonnet: validator/refine hiệu quả; Haiku: align-first. Kết hợp align+vote+validator cho Haiku 68.6. ~75s", "III. Mở rộng và liên hệ");
  s.addChart(pres.charts.BAR, [
    { name: "Haiku 5.5", labels, values: [pick("haiku", "S0"), pick("haiku", "S1"), pick("haiku", "S4b"), pick("haiku", "S5 "), pick("haiku", "S2/S3")].map((v) => Math.round(v * 10) / 10) },
    { name: "Sonnet 5.5", labels, values: [pick("sonnet", "S0"), pick("sonnet", "S1"), pick("sonnet", "S4b"), pick("sonnet", "S5 "), pick("sonnet", "S2/S3")].map((v) => Math.round(v * 10) / 10) },
  ], {
    x: 0.6, y: 1.35, w: 8.2, h: 5.4, barDir: "col", chartColors: [HEX.teal, HEX.mid], showTitle: true, title: "micro-F1 (%), trục bắt đầu từ 50", titleFontSize: 14, titleFontFace: "Calibri", titleColor: HEX.ink,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 11, dataLabelColor: HEX.ink, dataLabelFontFace: "Calibri", dataLabelFormatCode: "0.0",
    showLegend: true, legendPos: "b", legendFontSize: 12, legendFontFace: "Calibri", legendColor: HEX.mid, catAxisLabelColor: HEX.mid, catAxisLabelFontSize: 12, catAxisLabelFontFace: "Calibri",
    valAxisLabelColor: HEX.mid, valAxisLabelFontSize: 11, valAxisLabelFontFace: "Calibri", valAxisMinVal: 50, valAxisMaxVal: 80, valGridLine: { color: "DDE5EC", size: 0.5 }, catGridLine: { style: "none" },
  });
  stat(s, 9.1, 1.45, 3.7, "+" + impLookup("sonnet", "S4b").dF1.toFixed(1), "F1: Sonnet 5.5 với refine theo validator (71.8 → " + pick("sonnet", "S4b").toFixed(1) + ")", HEX.teal);
  stat(s, 9.1, 3.05, 3.7, "+" + impLookup("haiku", "S5c").dF1.toFixed(1), "F1: Haiku 5.5 với align-first + vote + validator (64.7 → " + pick("haiku", "S5c").toFixed(1) + ")", HEX.brick);
  s.addText(bullets(["Mỗi cải tiến hiệu quả ở loại mô hình khác nhau", "CI 95 % của hiệu số cặp loại trừ 0 cho hai kết quả trên", "Không cải tiến nào sửa được lỗi “sai ngữ nghĩa” (35.5 %)"], 14), { ...TX, x: 9.1, y: 4.75, w: 3.7, h: 2.0, valign: "top" });
}

// ------------------------------------------------------------------ 22. Related work
{
  const s = content("Phân tích mở rộng: tài liệu liên quan nhất được bài báo tham chiếu", "Nhóm hướng: NLI giải thích được (e-SNLI), logic tự nhiên (LangPro), bổ sung KB cho prover (Yoshikawa, Chen, Noble), fact verification logic tự nhiên (Aly, Strong). Bài tham chiếu tới bài này: chưa có (09/2026). ~75s", "III. Mở rộng và liên hệ");
  const rows = [
    ["Hướng", "Công trình", "Quan hệ với bài báo"],
    ["Giải thích NLI", "e-SNLI (Camburu et al., 2018)", "Giải thích văn bản tự do, khó so sánh tự động → LEX có cấu trúc"],
    ["Prover logic tự nhiên", "LangPro (Abzianidze, 2017)", "Bộ chứng minh dùng trong đánh giá ngoại tại"],
    ["Bổ sung KB cho prover", "Yoshikawa et al. 2019 (ComplEx); Chen et al. 2021 (NeuralLog)", "Mô hình nhúng / ngôn ngữ sinh tri thức từ vựng cho prover"],
    ["LLM sinh tiên đề", "Noble et al. 2025 (logic bậc nhất + LLM)", "Gần nhất: LLM sinh tiên đề cho prover; bài này dùng quan hệ LEX"],
    ["Logic tự nhiên + LLM", "Aly et al. 2023 (QA-NatVer); Strong et al. 2024", "LLM dự đoán quan hệ cụm từ ngắn cho kiểm chứng sự thật"],
    ["Cơ sở cải tiến của nhóm", "CRITIC; Self-Refine; Self-Consistency; Noble et al. 2025; MonaLog", "Thiết kế validator, refine, bỏ phiếu, align-first (MonaLog: hướng tiếp theo)"],
  ];
  s.addTable(rows.map((r, i) => r.map((c) => ({ text: c, options: { bold: i === 0, color: i === 0 ? "FFFFFF" : HEX.ink, fill: { color: i === 0 ? HEX.ink : (i % 2 ? "FFFFFF" : HEX.mist) }, fontFace: "Calibri", fontSize: 13, valign: "middle" } }))),
    { x: 0.6, y: 1.4, w: 12.15, colW: [2.3, 4.45, 5.4], rowH: [0.5, 0.7, 0.6, 0.75, 0.75, 0.7, 0.75], border: { type: "solid", pt: 0.5, color: "DDE5EC" }, margin: [0.04, 0.1, 0.04, 0.1] });
  s.addText("Bài báo tham chiếu tới bài này: chưa tìm thấy (công bố 09/2026). Chưa tra được số trích dẫn Scholar/DBLP từ môi trường làm việc.", { ...TX, x: 0.6, y: 6.35, w: 12.15, h: 0.55, fontSize: 13, italic: true, color: C.text2 });
}

// ------------------------------------------------------------------ 23. Link to group research
{
  const s = content("Liên hệ với nghiên cứu của nhóm", "Phần này nhóm cần chỉnh theo hướng nghiên cứu thực tế của mình. ~45s", "III. Mở rộng và liên hệ");
  const rows = [
    ["Chủ đề môn KPDL", "Điểm chạm với bài báo"],
    ["Khai phá tri thức từ LLM", "LLM như nguồn khai phá tri thức từ vựng; đánh giá bằng tham chiếu nhiều nhãn"],
    ["Giải thích được (Đạo đức TTNT)", "Giải thích có cấu trúc, so sánh tự động, kiểm tra độc lập với tác vụ chính"],
    ["Đánh giá & thiết kế thí nghiệm", "Best-match nhiều tham chiếu; phạt/loại bài non-entailment làm thay đổi xếp hạng"],
    ["Tiền xử lý & chất lượng dữ liệu", "Chuẩn hoá lemma/định dạng quyết định điểm số (Δ lemma tới +12 điểm)"],
  ];
  s.addTable(rows.map((r, i) => r.map((c) => ({ text: c, options: { bold: i === 0, color: i === 0 ? "FFFFFF" : HEX.ink, fill: { color: i === 0 ? HEX.ink : (i % 2 ? "FFFFFF" : HEX.mist) }, fontFace: "Calibri", fontSize: 14, valign: "middle" } }))),
    { x: 0.6, y: 1.45, w: 12.15, colW: [4.6, 7.55], rowH: 0.75, border: { type: "solid", pt: 0.5, color: "DDE5EC" }, margin: [0.04, 0.12, 0.04, 0.12] });
  card(s, 0.6, 5.4, 12.15, 1.35, "next step");
  s.addText([{ text: "Hướng tiếp theo của nhóm: ", options: { bold: true, color: HEX.teal } }, { text: "cài đặt 1–2 đề xuất (kiểm định luật + rút gọn bằng prover) và đo trên 362 bài; mở rộng sang nhãn contradiction/neutral." }], { ...TX, x: 0.85, y: 5.5, w: 11.7, h: 1.15, fontSize: 15, valign: "middle" });
}

// ------------------------------------------------------------------ 24. Conclusion
{
  const s = pres.addSlide({ masterName: "DARK" });
  s.addText("Kết luận và hạn chế", { ...TX, x: 0.8, y: 0.5, w: 11.7, h: 0.8, fontFace: "Cambria", fontSize: 34, bold: true, color: "FFFFFF" });
  s.addText(bullets([
    "Bài báo: LEX-NLI – tác vụ giải thích có cấu trúc; LLM tốt nhất vẫn kém người 11.8 điểm F1; KB do LLM sinh giúp LangPro nhưng nhiều quan hệ không hợp lý.",
    "Tái hiện: scorer/parse tự viết khớp Table 2, 3, 5 (6/8 mô hình khớp từng chữ số, 2/8 lệch ≤ 0.2); Claude 5.5 cùng mặt bằng; xu hướng ngoại tại tái hiện được.",
    "Cải tiến: validator + refine + align-first + bỏ phiếu cho +3.3…+8.0 F1 (validator, 8 LLM), Sonnet 5.5 +4.5, Haiku 5.5 +3.9; ngoại tại +5/+6 bài (chưa đáng kể).",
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

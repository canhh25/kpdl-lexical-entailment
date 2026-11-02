# Cải tiến phương pháp LEX-NLI (quy mô dự án 8 tuần) và đo trước/sau

> **Trên slide thuyết trình chỉ giữ 2 cải tiến hiệu quả nhất:** ① validator (kèm refine theo phản hồi, CRITIC/Self-Refine) và ② prompt align-first (Noble et al.). Bỏ phiếu và các so sánh còn lại vẫn có trong tài liệu này nhưng không đưa lên slide.
>
> Mọi số liệu ở đây do `scripts/08`–`12` sinh ra (kết quả trong `results/`). Mã tự viết: `lexnli/validate.py`, `lexnli/vote.py`, `lexnli/evalx.py`, thêm tuỳ chọn vào `lexnli/prompt.py`, `lexnli/llm.py`, `lexnli/scoring.py`.
> Chi phí API cho toàn bộ phần cải tiến: ≈ 10,5 USD (Haiku 5.5 và Sonnet 5.5).

## 1. Chẩn đoán: cái gì đang sai?

Từ phân tích lỗi trên 14.480 câu trả lời của 8 LLM (slide 18, `scripts/06`):

| Lỗi | Tỉ lệ trong các quan hệ dương tính giả | Ghi chú |
|---|---|---|
| Quan hệ thừa / sai ngữ nghĩa khác | 35,5 % | khó sửa bằng luật |
| Cụm quá cụ thể | 27,2 % | |
| Thừa khi LEX vàng rỗng | 20,6 % | |
| **Bỏ tính từ (trivial)** | **15,7 %** | prompt đã cấm rõ nhưng mô hình vẫn vi phạm → **kiểm tra bằng luật được** |
| Sai hướng | 0,5 % | mô hình hiểu hướng ⊑ |

Kết luận: một phần lớn lỗi là **vi phạm các quy tắc định dạng mà chính prompt đã nêu** (mạo từ, giới ngữ, bỏ tính từ, …). Prompt chỉ "nhờ" mô hình tuân thủ, còn việc **kiểm tra** thì chưa có công cụ nào làm. Đó là điểm vào của các cải tiến dưới đây.

## 2. Cơ sở từ 5 paper đã đọc

| Paper | Ý chính dùng được | Dùng cho |
|---|---|---|
| **CRITIC** (Gou et al., ICLR 2024) | Mô hình tự sửa nhờ phản hồi **từ công cụ ngoài**; chỉ tự sửa mà không có phản hồi bên ngoài thì cải thiện ít hoặc thậm chí tệ đi | Cải tiến 1, 2 (công cụ = bộ kiểm tra luật tất định) |
| **Self-Refine** (Madaan et al., 2023) | Vòng sinh → phản hồi → sửa, không cần huấn luyện; cần mô hình đủ mạnh theo few-shot | Cải tiến 2 |
| **Self-Consistency** (Wang et al., ICLR 2023) | Lấy mẫu nhiều đường suy luận rồi chọn kết quả nhất quán nhất, không cần huấn luyện | Cải tiến 3 (bỏ phiếu theo từng quan hệ) |
| **Noble et al.** (NALOMA 2025) | Bắt mô hình viết biểu diễn trung gian trước khi trả lời **giúp ích ngay cả khi không dùng biểu diễn đó**; còn suy nhãn trực tiếp từ công thức qua prover lại kém hơn | Cải tiến 4 (prompt "căn chỉnh trước") |
| **MonaLog** (Hu et al., SCiL 2020) | Suy luận đơn điệu dựa trên gán phân cực lên cây CCG | **Không cài đặt** (cần parser CCG + phân cực, quá nặng cho 8 tuần) → hướng tương lai: kiểm tra hướng quan hệ khi có phủ định |

## 3. Bốn cải tiến đã cài đặt

Nguyên tắc chọn: nhỏ, không huấn luyện, chạy được với dữ liệu hiện có, đo được trước/sau.

### Cải tiến 1 – Bộ kiểm tra luật tất định (validator) – `lexnli/validate.py`
Viết lại 6 quy tắc của prompt thành các hàm kiểm tra: **R_det** (mạo từ), **R_aux** (trợ động từ / "to"), **R_pp** (giới ngữ trong cụm nhiều từ), **R_trivial** (arg2 chỉ là arg1 bỏ bớt từ bổ nghĩa), **R_self** (hai đối số trùng sau lemma), cộng hai luật phụ **R_lemma**, **R_ground** (đối số phải xuất hiện trong P/H).
*Bước làm:* (a) cài luật; (b) **hiệu chuẩn** (`scripts/08`): đếm mỗi luật gắn cờ bao nhiêu % quan hệ *vàng* và bao nhiêu % quan hệ *dự đoán*; (c) **chọn trước** luật nào được ép: chỉ giữ luật gắn cờ ≤ 3,5 % quan hệ vàng → 5 luật (R_det, R_aux, R_pp, R_trivial, R_self); R_lemma (7,1 %) và R_ground (9,1 %) bỏ ra vì có thể loại nhầm quan hệ đúng — hai luật này chỉ chạy làm ablation; (d) lọc: bỏ mọi quan hệ vi phạm.

### Cải tiến 2 – Refine theo phản hồi của validator – `scripts/10b_run_refine.py`
Với đầu ra vi phạm luật (4,3 % ở Haiku, 15,1 % ở Sonnet), gửi lại cho mô hình đúng quan hệ nào vi phạm luật nào (do validator sinh, không phải mô hình tự nhận xét) và cho **một** vòng sửa. Chi phí chỉ ≈ 240 lời gọi.

### Cải tiến 3 – Bỏ phiếu đa lượt – `lexnli/vote.py`
Mỗi bài chạy K lượt (Haiku 5, Sonnet 3); giữ quan hệ do **đa số** lượt tạo ra; nhãn theo đa số. Không tốn thêm lời gọi vì dùng lại các lượt đã chạy.

### Cải tiến 4 – Prompt "căn chỉnh trước" – `lexnli/prompt.py` (`align_first=True`)
Thêm một dòng yêu cầu viết `alignment: cụm_P -> cụm_H; …` trước khi trả lời (meta-prompting kiểu Noble et al.). Parser bỏ qua dòng này nên cách chấm không đổi.

### Cải tiến ngoại tại – Prompt "biết nhãn entailment" – `scripts/11a`, `11b`
1.000 bài SNLI đều là entailment nhưng Haiku 5.5 trả "non-entailment" nhiều nên chỉ 316/1000 bài có KB. Thêm câu "The premise is known to entail the hypothesis". (Đây là thiết lập hợp lệ cho đánh giá ngoại tại vì dữ liệu đã được chọn là entailment; **không** dùng trong đánh giá nội tại vì sẽ lộ nhãn.)

## 4. Thiết kế thí nghiệm

* **Trước/sau trên cùng 362 bài**, cùng cách chấm với phần tái hiện (EM, micro-P/R/F1, phạt non-entailment).
* **Bootstrap theo bài** (1.000 lần lấy mẫu lại, cùng một lần lấy mẫu cho mọi hệ thống) để có khoảng tin cậy 95 % cho từng hệ thống và cho **hiệu số cặp** so với baseline (`lexnli/evalx.py`).
* Hệ thống nhiều lượt: lấy trung bình các lượt; hệ thống bỏ phiếu: một đầu ra.
* **Kiểm tra rò rỉ:** luật được chọn bằng tỉ lệ gắn cờ trên quan hệ vàng, nên có nguy cơ "nhìn" dữ liệu đánh giá. Đã làm kiểm tra **chia đôi** (`scripts/12`): chọn luật trên nửa A, đo trên nửa B (và ngược lại).
* **Khái quát hoá:** áp validator và bỏ phiếu lên 8 LLM của paper (đầu ra thô đã lưu) — không tốn lời gọi.
* Ngoại tại: LangPro chạy trên 1.000 bài, kiểm định cặp McNemar (số bài thêm / mất).

## 5. Kết quả

### 5.1 Nội tại – Claude Haiku 5.5 (5 lượt) và Sonnet 5.5 (3 lượt; align-first: 2 lượt)

| Hệ thống | Haiku F1 | ΔF1 [CI 95 %] | Sonnet F1 | ΔF1 [CI 95 %] |
|---|---:|---|---:|---|
| S0 Baseline (prompt của paper) | 64,7 | – | 71,8 | – |
| S1 Validator, bỏ quan hệ vi phạm | 64,3 | −0,3 [−1,3; 0,5] | 75,3 | **+3,6 [2,0; 5,4]** |
| S4 Refine theo phản hồi validator | 64,7 | +0,1 [−0,9; 0,9] | 76,1 | **+4,4 [2,6; 6,6]** |
| S4b Refine + bỏ vi phạm còn lại | 64,8 | +0,1 [−0,8; 1,0] | **76,2** | **+4,5 [2,6; 6,8]** |
| S2 Bỏ phiếu đa số | 65,8 | +1,1 [−0,6; 2,8] | 72,1 | +0,4 [−0,4; 1,2] |
| S3 Bỏ phiếu + validator | 65,2 | +0,5 [−1,3; 2,4] | 75,7 | +3,9 [2,0; 5,9] |
| S5 Align-first | 67,5 | **+2,9 [0,9; 4,6]** | 71,3 | −0,5 [−3,2; 2,2] |
| S5b Align-first + validator | 67,3 | +2,6 [0,5; 4,6] | 73,6 | +1,9 [−0,9; 4,7] |
| S5c Align-first + bỏ phiếu + validator | **68,6** | **+3,9 [1,3; 6,4]** | – | – |

EM cũng tăng tương ứng: Sonnet 61,6 → 67,9 (S4b); Haiku 56,5 → 60,2 (S5c).

**Đọc kết quả:**
* **Validator/refine** hiệu quả khi mô hình *thật sự vi phạm luật* (Sonnet: 15 % đầu ra). Haiku 5.5 chỉ vi phạm 4 % nên không có gì để sửa (−0,3, không có ý nghĩa thống kê).
* **Refine > chỉ bỏ** ở Sonnet (76,1 vs 75,3): LLM sửa lại giữ được recall (82,6 vs 80,8) — phù hợp luận điểm của CRITIC rằng phản hồi bên ngoài giúp mô hình sửa chứ không chỉ bị cắt bớt.
* **Align-first** giúp Haiku (+2,9) nhưng không giúp Sonnet (−0,5, không có ý nghĩa) → hiệu quả phụ thuộc mô hình (như Self-Refine/Noble đã cảnh báo).
* **Bỏ phiếu** cho cải thiện nhỏ với mô hình mạnh; nhưng cộng dồn tốt với align-first (S5c).

### 5.2 Khái quát hoá trên 8 LLM của paper (đầu ra thô đã lưu; 5 lượt/mô hình)

Validator (5 luật) tăng micro-F1 ở **cả 8 mô hình**, khoảng tin cậy 95 % của hiệu số đều loại trừ 0:

| Mô hình | Claude Haiku 4.5 | Claude Sonnet 4.5 | Gemini 3.1 FL | Gemini 3.5 Flash | Gemma 3 4B | GPT-5.4 | GPT-5.4 mini | GPT-OSS 20B |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| ΔF1 | +5,0 | +5,1 | +3,4 | +5,2 | +6,0 | +3,3 | **+8,0** | +3,3 |
| ΔEM | +10,2 | +10,6 | +7,3 | +9,9 | +9,1 | +5,2 | +16,6 | +7,0 |

Bỏ phiếu: ≤ +0,7 F1 ở mô hình mạnh; GPT-5.4 mini +3,4.
Ablation R_ground (chỉ để tham khảo): Gemma 3 4B +18,3 F1 (đầu ra của Gemma chứa nhiều quan hệ không bám vào câu), các mô hình khác thay đổi ít.

**Kiểm tra chia đôi** (luật chọn trên một nửa, đo trên nửa kia, 10 mô hình × 2 chiều = 20 phép đo): ΔF1 trung bình **+3,4**, dương ở **19/20** phép đo (ngoại lệ duy nhất: Haiku 5.5, −1,1 ở một chiều).

### 5.3 Ngoại tại – LangPro, 1.000 bài SNLI, Haiku 5.5

| Cấu hình | WordNet tắt | WordNet bật |
|---|---:|---:|
| E0 baseline one-shot | 150 | 153 |
| E1 + validator | 150 | 153 |
| E2 prompt biết nhãn entailment | 156 (+6) | 158 (+5) |
| E3 = E2 + validator | 156 | 158 |

* Validator làm đổi KB ở 35 bài (25 bài còn KB rỗng) mà **không đổi kết quả chứng minh của bài nào** (không mất bài chứng minh được; KB gọn hơn).
* Prompt biết nhãn: +7 bài thêm, −1/−2 bài mất; McNemar p = 0,07 (tắt WN) và 0,18 (bật WN) → **chưa có ý nghĩa thống kê**. Đây là cải thiện nhỏ, ghi nhận như hướng tích cực chứ không khẳng định.

## 6. Hạn chế và mối đe doạ tính hợp lệ

1. Luật validator lấy từ chính quy tắc của paper, nhưng ngưỡng chọn luật dùng quan hệ vàng của bộ đánh giá → đã giảm bằng kiểm tra chia đôi; chưa có tập kiểm thử độc lập thứ hai.
2. Danh sách giới từ/trợ động từ và luật "trivial" là heuristic; có thể loại nhầm quan hệ hợp lệ hiếm gặp (đã đo: recall giảm 1,7 điểm ở Haiku và 2,5 điểm ở Sonnet khi chỉ bỏ quan hệ; refine lấy lại một phần).
3. Chỉ hai mô hình Claude 5.5 gọi mới; Sonnet align-first chỉ 2 lượt; nhiều lượt cho kết luận chắc hơn.
4. Cải tiến ngoại tại nhỏ, chưa có ý nghĩa thống kê; chưa thử agentic + validator trên ngoại tại.
5. Không động tới nguyên nhân gốc 35,5 % lỗi "sai ngữ nghĩa khác" và "LEX rỗng nhưng vẫn sinh quan hệ" (20,6 %): cần bộ chấm tính hợp lý (hướng tương lai).

## 7. Kế hoạch 8 tuần (gợi ý cho dự án)

| Tuần | Việc | Sản phẩm |
|---|---|---|
| 1 | Đọc paper, dựng môi trường, chạy lại ví dụ Figure 1 | môi trường chạy được |
| 2 | Cài dữ liệu, parser, độ đo; kiểm chứng bằng đầu ra đã lưu (Table 2, 3, 5) | scorer khớp paper |
| 3 | Baseline + chạy LLM trên 362 bài | bảng so với paper |
| 4 | Ngoại tại: LangPro + KB (one-shot, agentic) | bảng Table 4 |
| 5 | Phân tích lỗi, chọn cải tiến, viết validator + hiệu chuẩn | `validate.py`, bảng hiệu chuẩn |
| 6 | Bỏ phiếu, refine, align-first; đo trước/sau + bootstrap | bảng 5.1, 5.2 |
| 7 | Kiểm tra chia đôi, ngoại tại, ablation | bảng 5.3, hạn chế |
| 8 | Viết báo cáo, slide, đóng gói repo | báo cáo, slide, repo |

## 8. Chạy lại

```bash
python scripts/08_calibrate_validator.py       # hiệu chuẩn luật (không gọi LLM)
python scripts/09_offline_improvements.py      # validator, bỏ phiếu: Claude + 8 LLM của paper (không gọi LLM)
python scripts/10b_run_refine.py haiku         # refine theo phản hồi validator (gọi LLM, ~240 lời gọi cả hai mô hình)
python scripts/10_run_align_first.py haiku 5 5 # align-first (gọi LLM)
python scripts/09b_llm_improvements.py         # bảng trước/sau gộp
python scripts/12_split_half_check.py          # kiểm tra chia đôi
python scripts/11a_gen_given_entailment.py haiku && python scripts/11b_extrinsic_improve.py haiku   # ngoại tại
```

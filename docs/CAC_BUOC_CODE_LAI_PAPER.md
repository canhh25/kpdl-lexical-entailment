# Các bước code lại paper "Explaining Textual Entailment with Lexical Entailments" (de Jong et al., arXiv:2609.32491)

> Mọi đường dẫn tính từ thư mục `kpdl/`. Mã nguồn tự viết nằm trong `lexnli/`, các script chạy thí nghiệm trong `scripts/`, kết quả trong `results/`.
> Phần **tự viết** = mọi thứ trong `lexnli/` trừ `lexnli/third_party/` (bộ chuyển CCG→Prolog của tác giả, MIT) — xem mục "Thành phần dùng lại".

## 0. Bài toán và ý tưởng của paper (1 đoạn)

NLI (suy diễn văn bản): cho tiền đề P và giả thuyết H, quyết định P có kéo theo H không. Paper đề xuất tác vụ **LEX-NLI**: với bài toán *entailment*, mô hình phải xuất thêm một tập **quan hệ kéo theo từ vựng (LEX set)** `a ⊑ b` (vd. `zoo keeper ⊑ person`, `chinchilla ⊑ small animal`) vừa đủ để *giải thích* suy diễn. Đánh giá 2 mặt:
1. **Nội tại (intrinsic):** so LEX do LLM sinh ra với nhiều tập tham chiếu do người gán nhãn (362 bài) bằng Exact Match và micro-F1.
2. **Ngoại tại (extrinsic):** nạp LEX của LLM làm cơ sở tri thức (KB) cho **LangPro** (bộ chứng minh định lý logic tự nhiên) trên 1.000 bài SNLI và đếm số bài chứng minh được.

## 1. Dựng môi trường

| Bước | Việc làm | Công cụ |
|---|---|---|
| 1.1 | Python 3.13 venv; `nltk`, `spacy`+`en_core_web_sm`, `pandas`, `numpy` | `uv` |
| 1.2 | WordNet 3.0, NLTK tagger/punkt (tải bằng `curl` rồi `chmod go-w`) | NLTK |
| 1.3 | SWI-Prolog 9.0.4 | `apt install swi-prolog` |
| 1.4 | LangPro (nhánh `nl`) | `git clone kovvalsky/LangPro` |
| 1.5 | Bộ phân tích CCG: EasyCCG (jar) + mô hình `rebank` (86 MB) | `git clone mikelewis0/easyccg` + tải model |
| 1.6 | Gọi LLM: CLI `claude -p` (Haiku 5.5, Sonnet 5.5) | stateless, không tool |

Kiểm tra môi trường: ví dụ Figure 1 của paper chạy đúng — không KB → *neutral*; thêm `zoo keeper ⊑ person`, `chinchilla ⊑ small animal` → *entailment*; tắt WordNet thì `dog ⊑ animal` không còn chứng minh được.

## 2. Dữ liệu (`lexnli/data.py`)

1. Đọc `data/all_usable_items_362.csv` (362 bài SNLI/SICK; các cột `Ettore_KB`, `Jorryt_KB`, `Lasha_KB`, `Stefan_KB`, `Alternative_KB`).
2. Mỗi ô `(a, b); (c, d)` → `frozenset{(a,b),(c,d)}`; `NO_RELATION` → tập rỗng (hợp lệ); ô trống → annotator không gán.
3. Chuẩn hoá chuỗi: chữ thường, gộp khoảng trắng, bỏ `?`.
4. `dataset_statistics()` tái hiện Table 2 (trái): 362 bài; 280 SNLI / 82 SICK; 223 bài đồng thuận tuyệt đối; 22 bài có LEX thứ 4; 1108 LEX; kích thước 0/1/2/3+ = 29/51/14/6 %.
5. `scripts/01_dataset_and_iaa.py` tính IAA "annotator vs rest" (Table 2, phải).

## 3. Prompt (`lexnli/prompt.py`)

Chép tay từ Appendix B: định nghĩa tác vụ + 6 quy tắc định dạng + 9 ví dụ (có "unwanted output") + khối *calibration* (điều kiện "few-shot precision" của Appendix C) + khuôn đầu ra
`answer: entailment / relations: { entails(a, b), ... }` hoặc `answer: non-entailment`.
Kiểm chứng: so từng dòng với prompt tác giả dùng → **giống hệt** (129/129 dòng).

## 4. Gọi LLM (`lexnli/llm.py`)

Mỗi (mô hình, lượt chạy, bài) là một lời gọi độc lập: không tool, không lưu phiên, system prompt trung tính, prompt của paper là tin nhắn duy nhất, tham số mặc định (paper cũng không cố định top_p/seed/effort). Kết quả ghi JSONL, chạy lại được (resume), 6 luồng song song. Paper: 5 lượt/mô hình; ở đây Haiku 5.5 × 5, Sonnet 5.5 × 3 (tiết kiệm chi phí).

## 5. Phân tích câu trả lời (`lexnli/parse.py`)

Trích `answer` và tập quan hệ từ văn bản thô — **không sửa chữa tự động** dạng từ (đúng §6.1). Chấp nhận biến thể bề mặt (hoa/thường, tên hàm khác, `⊑`/`->`).

## 6. Độ đo (`lexnli/scoring.py`, `lexnli/lemma.py`)

1. **Multi-reference best match:** với mỗi bài, so dự đoán với mọi tập tham chiếu, chọn tham chiếu tốt nhất theo khoá `(F1, TP, −FP, −FN)`; rỗng–rỗng tính F1 = 1.
2. **EM** = dự đoán bằng một tham chiếu nào đó; **micro-P/R/F1** = cộng TP/FP/FN của tham chiếu được chọn qua các bài (precision không xác định → 100, như Table 3).
3. **Dự đoán `non-entailment`** (đáp án gốc: entailment) bị coi là một LEX *khác mọi LEX vàng kể cả rỗng*: cài đặt bằng quan hệ giả `<non-entailment>` → +1 FP, EM = 0. (Giả thuyết này suy ra từ Table 3 vs 5 và được kiểm chứng bằng số liệu — xem §9.)
4. **Lemmatized F1:** gán POS cho P và H (NLTK), tìm đoạn token liên tiếp của từng đối số trong P hoặc H, ánh xạ POS → loại WordNet, lemma bằng `WordNetLemmatizer`; nhiều lần xuất hiện mâu thuẫn POS hoặc không tìm thấy → giữ nguyên. Áp cho cả dự đoán lẫn tham chiếu.
5. **Argument-unordered F1:** `(a,b) ≡ (b,a)` (sắp xếp 2 đối số hai phía). Kết hợp: lemma trước, sắp xếp sau.
6. **Support:** bài bị lỗi API không tính (Table 3), hoặc bài bị dự đoán non-entailment bị loại (Table 5).

## 7. Baseline (`lexnli/baselines.py`)

* **Empty LEX:** luôn rỗng.
* **WordNet & Rules:** spaCy lemma + POS; ứng viên là các đoạn từ chỉ xuất hiện trong P (đối số 1) / chỉ trong H (đối số 2); giữ `s_p ⊑ s_h` nếu WordNet xác nhận (bao đóng bắc cầu của hypernym, entailment, similar-to; POS chọn sense). **Paper không nêu độ dài tối đa của cụm** (chỉ nói "single- or multi-word spans"), cũng không nêu loại từ nào được xét; nhóm tự chọn: tối đa 3 từ, toàn từ nội dung, hai cụm cùng loại từ. Kiểm tra độ nhạy (`scripts/03b_baseline_sensitivity.py` → `results/baseline_sensitivity.csv`): độ dài 3 cho kết quả giống hệt độ dài 2; đổi cách đóng (chỉ hypernym; thêm entailment; thêm similar-to) hay độ dài 1–3 đều cho recall Rules 45,5–50,3, vẫn cao hơn 40,0 của paper. Với Oracle, chỉ hypernym cho F1 70,6 / recall 54,6 (gần paper: 70,5 / 54,4) nhưng EM 62,4 (paper 64,1), còn đóng đầy đủ cho EM 64,1 (khớp) nhưng F1 72,9 / recall 57,4: không biến thể nào khớp trọn số của paper, nên khoảng cách **chưa được giải thích hết**.
* **WordNet & Oracle:** nhìn trước tham chiếu, chỉ giữ các quan hệ WordNet xác nhận → precision 100 %, recall bị chặn bởi độ phủ WordNet.

## 8. Đánh giá ngoại tại với LangPro (`lexnli/langpro.py`, `lexnli/extrinsic.py`)

1. Câu → spaCy gắn POS/NER → EasyCCG (batch) → bộ chuyển CCG→Prolog → sự kiện `ccg/2`; câu lỗi được thử lại sau khi bỏ `, : ;`.
2. KB `isa_wn(a, b)` nạp cho `online_demo/3` của LangPro; tham số như API của tác giả (`ral(200)`, `mwe`, `aall`, `allInt`); `no_kb,no_wn` để tắt WordNet.
3. Nhãn *entailment* ⇔ tableau của "P ∧ ¬H" đóng; có timeout 30 s/bài; lỗi parse/prover được tính riêng, không đổi thành *neutral*.
4. **One-shot:** LLM → quan hệ → lọc (đối số phải bám vào câu: từ của arg1 ∈ P, của arg2 ∈ H; lemma hoặc nguyên dạng; bỏ cặp trùng) → LangPro. **Agentic:** nếu thất bại → *critic* (nhận P, H, KB, kết quả prover; chẩn đoán) → *refine* (sinh KB mới) → LangPro thử lại (một chu kỳ).
5. Năm cấu hình: WordNet-only; LLM₁; LLM₁+WN; LLMₐ; LLMₐ+WN.

## 9. Kiểm chứng tính đúng đắn của cài đặt (không gọi mô hình)

`scripts/02_replay_table3.py`, `02b_replay_table5.py`: chấm lại **14.480 câu trả lời thô đã lưu** của 8 LLM × 5 lượt bằng parser + scorer tự viết → khớp Table 3 và Table 5 của paper: 6/8 mô hình khớp đúng từng chữ số, 2/8 (Sonnet 4.5, GPT-5.4 mini) lệch ≤ 0.2 điểm; Table 5 lệch ≤ 0.2 (xem `results/`). Đây là bằng chứng độc lập rằng scorer của nhóm đúng định nghĩa của paper.

## 10. Thành phần dùng lại (nêu rõ để trung thực)

| Thành phần | Nguồn | Vai trò |
|---|---|---|
| LangPro, EasyCCG + model | bên thứ ba | công cụ chứng minh / phân tích CCG |
| `lexnli/third_party/local_easyccg.py` | repo của tác giả (MIT, E. Cesari) | chuyển đầu ra EasyCCG sang định dạng Prolog của LangPro |
| Dữ liệu 362 bài, 1000 bài SNLI, output thô của 8 LLM | repo của tác giả | dữ liệu / replay |
| Mọi thứ còn lại trong `lexnli/`, `scripts/` | nhóm tự viết | pipeline, độ đo, baseline, LLM runner, wrapper LangPro, pipeline agentic |

## 11. Các bước cải tiến (chi tiết: `docs/CAI_TIEN.md`)

1. **Đọc 5 paper** (CRITIC, Self-Refine, Self-Consistency, Noble et al., MonaLog) và đối chiếu với kết quả phân tích lỗi để chọn cải tiến nhỏ, không cần huấn luyện.
2. **Validator** (`lexnli/validate.py`): cài 7 luật, hiệu chuẩn trên quan hệ vàng (`scripts/08`), chọn *trước* 5 luật gắn cờ ≤ 3,5 % quan hệ vàng.
3. **Khung đo trước/sau** (`lexnli/evalx.py`): bootstrap theo bài, khoảng tin cậy cho hiệu số cặp; `lexnli/scoring.py` tách `per_item_scores` (kết quả cũ không đổi — đã chạy lại `scripts/02` để xác nhận).
4. **Bỏ phiếu** (`lexnli/vote.py`) và **lọc bằng validator** áp lên Claude 5.5 và 8 LLM của paper (`scripts/09`, không gọi LLM).
5. **Refine theo phản hồi validator** (`scripts/10b`) và **prompt align-first** (`scripts/10`) — gọi LLM, ≈ 10,5 USD.
6. **Kiểm tra chia đôi** (`scripts/12`) để loại trừ rò rỉ khi chọn luật.
7. **Ngoại tại**: prompt biết nhãn + validator, đo bằng LangPro, kiểm định McNemar (`scripts/11a`, `11b`).
8. Tổng hợp bảng/ biểu đồ (`scripts/07`), cập nhật slide và tài liệu.

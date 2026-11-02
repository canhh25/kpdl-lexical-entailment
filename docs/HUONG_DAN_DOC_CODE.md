# Hướng dẫn đọc code từ đầu đến cuối

Toàn bộ thư viện tự viết `lexnli/` chỉ khoảng **1060 dòng** (13 file), các script `scripts/` khoảng 770 dòng. Đọc kỹ trong 1–2 buổi là nắm được. **Đừng đọc theo thứ tự chữ cái; đọc theo "dòng chảy dữ liệu" dưới đây.**

## 0. Bức tranh một dòng

```
CSV 362 bài + tham chiếu ─► data.py ─► (prompt.py ─► llm.py ─► câu trả lời thô ─► parse.py) ─► scoring.py (+lemma.py) ─► điểm EM/F1
                                                                                          └► validate.py / vote.py (cải tiến)
KB của LLM ─► extrinsic.py ─► langpro.py ─► số bài chứng minh được
```

## 1. Thứ tự đọc (nên làm theo)

| Bước | File (dòng) | Đọc để hiểu | Hàm quan trọng | Tự kiểm tra bằng câu hỏi |
|---|---|---|---|---|
| 1 | `data.py` (94) | Dữ liệu trông thế nào: mỗi bài có P, H và **nhiều tập LEX tham chiếu** | `parse_lex_cell`, `load_items`, `dataset_statistics` | `NO_RELATION` khác ô trống thế nào? (tập rỗng hợp lệ vs người đó không gán) |
| 2 | `prompt.py` (107) | Prompt gửi cho LLM: định nghĩa + 6 quy tắc + 9 ví dụ | `build_prompt` | Khối "calibration" nằm ở đâu? Tuỳ chọn `align_first`, `given_entailment` đổi chỗ nào? |
| 3 | `llm.py` (72) | Cách gọi LLM, chạy song song, ghi JSONL, chạy tiếp được | `call_claude`, `run_model` | Vì sao mỗi lời gọi độc lập (không tool, không lưu phiên)? |
| 4 | `parse.py` (44) | Biến `answer: ... relations: {...}` thành (nhãn, tập quan hệ) | `parse_response` | Vì sao **không sửa tự động** dạng từ? (đúng §6.1 của paper) |
| 5 | **`scoring.py` (109)** | **Trái tim của paper: cách chấm** | `score_item`, `aggregate`, `per_item_scores` | Xem mục 2 bên dưới |
| 6 | `lemma.py` (64) | Lemma hoá theo ngữ cảnh để tính "lemmatized F1" | `ContextLemmatizer.arg` | Khi nào giữ nguyên đối số, không lemma hoá? |
| 7 | `baselines.py` (128) | Empty LEX, WordNet & Rules, WordNet & Oracle | `wn_entails`, `wordnet_and_rules`, `wordnet_oracle_candidates` | "Oracle" gian lận chỗ nào? vì sao vẫn là baseline hợp lệ? |
| 8 | `langpro.py` (219) | Chạy prover thật: câu → CCG → Prolog → LangPro | `parse_sentences`, `_run_slice`, `prove_batch` | Vì sao chia lô 20 bài và chạy lại từng bài khi lô lỗi? |
| 9 | `extrinsic.py` (62) | Lọc KB, prompt critic/refine | `filter_kb` | Điều kiện để một quan hệ được nạp vào KB? |
| 10 | `validate.py`, `vote.py`, `evalx.py` (85+21+56) | Phần **cải tiến** và cách đo trước/sau | `violations`, `filter_lex`, `vote`, `compare` | Vì sao chỉ ép 5 trong 7 luật? |

## 2. Hiểu `scoring.py` (quan trọng nhất; thầy dễ hỏi)

1. `score_item(pred, refs)`: với **một bài**, so dự đoán với **từng** tập tham chiếu, tính TP/FP/FN, rồi chọn tham chiếu **tốt nhất** theo khoá `(F1, TP, −FP, −FN)`. Rỗng so với rỗng được F1 = 1.
2. `aggregate`: cộng TP/FP/FN của các bài (**micro**), không lấy trung bình F1 từng bài. EM = tỉ lệ bài mà dự đoán bằng *một* tham chiếu.
3. Dòng quan trọng nhất của việc tái hiện: nếu nhãn dự đoán là `non-entailment` thì dự đoán bị thay bằng quan hệ giả `NON_ENTAILMENT` (không bao giờ khớp tham chiếu, kể cả rỗng) → +1 FP, EM = 0. Đây là điều **paper không nói rõ**, mình suy ra từ Table 3 vs 5.
4. `per_item_scores` chạy lại từng bài để làm bootstrap; `evaluate_run` chỉ gọi nó rồi `aggregate`.

Thử ngay trong Python:
```python
from lexnli.data import load_items
from lexnli.scoring import score_item
it = load_items()[2]
print(it.premise, "|", it.hypothesis, "|", it.refs)
print(score_item(frozenset({("woods","wooded area")}), it.refs))
```

## 3. Đọc theo một ví dụ (cách nhanh nhất để hiểu)

Lấy ví dụ Figure 1 và đi theo đường đi của nó:

1. `prompt.build_prompt("A zoo keeper holds a chinchilla.", "A person holds a small animal.")` → in ra xem prompt dài thế nào.
2. Giả sử LLM trả `answer: entailment\nrelations: { entails(zoo keeper, person), entails(chinchilla, small animal) }` → `parse.parse_response(...)` ra tập 2 cặp.
3. `scoring.score_item(...)` với tham chiếu của bài → TP/FP/FN.
4. `extrinsic.filter_kb` → `["isa_wn(zoo keeper, person)", ...]`.
5. `langpro.prove_batch([Problem(...)])` → `entailment` (không có KB: `neutral`).

Có sẵn lệnh để chạy 3 bước cuối (không tốn tiền): xem `lexnli/langpro.py` phần ví dụ ở đầu `docs/CAC_BUOC_CODE_LAI_PAPER.md` mục 1.

## 4. Đọc script theo vai trò

| Script | Làm gì | Gọi LLM? |
|---|---|---|
| `01_dataset_and_iaa.py` | Table 2 (thống kê + IAA) | Không |
| `02_replay_table3.py`, `02b_…table5.py` | Chấm lại output của tác giả → **kiểm chứng scorer** | Không |
| `03_baselines.py` | 3 baseline | Không |
| `04_run_llm_intrinsic.py`, `04b_score_…` | Chạy Claude 5.5 và chấm | Có |
| `05a/05b/05c` | LangPro: WordNet-only → sinh KB → one-shot/agentic | Có (05b, 05c) |
| `06_error_analysis.py` | Phân loại lỗi, phép thử bỏ phiếu | Không |
| `08`…`12` | Cải tiến + đo trước/sau | `10`, `10b`, `11a`: có |

Mỗi script là một **thí nghiệm hoàn chỉnh**: đọc phần đầu (nó nhập gì, đọc file nào) và phần cuối (nó in/ghi gì).

## 5. Những chỗ dễ nhầm

* **Hai chiều của quan hệ:** `(a, b)` = `a ⊑ b` (a cụ thể hơn b); arg1 từ P, arg2 từ H.
* **EM ≠ F1:** EM đòi khớp *cả tập*; F1 chấm từng quan hệ.
* **"Raw" vs lemma vs unordered:** ba cách chuẩn hoá khác nhau cùng một dự đoán (`scoring.evaluate_run`).
* **Hai loại "thành công":** nội tại (điểm so với người) khác ngoại tại (prover chứng minh được). Đừng nhầm hai bảng.
* **Tái hiện ≠ cải tiến:** `scripts/01`–`07` là tái hiện; `08`–`12` là phần thêm của nhóm.

## 6. Kế hoạch đọc gợi ý

| Buổi | Việc |
|---|---|
| 1 (2 giờ) | Đọc `data.py`, `prompt.py`, `parse.py`, `scoring.py`; chạy đoạn thử ở mục 2 |
| 2 (2 giờ) | Đọc `lemma.py`, `baselines.py`; chạy `scripts/01`, `02`, `03` và so với slide 13–15 |
| 3 (2 giờ) | Đọc `langpro.py`, `extrinsic.py`; chạy ví dụ Figure 1; đọc slide 17 |
| 4 (2 giờ) | Đọc `validate.py`, `vote.py`, `evalx.py`; chạy `scripts/08`, `09`; đọc `docs/CAI_TIEN.md` |

Sau mỗi buổi, thử tự giải thích lại bằng lời cho một người khác (hoặc nhờ mình hỏi bạn): ai nói trôi chảy được thì đã hiểu.

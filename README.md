# Tái hiện paper "Explaining Textual Entailment with Lexical Entailments" (arXiv:2609.32491)

Bài tập giữa kỳ môn Khai phá dữ liệu. Mã tự viết trong `lexnli/`, kịch bản chạy trong `scripts/`, kết quả trong `results/`, slide trong `slides/`, mô tả các bước trong `docs/CAC_BUOC_CODE_LAI_PAPER.md`, phần cải tiến và kết quả trước/sau trong `docs/CAI_TIEN.md`, hướng dẫn đọc code trong `docs/HUONG_DAN_DOC_CODE.md`.

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `lexnli/` | `data` (362 bài + tham chiếu) · `prompt` (Appendix B) · `parse` · `scoring` (EM, micro-F1, best-match) · `lemma` · `baselines` · `llm` (gọi LLM) · `langpro` (wrapper LangPro+EasyCCG) · `extrinsic` (KB, critic, refine) · `validate` (kiểm tra luật) · `vote` (bỏ phiếu) · `evalx` (bootstrap trước/sau) |
| `scripts/` | `08`–`12` cải tiến (validator, bỏ phiếu, refine, align-first, kiểm tra chia đôi, ngoại tại) · `01` dataset+IAA · `02/02b` replay Table 3/5 · `03` baselines · `04/04b` chạy & chấm LLM · `05a/b/c` LangPro (WordNet-only, one-shot, agentic) · `06` phân tích lỗi · `07` tổng hợp |
| `results/` | CSV/JSON kết quả; `llm_*.jsonl` = câu trả lời thô của LLM |
| `data/` | dữ liệu lấy từ repo tác giả (jorrytdejong/kbprojection) |
| `vendor/` | LangPro, EasyCCG (clone từ GitHub; không đưa vào gói nộp) |

## Chạy lại

```bash
uv venv .venv && . .venv/bin/activate
uv pip install nltk pandas numpy scipy spacy
python -m spacy download en_core_web_sm        # hoặc cài wheel en_core_web_sm-3.8.0
# NLTK: wordnet, omw-1.4, punkt_tab, averaged_perceptron_tagger_eng  -> nltk_data/ (chmod go-w)
# SWI-Prolog:  apt install swi-prolog ;  git clone -b nl https://github.com/kovvalsky/LangPro vendor/LangPro
# EasyCCG:     git clone https://github.com/mikelewis0/easyccg vendor/easyccg  (+ model rebank -> vendor/easyccg/model_rebank)

python scripts/01_dataset_and_iaa.py     # Table 2
python scripts/02_replay_table3.py       # Table 3 (không gọi LLM)
python scripts/02b_replay_table5.py      # Table 5
python scripts/03_baselines.py           # baseline
python scripts/04_run_llm_intrinsic.py haiku 5 6   # gọi LLM thật (tốn phí)
python scripts/04b_score_llm_intrinsic.py haiku sonnet
python scripts/05a_langpro_wordnet_baseline.py
python scripts/05b_llm_kb_oneshot.py haiku && python scripts/05c_extrinsic_eval.py haiku
python scripts/06_error_analysis.py
python scripts/08_calibrate_validator.py && python scripts/09_offline_improvements.py   # cải tiến (không gọi LLM)
```

## Trung thực về phạm vi

* Tự viết: toàn bộ `lexnli/` trừ `third_party/`. `third_party/local_easyccg.py` là bộ chuyển CCG→Prolog của tác giả (MIT).
* Dữ liệu, 14.480 câu trả lời thô của 8 LLM và 1.000 bài SNLI: lấy từ repo tác giả.
* Không có GPT-5.4/Gemini/... ở đây; LLM mới là hai mô hình cỡ nhỏ/vừa (5 lượt và 3 lượt), gọi qua CLI với tham số mặc định.
* Baseline WordNet và LangPro cục bộ lệch paper (xem slide 15, 17).

> Lưu ý: các script đang dùng đường dẫn tuyệt đối `/home/user/kpdl/...`; khi clone về máy khác hãy thay bằng đường dẫn thư mục của bạn (hoặc đặt repo tại đó).

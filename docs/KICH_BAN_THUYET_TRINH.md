# Kịch bản thuyết trình từng slide

Quy ước: đoạn đầu là lời mở slide; mỗi `[Click k]` là một lần bấm (hiện/ẩn đối tượng), kèm lời nói cho lần bấm đó. Thời lượng ước tính theo ~180 từ (âm tiết)/phút cộng 1,5 giây mỗi lần bấm; hãy tập đọc thật để đo lại.

Tổng ước tính: 15.6 phút đầy đủ; 13.9 phút nếu bỏ các slide dự phòng (đánh dấu *dự phòng*).

| # | Slide | Số click | Từ | Giây | |
|---|---|---|---|---|---|
| 1 | Trang bìa | 0 | 46 | 15 |  |
| 2 | Bối cảnh: LLM suy luận tốt nhưng ta không biết nó dùng tri thức gì | 5 | 97 | 40 |  |
| 3 | Tác giả và công bố | 3 | 59 | 24 |  |
| 4 | Ý tưởng cốt lõi: LLM cho từ vựng, LangPro chứng minh | 4 | 139 | 52 |  |
| 5 | Phát biểu bài toán LEX-NLI | 5 | 96 | 40 |  |
| 6 | Đóng góp chính và bố cục bài báo | 4 | 52 | 23 |  |
| 7 | Phương pháp: một pipeline, hai cách đánh giá | 7 | 164 | 65 |  |
| 8 | Dữ liệu: 362 bài entailment, nhiều tham chiếu LEX | 4 | 63 | 27 |  |
| 9 | Dữ liệu trong code: từ ô CSV đến tập quan hệ (data.py) | 4 | 66 | 28 | dự phòng |
| 10 | Prompt: quy tắc định dạng + 9 ví dụ + hiệu chỉnh độ chính xác | 6 | 67 | 31 |  |
| 11 | Một bài đi qua toàn bộ pipeline (ví dụ thật) | 6 | 103 | 43 |  |
| 12 | Độ đo: chấm một bài rồi cộng dồn | 7 | 136 | 56 |  |
| 13 | Lemma hoá và baseline: hai thứ phục vụ so sánh | 6 | 117 | 48 |  |
| 14 | LangPro và KB qua ví dụ Figure 1: chứng minh bằng phản chứng | 6 | 96 | 41 |  |
| 15 | Ngoại tại trong code: từ quan hệ của LLM đến kết luận | 6 | 97 | 41 | dự phòng |
| 16 | Thực nghiệm: công cụ, kịch bản và script tương ứng | 5 | 72 | 32 |  |
| 17 | Kết quả 1: kiểm chứng cài đặt với paper (S1–S3) | 3 | 79 | 31 |  |
| 18 | Kết quả 2: Claude 5.5 và ngoại tại (S4–S5) | 3 | 76 | 30 |  |
| 19 | Giới hạn của thực nghiệm so với paper | 4 | 110 | 43 |  |
| 20 | Từ lỗi đến cải tiến: chọn 2 hướng hiệu quả nhất | 4 | 54 | 24 |  |
| 21 | Cải tiến 1: validator và refine theo phản hồi | 7 | 136 | 56 |  |
| 22 | Cải tiến trong code: validator, bỏ phiếu và đo bằng bootstrap | 6 | 67 | 31 | dự phòng |
| 23 | Cải tiến 2: prompt “căn chỉnh trước” (align-first) | 7 | 102 | 45 |  |
| 24 | Mở rộng tài liệu và liên hệ với nghiên cứu của nhóm | 3 | 60 | 25 |  |
| 25 | Kết luận và hạn chế | 6 | 105 | 44 |  |

## Slide 1: Trang bìa

Chào thầy cô và các bạn. Nhóm em là Cảnh và Phong. Hôm nay nhóm trình bày bài báo về giải thích suy diễn văn bản bằng quan hệ từ vựng: hiểu phương pháp, cài đặt lại và kiểm chứng, rồi hai cải tiến của nhóm.

*Ước lượng: ~15 giây.*

## Slide 2: Bối cảnh: LLM suy luận tốt nhưng ta không biết nó dùng tri thức gì

Bắt đầu từ bối cảnh.

[Click 1: hiện: NLI là gì (P, H)]
NLI: cho tiền đề P và giả thuyết H, hỏi P có kéo theo H không.

[Click 2: hiện: LLM giỏi nhưng là hộp đen]
LLM làm rất tốt nhưng là hộp đen: ta không biết nó dùng kiến thức từ vựng nào, đúng hay sai.

[Click 3: hiện: LangPro minh bạch nhưng thiếu từ vựng]
LangPro, bộ chứng minh, thì minh bạch từng bước nhưng thiếu kiến thức từ vựng.

[Click 4: hiện: Ý tưởng: phân vai]
Ý tưởng của paper là phân vai: LLM đề xuất quan hệ từ vựng, LangPro suy luận và kết luận.

[Click 5: hiện: Figure 1 của paper]
Figure 1 của paper tóm tắt cả bài, gồm hai cách đánh giá mà lát nữa nhóm sẽ giải thích.

*Ước lượng: ~40 giây.*

## Slide 3: Tác giả và công bố

Về tác giả.

[Click 1: hiện: Ba tác giả sinh viên]
Ba tác giả đầu là sinh viên Utrecht; đây là công bố đầu của họ.

[Click 2: hiện: Lasha Abzianidze]
Tác giả liên hệ là cô Lasha Abzianidze, tác giả của LangPro, 1107 trích dẫn theo Google Scholar tháng 11 năm 2026.

[Click 3: hiện: Về bài báo]
Bài đăng ở AKBC 2026, phát triển từ đồ án môn học, mã và dữ liệu mở trên GitHub.

*Ước lượng: ~24 giây.*

## Slide 4: Ý tưởng cốt lõi: LLM cho từ vựng, LangPro chứng minh

Nhóm dùng một ví dụ duy nhất để giải thích toàn bộ trực giác.

[Click 1: hiện: Ví dụ P và H]
P: người trông thú giữ một con chinchilla. H: một người giữ một con vật nhỏ. Để chứng minh, máy phải biết người trông thú là người, và chinchilla là vật nhỏ.

[Click 2: hiện: Hai bên, mỗi bên một sở trường]
LLM biết hai điều đó nhưng không chứng minh được và có thể nói sai. LangPro chứng minh chặt chẽ nhưng nếu WordNet thiếu chinchilla thì trả neutral.

[Click 3: hiện: Ghép lại]
Ghép lại: LLM viết hai quan hệ, LangPro nhận làm giả thiết rồi tự chứng minh.

[Click 4: hiện: Nếu LLM sai thì sao]
Nếu LLM viết chinchilla là xe hơi thì H không chứng minh được. Nhưng quan hệ sai cũng có thể dẫn tới chứng minh sai, nên phải đo hai thứ: quan hệ có đúng không, gọi là nội tại, và có giúp giải bài không, gọi là ngoại tại.

*Ước lượng: ~52 giây.*

## Slide 5: Phát biểu bài toán LEX-NLI

Bài toán LEX-NLI.

[Click 1: hiện: Đầu vào / đầu ra · hiện: Ví dụ 1]
Đầu vào là cặp P, H có nhãn entailment. Đầu ra là nhãn cùng tập quan hệ a nhỏ hơn b nhỏ nhất giải thích vì sao H suy ra từ P.

[Click 2: hiện: Tính chất: Tối thiểu · hiện: Ví dụ 2]
Tính chất một: tối thiểu, không viết thừa; câu chỉ khác cú pháp thì tập rỗng.

[Click 3: hiện: Tính chất: Lemma hoá · hiện: Ví dụ 3]
Hai: lemma hoá, không mạo từ, không trợ động từ.

[Click 4: hiện: Tính chất: Đúng hướng · hiện: Ví dụ 4]
Ba: đúng hướng, vế trái cụ thể hơn vế phải, và câu phủ định đảo hướng.

[Click 5: hiện: Tính chất: Định dạng]
Bốn: định dạng cố định để chấm tự động. Bốn tính chất này chính là các luật trong prompt.

*Ước lượng: ~40 giây.*

## Slide 6: Đóng góp chính và bố cục bài báo

Ba đóng góp của paper.

[Click 1: hiện: Đóng góp 1]
Một: tập kiểm thử 362 bài kèm đáp án người.

[Click 2: hiện: Đóng góp 2]
Hai: đánh giá nội tại tám LLM bằng EM và F1.

[Click 3: hiện: Đóng góp 3]
Ba: đánh giá ngoại tại, dùng LLM sinh kho tri thức cho LangPro trên 1000 bài SNLI.

[Click 4: hiện: Bố cục bài báo]
Bố cục bài đi theo đúng thứ tự đó.

*Ước lượng: ~23 giây.*

## Slide 7: Phương pháp: một pipeline, hai cách đánh giá

Đây là phần trọng tâm: phương pháp.

[Click 1: hiện: Điểm nhấn của phương pháp]
Điểm nhấn: LLM không dự đoán nhãn, không dịch sang logic; nó chỉ đề xuất tri thức từ vựng, còn LangPro quyết định tri thức đó có đủ chứng minh không.

[Click 2: hiện: Pipeline: P,H → LLM → LEX]
Pipeline: cặp P, H vào LLM cùng prompt chín ví dụ và sáu luật, ra nhãn và tập quan hệ.

[Click 3: hiện: Nhánh nội tại]
Rẽ nhánh nội tại: so quan hệ của LLM với quan hệ người viết, bằng EM và F1, trên 362 bài.

[Click 4: hiện: Nhánh ngoại tại]
Nhánh ngoại tại: đổi quan hệ thành kho cho LangPro, đếm số bài chứng minh được, trên 1000 bài SNLI; có chế độ one-shot và agentic.

[Click 5: hiện: Điều kiện thí nghiệm]
Tám LLM năm lượt cho nội tại; năm LLM nhỏ cho ngoại tại vì ngân sách.

[Click 6: ẩn: Pipeline: P,H → LLM → LEX · ẩn: Nhánh nội tại · ẩn: Nhánh ngoại tại · ẩn: Điều kiện thí nghiệm]
Sơ đồ ẩn đi.

[Click 7: hiện: Bảng so sánh nội tại / ngoại tại]
Tóm lại: nội tại hỏi có giống người không, nên cần đáp án người; ngoại tại hỏi có giúp giải bài không, nên chuẩn là LangPro. Bốn chip phía trên mỗi slide cho biết ta đang ở khâu nào.

*Ước lượng: ~65 giây.*

## Slide 8: Dữ liệu: 362 bài entailment, nhiều tham chiếu LEX

Khâu một: dữ liệu.

[Click 1: hiện: 362 bài, 1108 tập LEX]
362 bài, 280 từ SNLI và 82 từ SICK, kèm 1108 tập quan hệ.

[Click 2: hiện: IAA: người so với người]
Mốc: người so với người đạt EM 80,9 và F1 84,9.

[Click 3: hiện: Quy trình xây dựng]
Mỗi bài có hai người gán độc lập rồi thống nhất; 22 bài có đáp án thứ tư.

[Click 4: hiện: Phân bố kích thước LEX]
Khoảng 29 phần trăm bài có đáp án rỗng, điều này quan trọng cho cách chấm.

*Ước lượng: ~27 giây.*

## Slide 9: Dữ liệu trong code: từ ô CSV đến tập quan hệ (data.py) *(dự phòng)*

Dự phòng: dữ liệu trong code.

[Click 1: hiện: Ô CSV của một bài thật]
Một ô CSV thật: có ô trống, có NO_RELATION, có cặp field nhỏ hơn grass.

[Click 2: hiện: parse_lex_cell: ô thành tập]
parse_lex_cell đổi ô trống thành None, NO_RELATION thành tập rỗng, còn lại thành tập cặp.

[Click 3: hiện: Ba kiểu nội dung của một ô]
Ô trống nghĩa là người đó không gán bài này; NO_RELATION là đáp án hợp lệ.

[Click 4: hiện: Item và frozenset]
Kết quả là Item, dùng frozenset để băm được và không bị sửa nhầm.

*Ước lượng: ~28 giây.*

## Slide 10: Prompt: quy tắc định dạng + 9 ví dụ + hiệu chỉnh độ chính xác

Khâu hai: prompt gồm bốn khối.

[Click 1: hiện: Khối HEADER]
Định nghĩa và sáu luật.

[Click 2: hiện: Khối EXAMPLES]
Chín ví dụ, kèm cả đầu ra không mong muốn.

[Click 3: hiện: Khối CALIBRATION]
Hiệu chỉnh: chỉ xuất quan hệ cần thiết.

[Click 4: hiện: Khối FOOTER: khuôn đầu ra]
Khuôn đầu ra cố định để parser đọc được.

[Click 5: hiện: Ablation: 4 mức prompt]
Ablation của paper: từ 43,8 lên 69,2 F1; mỗi khối đều có ích.

[Click 6: hiện: Chọn mức cuối, đối chiếu prompt]
Nhóm chép tay prompt và đối chiếu với bản tác giả, giống 129 trên 129 dòng.

*Ước lượng: ~31 giây.*

## Slide 11: Một bài đi qua toàn bộ pipeline (ví dụ thật)

Theo một bài thật đi hết pipeline: bài thái cà chua, câu trả lời là của Haiku 5.5.

[Click 1: hiện: data.py · load_items]
data.py: ba người đều viết lady nhỏ hơn someone và slice nhỏ hơn cut.

[Click 2: hiện: prompt.py · build_prompt]
prompt.py ghép luật, ví dụ, hiệu chỉnh và khuôn, khoảng 6900 ký tự.

[Click 3: hiện: llm.py · call_claude]
Một lời gọi độc lập; LLM trả entailment, lady nhỏ hơn person, slice nhỏ hơn cut.

[Click 4: hiện: parse.py · parse_response]
Parser đọc thành nhãn và hai cặp.

[Click 5: hiện: scoring.py · score_item]
Chấm: đúng một, thừa một, thiếu một; EM sai vì lady person khác lady someone.

[Click 6: hiện: Lượt khác của cùng bài]
Lượt khác viết lady someone nên đúng hết; LLM không ổn định giữa các lượt, nên paper chạy năm lượt.

*Ước lượng: ~43 giây.*

## Slide 12: Độ đo: chấm một bài rồi cộng dồn

Khâu ba: cách chấm nội tại.

[Click 1: hiện: So với mọi tham chiếu, lấy khớp tốt nhất · hiện: Ví dụ best-match]
Một: so với mọi đáp án, lấy đáp án khớp nhất. LLM viết hai quan hệ: so Ettore thì thừa một, F1 0,67; so Stefan thì đúng hết, F1 bằng một. Chọn Stefan, EM đúng.

[Click 2: hiện: TP, FP, FN và EM]
Hai: TP là đúng, FP là thừa, FN là thiếu, EM là bằng hệt một đáp án.

[Click 3: ẩn: Ví dụ best-match]
Ví dụ ẩn đi.

[Click 4: hiện: micro: cộng dồn rồi mới tính · hiện: Ví dụ micro ba bài]
Ba: micro, cộng dồn mọi bài rồi mới tính: precision 75, recall 100, F1 85,7, EM 66,7.

[Click 5: ẩn: Ví dụ micro ba bài]
Ví dụ ẩn đi.

[Click 6: hiện: Dự đoán non-entailment bị phạt · hiện: Ví dụ non-entailment]
Bốn: trả lời non-entailment bị coi là một quan hệ giả, cộng một FP và EM sai.

[Click 7: hiện: Vì sao dùng quan hệ giả]
Vì nếu coi là tập rỗng thì 37 phần trăm bài có đáp án rỗng được điểm tuyệt đối dù sai nhãn. Nhóm kiểm chứng cách này bằng cách chấm lại 14.480 output của tác giả.

*Ước lượng: ~56 giây.*

## Slide 13: Lemma hoá và baseline: hai thứ phục vụ so sánh

Hai thành phần để so sánh.

[Click 1: hiện: Lemma hoá là gì]
Lemma hoá đưa từ về dạng gốc để không phạt LLM vì khác dạng từ.

[Click 2: hiện: Pipeline lemma hoá]
Năm bước: gán loại từ, tìm cụm trong P và H, kiểm tra loại từ, giữ nguyên nếu không đủ căn cứ, rồi lemma từng từ.

[Click 3: ẩn: Pipeline lemma hoá]
Sơ đồ ẩn đi.

[Click 4: hiện: Baseline là gì]
Baseline là hệ đơn giản làm mốc: không cần LLM thì đạt đến đâu.

[Click 5: hiện: Ba baseline]
Ba baseline: Empty luôn trả rỗng; Rules tìm cụm chỉ có ở P hoặc H rồi giữ nếu WordNet xác nhận; Oracle nhìn trước đáp án, là trần của WordNet.

[Click 6: hiện: Ví dụ ba baseline trên một bài]
Trên bài cà chua: Rules chỉ tìm được slice nhỏ hơn cut vì someone là đại từ; Oracle tìm được cả hai.

*Ước lượng: ~48 giây.*

## Slide 14: LangPro và KB qua ví dụ Figure 1: chứng minh bằng phản chứng

Khâu bốn: ngoại tại, quay lại ví dụ Figure 1.

[Click 1: hiện: KB là gì?]
KB là kho quan hệ LangPro tin, dạng isa_wn a, b nghĩa là a là một loại b.

[Click 2: hiện: Giả sử ngược lại]
LangPro chứng minh bằng phản chứng: giả sử P đúng và H sai.

[Click 3: hiện: Dùng KB suy ra thêm]
Dùng KB suy ra: có người giữ một con vật nhỏ.

[Click 4: hiện: Mâu thuẫn ⇒ entailment]
Mâu thuẫn với H sai ở mọi nhánh, tableau đóng, kết luận entailment; nhánh mở thì neutral.

[Click 5: hiện: Kết quả LangPro với 4 KB]
Kết quả chạy thật: chỉ khi đủ cả hai quan hệ mới ra entailment.

[Click 6: hiện: Cần đủ cả hai; neutral khác H sai]
Và neutral không có nghĩa H sai, chỉ là chưa đủ căn cứ.

*Ước lượng: ~41 giây.*

## Slide 15: Ngoại tại trong code: từ quan hệ của LLM đến kết luận *(dự phòng)*

Dự phòng: ngoại tại trong code.

[Click 1: hiện: Luồng code ngoại tại]
Năm khâu: LLM viết, đọc câu trả lời, lọc, đổi sang CCG và Prolog, chứng minh.

[Click 2: hiện: filter_kb: 5 quan hệ, giữ 2]
Bộ lọc giữ quan hệ có vế trái từ P và vế phải từ H; dog nhỏ hơn animal bị bỏ vì dog không có trong P.

[Click 3: hiện: EasyCCG, LangPro, kết luận]
LangPro chạy tối đa 30 giây mỗi bài; lỗi được đếm riêng, không đổi thành neutral.

[Click 4: ẩn: filter_kb: 5 quan hệ, giữ 2 · ẩn: EasyCCG, LangPro, kết luận]
Hai khung ẩn đi.

[Click 5: hiện: Vòng agentic]
Vòng agentic: critic chẩn đoán, refine viết kho mới, chạy lại; bài đã chứng minh giữ nguyên.

[Click 6: hiện: Năm cấu hình ngoại tại]
Từ đó có năm cấu hình, với hoặc không có WordNet.

*Ước lượng: ~41 giây.*

## Slide 16: Thực nghiệm: công cụ, kịch bản và script tương ứng

Thực nghiệm của nhóm.

[Click 1: hiện: Sáu bước code lại paper]
Nhóm code lại theo sáu bước, từ môi trường đến ngoại tại.

[Click 2: hiện: Bảng công cụ và dữ liệu]
Mã nhóm là gói lexnli khoảng 1060 dòng tự viết; LangPro, EasyCCG, spaCy, WordNet cài cục bộ.

[Click 3: hiện: Trung thực về LLM đã chạy]
Nói thẳng: nhóm chỉ chạy thật Haiku 5.5 và Sonnet 5.5; tám LLM của paper chỉ được chấm lại từ output tác giả.

[Click 4: ẩn: Bảng công cụ và dữ liệu · ẩn: Trung thực về LLM đã chạy]
Bảng ẩn đi.

[Click 5: hiện: Năm kịch bản S1–S5 và script]
Năm kịch bản S1 đến S5, kèm script tạo ra từng kết quả.

*Ước lượng: ~32 giây.*

## Slide 17: Kết quả 1: kiểm chứng cài đặt với paper (S1–S3)

Kết quả, nhóm trình bày gọn.

[Click 1: hiện: S1: khớp Table 2 (thống kê, IAA) · hiện: S1: nhận xét]
S1: thống kê dữ liệu khớp tuyệt đối. Độ đồng thuận: EM lệch không quá 0,4, nhưng F1 cao hơn 0,6 đến 1,2, chưa rõ nguyên nhân.

[Click 2: ẩn: S1: khớp Table 2 (thống kê, IAA) · ẩn: S1: nhận xét · hiện: S2: chấm lại 14.480 câu trả lời]
S2: chấm lại 14.480 output của tác giả, sáu trên tám mô hình khớp từng chữ số, hai còn lại lệch không quá 0,2. Bộ chấm đúng.

[Click 3: ẩn: S2: chấm lại 14.480 câu trả lời · hiện: S3: baseline so với paper]
S3: Empty và Oracle khớp ở EM; Rules có recall cao hơn khoảng 10 điểm, chưa giải thích được.

*Ước lượng: ~31 giây.*

## Slide 18: Kết quả 2: Claude 5.5 và ngoại tại (S4–S5)

Hai kết quả do nhóm tự chạy.

[Click 1: hiện: S4: bảng Claude 5.5 so với paper · hiện: S4: nhận xét]
S4: Sonnet 5.5 đạt EM 61,6, cao hơn Sonnet 4.5 trong paper 3,4 điểm; Haiku 5.5 trả non-entailment 23 phần trăm số bài nên bị phạt nặng.

[Click 2: ẩn: S4: bảng Claude 5.5 so với paper · ẩn: S4: nhận xét · hiện: S5: số bài chứng minh được]
S5: số bài chứng minh được trên 1000 bài, cùng xu hướng với paper.

[Click 3: hiện: S5: +42 bài và xu hướng · hiện: Vì sao số tuyệt đối thấp hơn paper]
Tăng 42 bài so với WordNet-only; paper là 33. Nhưng mốc của nhóm là 127 so với 157, nên ta so mức tăng, không so điểm tuyệt đối.

*Ước lượng: ~30 giây.*

## Slide 19: Giới hạn của thực nghiệm so với paper

Giới hạn so với paper, nhóm nêu rõ.

[Click 1: hiện: Giới hạn: Mô hình đã chạy · hiện: Giới hạn: Ngoại tại]
Chỉ hai mô hình Claude 5.5 với ba đến năm lượt, so với tám LLM năm lượt. Ngoại tại chỉ một mô hình, và mốc 127 so với 157 chưa giải thích được.

[Click 2: hiện: Giới hạn: Dữ liệu và baseline · hiện: Giới hạn: Kiểm soát thí nghiệm]
Chênh lệch nhỏ ở độ đồng thuận và recall của Rules chưa giải thích được; chạy qua CLI nên không đặt được temperature và seed.

[Click 3: hiện: Giới hạn: Phần cải tiến]
Ở cải tiến: Sonnet align-first hai lượt so với ba lượt baseline; luật validator chọn trên dữ liệu đánh giá dù đã kiểm tra chia đôi.

[Click 4: hiện: Kết luận an toàn]
Kết luận an toàn: xu hướng tái hiện được, con số tuyệt đối thì không so trực tiếp.

*Ước lượng: ~43 giây.*

## Slide 20: Từ lỗi đến cải tiến: chọn 2 hướng hiệu quả nhất

Sang cải tiến, bắt đầu từ lỗi.

[Click 1: hiện: Các loại quan hệ sai của 8 LLM]
Quan hệ sai nhiều nhất là thừa hoặc sai ngữ nghĩa, rồi thừa khi đáp án rỗng, rồi bỏ tính từ.

[Click 2: hiện: Gợi ý hướng cải tiến]
Hai loại sau kiểm tra được bằng luật.

[Click 3: hiện: Bốn hướng đã thử]
Nhóm thử bốn hướng và đo ΔF1.

[Click 4: hiện: Giữ 2 cải tiến]
Giữ hai hướng hiệu quả nhất: validator cùng refine, và align-first.

*Ước lượng: ~24 giây.*

## Slide 21: Cải tiến 1: validator và refine theo phản hồi

Cải tiến một: validator và refine.

[Click 1: hiện: 7 luật được đánh giá, 5 luật được ép]
Validator có bảy luật, chỉ ép năm luật; hai luật còn lại gắn cờ sai quá nhiều quan hệ đúng của người.

[Click 2: hiện: Luồng validator và quy tắc chọn luật]
Quy tắc chọn luật đặt trước khi đo: chỉ ép luật gắn cờ không quá 3,5 phần trăm quan hệ vàng.

[Click 3: ẩn: 7 luật được đánh giá, 5 luật được ép · ẩn: Luồng validator và quy tắc chọn luật]
Cơ chế ẩn đi.

[Click 4: hiện: Kết quả: ΔF1 trên 8 LLM paper và 2 Claude 5.5]
Trên tám LLM của paper, ΔF1 từ cộng 3,3 đến cộng 8,0; Sonnet 5.5 cộng 3,6; Haiku gần như không đổi vì ít vi phạm. Kiểm tra chia đôi: 19 trên 20 phép đo dương.

[Click 5: ẩn: Kết quả: ΔF1 trên 8 LLM paper và 2 Claude 5.5]
Biểu đồ ẩn đi.

[Click 6: hiện: Refine: luồng và phản hồi mẫu]
Refine: gửi lại cho LLM đúng quan hệ nào vi phạm luật nào để sửa một vòng; phản hồi do công cụ tạo.

[Click 7: hiện: Refine: kết quả]
Sonnet cộng 4,4 F1, khoảng tin cậy từ 2,6 đến 6,6, hơn cách chỉ bỏ quan hệ vì giữ được recall.

*Ước lượng: ~56 giây.*

## Slide 22: Cải tiến trong code: validator, bỏ phiếu và đo bằng bootstrap *(dự phòng)*

Dự phòng: cải tiến trong code.

[Click 1: hiện: validate.py: violations và filter_lex]
validate.py: mỗi luật là một phép kiểm tra; filter_lex bỏ the lady nhỏ hơn someone vì có mạo từ.

[Click 2: ẩn: validate.py: violations và filter_lex]
Ẩn.

[Click 3: hiện: vote.py: bỏ phiếu từng quan hệ]
vote.py: giữ quan hệ nếu có ít nhất k chia hai cộng một phiếu.

[Click 4: ẩn: vote.py: bỏ phiếu từng quan hệ]
Ẩn.

[Click 5: hiện: evalx.py: bootstrap theo bài]
evalx.py: bootstrap theo bài, lấy mẫu có hoàn lại, lặp 1000 lần.

[Click 6: hiện: Kết quả mẫu của bootstrap]
Sonnet loại trừ không nên đáng kể; Haiku chứa không nên không đáng kể.

*Ước lượng: ~31 giây.*

## Slide 23: Cải tiến 2: prompt “căn chỉnh trước” (align-first)

Cải tiến hai: căn chỉnh trước.

[Click 1: hiện: Trước: prompt của paper]
Trước: prompt của paper chỉ có answer và relations.

[Click 2: hiện: Sau: align-first (kết quả thật)]
Sau: thêm một dòng alignment ghép cụm trong P với cụm trong H trước khi viết quan hệ.

[Click 3: hiện: Câu thêm vào cuối prompt]
Thay đổi chỉ là một câu cuối prompt.

[Click 4: hiện: Vì sao có thể hiệu quả]
Vì lỗi hàng đầu là chọn sai cụm; Noble và cộng sự 2025 cũng cho thấy biểu diễn trung gian giúp ích.

[Click 5: ẩn: Trước: prompt của paper · ẩn: Sau: align-first (kết quả thật) · ẩn: Câu thêm vào cuối prompt · ẩn: Vì sao có thể hiệu quả]
Ẩn.

[Click 6: hiện: Kết quả align-first]
Haiku cộng 2,9 F1, khoảng tin cậy từ 0,9 đến 4,6; Sonnet không đáng kể.

[Click 7: hiện: Độ tin cậy và giới hạn]
Hiệu quả phụ thuộc mô hình, và không cộng dồn với validator. Hạn chế: hai mô hình, Sonnet hai lượt so với ba.

*Ước lượng: ~45 giây.*

## Slide 24: Mở rộng tài liệu và liên hệ với nghiên cứu của nhóm

Liên hệ.

[Click 1: hiện: Tài liệu liên quan]
Gần nhất là Noble và cộng sự, LLM cấp tri thức cho prover; cải tiến của nhóm dựa trên CRITIC, Self-Refine và Noble.

[Click 2: hiện: Liên hệ với nghiên cứu của nhóm]
Liên hệ nghiên cứu nhóm: khai phá tri thức từ LLM, giải thích được, thiết kế độ đo, chất lượng dữ liệu.

[Click 3: hiện: Ghi chú về trích dẫn]
Chưa tìm thấy bài nào trích dẫn bài này vì mới công bố.

*Ước lượng: ~25 giây.*

## Slide 25: Kết luận và hạn chế

Kết luận.

[Click 1: hiện: Ý 1]
LLM tốt nhất vẫn kém người gần 12 điểm F1; kho quan hệ do LLM sinh giúp LangPro nhưng nhiều quan hệ chưa hợp lý.

[Click 2: hiện: Ý 2]
Bộ chấm của nhóm khớp Table 2, 3, 5; xu hướng ngoại tại tái hiện được.

[Click 3: hiện: Ý 3]
Validator và refine cộng 3,3 đến 8,0 F1 trên tám LLM của paper; align-first giúp Haiku cộng 2,9.

[Click 4: hiện: Ý 4]
Hạn chế của tái hiện: mốc 127 so với 157 chưa giải thích được; ngoại tại chỉ một mô hình.

[Click 5: hiện: Ý 5]
Hạn chế của paper: chỉ entailment, 362 bài, LEX bỏ qua cú pháp và lượng từ.

[Click 6: hiện: Xin cảm ơn]
Xin cảm ơn, nhóm xin nhận câu hỏi.

*Ước lượng: ~44 giây.*

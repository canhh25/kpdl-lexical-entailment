# Kịch bản thuyết trình từng slide

Quy ước: đoạn đầu là lời mở slide; mỗi `[Click k]` là một lần bấm (hiện/ẩn đối tượng), kèm lời nói cho lần bấm đó. Thời lượng ước tính theo ~180 từ (âm tiết)/phút cộng 1,5 giây mỗi lần bấm; hãy tập đọc thật để đo lại.

Tổng ước tính: 13.9 phút đầy đủ; 12.5 phút nếu bỏ các slide dự phòng (đánh dấu *dự phòng*).

| # | Slide | Số click | Từ | Giây | |
|---|---|---|---|---|---|
| 1 | Trang bìa | 0 | 46 | 15 |  |
| 2 | Bối cảnh: LLM suy luận tốt nhưng ta không biết nó dùng tri thức gì | 5 | 97 | 40 |  |
| 3 | Tác giả và công bố | 3 | 55 | 23 |  |
| 4 | Ý tưởng cốt lõi: LLM cho từ vựng, LangPro chứng minh | 4 | 139 | 52 |  |
| 5 | Phát biểu bài toán LEX-NLI | 5 | 96 | 40 |  |
| 6 | Đóng góp chính và bố cục bài báo | 4 | 52 | 23 |  |
| 7 | Dữ liệu và prompt: đầu vào của phương pháp | 5 | 165 | 63 |  |
| 8 | Lemma hoá và baseline: hai thứ phục vụ so sánh | 6 | 126 | 51 |  |
| 9 | Phương pháp: một pipeline, hai cách đánh giá | 4 | 213 | 77 |  |
| 10 | Ví dụ một pipeline | 5 | 108 | 44 |  |
| 11 | Độ đo: chấm một bài rồi cộng dồn | 7 | 128 | 53 |  |
| 12 | LangPro và KB qua ví dụ Figure 1: chứng minh bằng phản chứng | 6 | 96 | 41 |  |
| 13 | Ngoại tại: từ quan hệ của LLM đến kết luận | 6 | 104 | 44 | dự phòng |
| 14 | Thực nghiệm: hai mô hình Claude 5.5 và năm kịch bản | 3 | 111 | 42 |  |
| 15 | Kết quả: nội tại và ngoại tại | 2 | 138 | 49 |  |
| 16 | Từ lỗi đến cải tiến: chọn hướng hiệu quả nhất | 4 | 69 | 29 |  |
| 17 | Cải tiến: validator và refine theo phản hồi | 7 | 170 | 67 |  |
| 18 | Cải tiến: validator, bỏ phiếu và bootstrap qua ví dụ | 6 | 96 | 41 | dự phòng |
| 19 | Kết luận | 4 | 101 | 40 |  |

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
Cô Lasha Abzianidze, tác giả của LangPro, có 1107 trích dẫn theo Google Scholar tháng 11 năm 2026.

[Click 3: hiện: Về bài báo]
Bài đăng ở AKBC 2026, phát triển từ đồ án môn học, mã và dữ liệu mở trên GitHub.

*Ước lượng: ~23 giây.*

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

## Slide 7: Dữ liệu và prompt: đầu vào của phương pháp

Trước khi vào phương pháp, hai thứ đầu vào: dữ liệu và prompt.

[Click 1: hiện: Dữ liệu: 362 bài, 1108 tập LEX]
Dữ liệu nội tại: 362 bài, 280 từ SNLI và 82 từ SICK, kèm 1108 tập quan hệ do người viết. Dữ liệu ngoại tại: 1000 bài SNLI, không cần đáp án người.

[Click 2: hiện: Mọi bài đều là entailment]
Điểm quan trọng: mọi bài đều có nhãn gốc là entailment. Vì vậy nếu LLM trả lời non-entailment thì là sai nhãn; cách tính điểm sẽ nói ở slide độ đo.

[Click 3: hiện: Cách gán nhãn, đáp án rỗng, IAA]
Mỗi bài có hai người gán độc lập rồi thống nhất; khoảng 29 phần trăm bài có đáp án rỗng. Người so với người đạt EM 80,9 và F1 84,9, đó là mốc để so.

[Click 4: hiện: Prompt: bốn khối]
Prompt có bốn khối: định nghĩa cùng sáu luật, chín ví dụ, hiệu chỉnh độ chính xác, và khuôn đầu ra cố định để parser đọc được.

[Click 5: hiện: Ablation và đối chiếu prompt]
Paper thử bốn mức prompt, F1 từ 43,8 lên 69,2. Nhóm chép tay prompt và đối chiếu với bản tác giả, giống 129 trên 129 dòng.

*Ước lượng: ~63 giây.*

## Slide 8: Lemma hoá và baseline: hai thứ phục vụ so sánh

Thứ hai trước phương pháp: lemma hoá và baseline, hai thứ phục vụ so sánh.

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

*Ước lượng: ~51 giây.*

## Slide 9: Phương pháp: một pipeline, hai cách đánh giá

Có dữ liệu, prompt và mốc so sánh rồi, ta ghép lại thành phương pháp, phần trọng tâm.

[Click 1: hiện: Giải thích có cấu trúc bằng LEX (§3)]
Trước hết là mục ba của paper: giải thích có cấu trúc bằng quan hệ kéo theo từ vựng. Một giải thích là một tập quan hệ entails a, b, nghĩa là a là một loại b, chỉ gồm những quan hệ cần thiết để giải thích vì sao P kéo theo H; nếu không cần thì là tập rỗng. Ví dụ trong Figure 1: người trông thú là một người, chinchilla là một con vật nhỏ. Có cấu trúc nên chấm tự động được và đưa thẳng vào LangPro.

[Click 2: ẩn: Giải thích có cấu trúc bằng LEX (§3) · hiện: Pipeline: P,H → LLM → LEX]
Pipeline: cặp P, H vào LLM cùng prompt chín ví dụ và sáu luật, ra nhãn và tập quan hệ.

[Click 3: hiện: Hai cách dùng LEX]
Tập quan hệ này được dùng theo hai cách: so với quan hệ người viết, gọi là nội tại; hoặc đưa vào LangPro làm kho tri thức, gọi là ngoại tại.

[Click 4: ẩn: Pipeline: P,H → LLM → LEX · ẩn: Hai cách dùng LEX · hiện: Bảng so sánh nội tại / ngoại tại]
Hai cách khác nhau ở câu hỏi và ở dữ liệu: nội tại hỏi có giống người không, nên cần đáp án người, 362 bài; ngoại tại hỏi có giúp giải bài không, nên chuẩn là LangPro, dùng 1000 bài SNLI. Bốn chip phía trên mỗi slide cho biết ta đang ở khâu nào.

*Ước lượng: ~77 giây.*

## Slide 10: Ví dụ một pipeline

Một ví dụ về pipeline: bài thái cà chua, câu trả lời là của Haiku 5.5.

[Click 1: hiện: 1. Bài toán và đáp án người]
Bài toán: ba người đều viết lady nhỏ hơn someone và slice nhỏ hơn cut.

[Click 2: hiện: 2. Prompt]
Prompt ghép luật, ví dụ, hiệu chỉnh và khuôn đầu ra, khoảng 6900 ký tự.

[Click 3: hiện: 3. LLM trả lời]
Một lời gọi độc lập; LLM trả entailment, lady nhỏ hơn person, slice nhỏ hơn cut.

[Click 4: hiện: 4. Đọc câu trả lời]
Đọc câu trả lời thành nhãn và hai cặp quan hệ.

[Click 5: hiện: Rẽ hai nhánh]
LLM không ổn định giữa các lượt nên paper chạy năm lượt. Từ đây câu trả lời rẽ hai nhánh: chấm với đáp án người, hay đưa vào LangPro. Ta đi nhánh nội tại trước.

*Ước lượng: ~44 giây.*

## Slide 11: Độ đo: chấm một bài rồi cộng dồn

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
Bốn: vì mọi bài đều là entailment, trả lời non-entailment bị coi là một quan hệ giả, cộng một FP và EM sai.

[Click 7: hiện: Vì sao dùng quan hệ giả]
Vì nếu coi là tập rỗng thì 37 phần trăm bài có đáp án rỗng được điểm tuyệt đối dù sai nhãn.

*Ước lượng: ~53 giây.*

## Slide 12: LangPro và KB qua ví dụ Figure 1: chứng minh bằng phản chứng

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

## Slide 13: Ngoại tại: từ quan hệ của LLM đến kết luận *(dự phòng)*

Dự phòng: ngoại tại, từ quan hệ đến kết luận.

[Click 1: hiện: Luồng ngoại tại]
Năm khâu: LLM viết quan hệ, đọc câu trả lời, lọc, chuẩn bị cho LangPro, chứng minh.

[Click 2: hiện: Bộ lọc: 5 quan hệ, giữ 2]
Bộ lọc giữ quan hệ có vế trái từ P và vế phải từ H; dog nhỏ hơn animal bị bỏ vì dog không có trong P.

[Click 3: hiện: Lưu ý khi đếm kết quả]
Lưu ý khi đếm: mỗi bài tối đa 30 giây; lỗi phân tích câu hoặc lỗi LangPro đếm riêng, không tính là neutral.

[Click 4: ẩn: Bộ lọc: 5 quan hệ, giữ 2 · ẩn: Lưu ý khi đếm kết quả]
Hai khung ẩn đi.

[Click 5: hiện: Vòng agentic]
Vòng agentic: critic chẩn đoán, refine viết kho mới, chạy lại LangPro.

[Click 6: hiện: Năm cấu hình ngoại tại]
Từ đó có năm cấu hình, với hoặc không có WordNet.

*Ước lượng: ~44 giây.*

## Slide 14: Thực nghiệm: hai mô hình Claude 5.5 và năm kịch bản

Thực nghiệm của nhóm.

[Click 1: hiện: Hai mô hình đã chạy]
Nhóm chạy hai mô hình: Haiku 5.5 với năm lượt nội tại, ngoại tại trên 1000 bài và các cải tiến; Sonnet 5.5 với ba lượt nội tại và các cải tiến, không chạy ngoại tại.

[Click 2: hiện: Cách chạy và công cụ]
Hai mô hình Claude 5.5 do nhóm tự chạy thật, ở cả nội tại, ngoại tại và cải tiến, qua CLI với cùng prompt và độ đo. Còn tám LLM của paper thì nhóm không chạy lại, chỉ chấm lại output tác giả đã lưu để kiểm tra bộ chấm. Công cụ gồm LangPro, EasyCCG, spaCy và WordNet.

[Click 3: ẩn: Hai mô hình đã chạy · ẩn: Cách chạy và công cụ · hiện: Năm kịch bản S1–S5 và script]
Năm kịch bản S1 đến S5, kèm script tạo ra từng kết quả.

*Ước lượng: ~42 giây.*

## Slide 15: Kết quả: nội tại và ngoại tại

Kết quả, nhóm trình bày gọn, mỗi nhánh một lần bấm.

[Click 1: hiện: Kết quả nội tại]
Nội tại: thống kê dữ liệu khớp tuyệt đối. Chấm lại tám LLM của tác giả, sáu trên tám khớp từng chữ số, hai còn lại lệch không quá 0,2, nên bộ chấm đúng. Baseline: Oracle khớp EM, nhưng recall của Rules cao hơn khoảng 10 điểm, chưa giải thích được. Với mô hình mới, Sonnet 5.5 đạt EM 61,6, cao hơn Sonnet 4.5 trong paper; Haiku 5.5 trả non-entailment 23 phần trăm số bài nên bị phạt nặng.

[Click 2: ẩn: Kết quả nội tại · hiện: Kết quả ngoại tại]
Ngoại tại: cùng xu hướng với paper, có LLM hơn không, agentic hơn một lượt, thêm WordNet hơn không thêm. Tăng 42 bài so với WordNet-only, paper là 33. Nhưng mốc của nhóm là 127 so với 157, nên ta so mức tăng, không so điểm tuyệt đối.

*Ước lượng: ~49 giây.*

## Slide 16: Từ lỗi đến cải tiến: chọn hướng hiệu quả nhất

Sang cải tiến, bắt đầu từ lỗi.

[Click 1: hiện: Các loại quan hệ sai của 8 LLM]
Quan hệ sai nhiều nhất là thừa hoặc sai ngữ nghĩa, rồi thừa khi đáp án rỗng, rồi bỏ tính từ.

[Click 2: hiện: Gợi ý hướng cải tiến]
Hai loại sau kiểm tra được bằng luật.

[Click 3: hiện: Ba hướng đã thử]
Nhóm thử ba hướng: validator, refine theo phản hồi và bỏ phiếu đa lượt, rồi đo ΔF1.

[Click 4: hiện: Giữ cải tiến]
Giữ validator cùng refine; bỏ phiếu chỉ đáng kể ở mô hình yếu nên không giữ.

*Ước lượng: ~29 giây.*

## Slide 17: Cải tiến: validator và refine theo phản hồi

Cải tiến này theo hai paper: CRITIC, dùng công cụ ngoài để phản hồi cho LLM sửa, và Self-Refine, vòng phản hồi rồi sửa.

[Click 1: hiện: 7 luật được đánh giá, 5 luật được ép]
Validator là công cụ ngoài theo kiểu CRITIC, có bảy luật, chỉ ép năm luật; hai luật còn lại gắn cờ sai quá nhiều quan hệ đúng của người.

[Click 2: hiện: Luồng validator và quy tắc chọn luật]
Quy tắc chọn luật đặt trước khi đo: chỉ ép luật gắn cờ không quá 3,5 phần trăm quan hệ vàng.

[Click 3: ẩn: 7 luật được đánh giá, 5 luật được ép · ẩn: Luồng validator và quy tắc chọn luật]
Cơ chế ẩn đi.

[Click 4: hiện: Kết quả: ΔF1 trên 8 LLM paper và 2 Claude 5.5]
Trên tám LLM của paper, ΔF1 từ cộng 3,3 đến cộng 8,0; Sonnet 5.5 cộng 3,6; Haiku gần như không đổi vì ít vi phạm. Kiểm tra chia đôi: 19 trên 20 phép đo dương.

[Click 5: ẩn: Kết quả: ΔF1 trên 8 LLM paper và 2 Claude 5.5]
Biểu đồ ẩn đi.

[Click 6: hiện: Refine: luồng và phản hồi mẫu]
Refine theo Self-Refine: gửi lại cho LLM đúng quan hệ nào vi phạm luật nào để sửa một vòng; phản hồi do công cụ tạo, không phải mô hình tự nhận xét.

[Click 7: hiện: Refine: kết quả]
Sonnet cộng 4,4 F1, khoảng tin cậy từ 2,6 đến 6,6, hơn cách chỉ bỏ quan hệ vì giữ được recall.

*Ước lượng: ~67 giây.*

## Slide 18: Cải tiến: validator, bỏ phiếu và bootstrap qua ví dụ *(dự phòng)*

Dự phòng: ba thành phần của phần cải tiến, qua ví dụ.

[Click 1: hiện: Validator: từng luật và bộ lọc]
Validator: mỗi luật là một phép kiểm tra. Bộ lọc bỏ quan hệ the lady nhỏ hơn someone vì có mạo từ, giữ slice nhỏ hơn cut. Quan hệ vi phạm cũng được gửi lại cho LLM để sửa.

[Click 2: ẩn: Validator: từng luật và bộ lọc]
Ẩn.

[Click 3: hiện: Bỏ phiếu từng quan hệ]
Bỏ phiếu: giữ quan hệ nếu được đa số phiếu qua các lượt.

[Click 4: ẩn: Bỏ phiếu từng quan hệ]
Ẩn.

[Click 5: hiện: Bootstrap theo bài]
Bootstrap: lấy mẫu có hoàn lại theo bài, lặp 1000 lần để có khoảng tin cậy.

[Click 6: hiện: Kết quả mẫu của bootstrap]
Sonnet loại trừ không nên đáng kể; Haiku chứa không nên không đáng kể.

*Ước lượng: ~41 giây.*

## Slide 19: Kết luận

Kết luận, ba mục.

[Click 1: hiện: Đã làm được]
Đã làm được: cài đặt lại pipeline, chấm lại output của tác giả khớp Table 2, 3, 5; tự chạy hai mô hình Claude 5.5; xu hướng ngoại tại tái hiện được.

[Click 2: hiện: Hạn chế]
Hạn chế: baseline LangPro cục bộ lệch paper, 127 so với 157; vài chênh lệch nhỏ chưa giải thích được; chỉ hai mô hình, ngoại tại chỉ một mô hình; paper chỉ xét nhãn entailment.

[Click 3: hiện: Cải tiến]
Cải tiến: validator và refine theo CRITIC và Self-Refine, cộng 3,3 đến 8,0 F1 trên tám LLM của paper, Sonnet cộng 4,4.

[Click 4: hiện: Xin cảm ơn]
Xin cảm ơn, nhóm xin nhận câu hỏi.

*Ước lượng: ~40 giây.*

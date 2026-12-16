---
title: "Hướng nhà và đường đi của mặt trời: nắng rọi vào mặt nào, lúc mấy giờ"
description: "Chọn hướng nhà, tháng và giờ trên mô hình ba chiều đặt ở vĩ độ Hà Nội và TP.HCM để thấy mặt trời ở đâu, nắng rọi vào mặt nhà nào, và mái hiên che được bao nhiêu. Bài giải thích vì sao mặt đông và mặt tây là hai mặt khó tính nhất."
seoTitle: "Hướng nhà và đường đi của mặt trời theo giờ, theo mùa"
metaDescription: "Kéo giờ và tháng trên mô hình ba chiều ở Hà Nội và TP.HCM: 15:00 tháng 6, cửa sổ mặt tây vẫn nhận tới 85% nắng trực tiếp dù mái đua 1,2 m."
date: 2026-12-05
draft: false
cover: "/images/huong-nha-stilfehler.png"
coverAlt: "Hình vẽ nét đen một đường vòng bầu dục có mũi tên chỉ đường đi của mặt trời quanh một ngôi nhà mái xanh, các chữ N, E, S, W đánh dấu bốn hướng, mặt trời vàng nằm trên đường vòng."
coverCredit: "Stilfehler, Sun Path in Architecture, CC BY-SA 4.0, qua Wikimedia Commons"
tags: ["hướng nhà", "mặt trời", "quỹ đạo mặt trời", "che nắng", "khí hậu nhiệt đới", "mô hình 3D"]
---
<!--
(1) Ý chính: vị trí mặt trời tính được từ ba thứ: vĩ độ, ngày trong năm (độ xích vĩ), giờ (góc giờ). Ở vĩ độ thấp như Hà Nội (21°B) và TP.HCM (10,8°B), mặt trời lên rất cao quanh trưa, nên mái nhận nhiều nhiệt, còn mặt đông và mặt tây nhận nắng thấp, xiên, khó che bằng hiên. Mặt nam và mặt bắc dễ che hơn: hiên cho nắng đông vào, chặn nắng hè.
(2) Nguồn: Joo-Hwa Bay và Boon Lay Ong (biên tập), Tropical Sustainable Architecture (2006): Hawkes ch. 3 tr. 31-32 (chế độ chọn lọc, hướng nhà quan trọng), Salleh ch. 11 tr. 201 (hẻm phố Kuala Lumpur, hướng bắc nam); Reyner Banham, The Architecture of the Well-tempered Environment (1969), ch. 8 tr. 143 (tường kính quay về nắng và brise-soleil của Le Corbusier). Công thức: độ xích vĩ gần đúng của Cooper (1969, qua Duffie và Beckman), sin(độ cao) = sin(vĩ độ) sin(xích vĩ) + cos(vĩ độ) cos(xích vĩ) cos(góc giờ), qua tài liệu của pvlib và Sandia PV Performance Modeling Collaborative; góc bóng đứng (profile angle): tan = tan(độ cao) ÷ cos(góc lệch ngang), qua glossary của Bộ Giáo dục kỹ thuật Ấn Độ và các bài giải thích về profile angle.
(3) Ghi chú vault đã dùng: SÁCH Tropical Sustainable Architecture; SÁCH The Architecture of the Well-Tempered Environment; KHÍ HẬU - MÔI TRƯỜNG CHỌN LỌC; KHÍ HẬU - CHE NẮNG TÂY; ÁNH SÁNG - TỰ NHIÊN VÀ HƯỚNG NHÀ.
(4) Ý của người viết: ngôi nhà một tầng minh họa; so Hà Nội với TP.HCM bằng hai thành phố; bài tập đo bằng la bàn điện thoại; ba hướng nên thử khi đứng trên khu đất.
(5) Chưa chắc: ngày mặt trời qua thiên đỉnh tính từ công thức gần đúng nên có thể lệch một hai ngày so với niên giám; giờ trong mô hình là giờ mặt trời, lệch giờ đồng hồ ở Việt Nam từ vài phút đến khoảng 20 phút; mô hình chỉ tính nắng trực tiếp lên mặt tường, chưa tính cây, nhà bên cạnh, ánh sáng phản xạ hay bầu trời.
-->

Hình dung hai căn nhà giống hệt nhau, đặt hai bên một con đường chạy bắc nam. Căn bên trái quay mặt chính về phía đông, căn bên phải quay về phía tây. Chín giờ sáng, nhà bên trái đón nắng vào phòng khách. Bốn giờ chiều, nắng chuyển sang nhà bên phải và dội thẳng vào cửa kính. Chủ nhà bên phải nhiều khả năng sẽ bật máy lạnh sớm hơn hẳn. Chuyện ấy cho thấy một điều có thật: hướng nhà quyết định mặt nào bị nắng và vào giờ nào.

## Mặt trời tính được bằng ba con số

Vị trí mặt trời trên bầu trời phụ thuộc vào ba thứ. Thứ nhất là vĩ độ của nơi bạn đứng: Hà Nội ở khoảng 21° Bắc, TP.HCM ở khoảng 10,8° Bắc. Thứ hai là ngày trong năm, thể hiện bằng độ xích vĩ của mặt trời, tức góc giữa tia nắng và mặt phẳng xích đạo. Độ xích vĩ dao động từ khoảng -23,4° ở ngày 21/12 đến +23,4° ở ngày 21/6, và có công thức gần đúng quen dùng của Cooper (1969): 23,45° × sin[360° × (284 + n) ÷ 365], với n là số thứ tự ngày trong năm. Thứ ba là giờ, thể hiện bằng góc giờ, bằng 15° cho mỗi giờ tính từ giữa trưa.

Ba số ấy đưa vào một công thức cho độ cao mặt trời: sin(độ cao) = sin(vĩ độ) × sin(xích vĩ) + cos(vĩ độ) × cos(xích vĩ) × cos(góc giờ). Công thức này nằm trong các tài liệu tính năng lượng mặt trời như của pvlib và Sandia. Mô hình dưới đây dùng đúng công thức đó, rồi đổi sang hướng la bàn để vẽ mặt trời, mặt nhà bị nắng và cái bóng. Giờ trong mô hình là giờ mặt trời; ở Việt Nam nó lệch giờ đồng hồ từ vài phút đến khoảng 20 phút.

## Thử trên một ngôi nhà

Chọn thành phố, rồi chọn hướng của mặt chính nhà trong tám hướng. Kéo thanh tháng và thanh giờ. Đường chấm là quỹ đạo của mặt trời trong ngày đó, chấm đỏ là vị trí lúc này, mặt tường được tô màu nhấn khi có nắng rọi vào. Thanh "Mái đua" đổi độ vươn của mái ra khỏi tường.

<iframe src="/hinh/huong-nha-3d.html" title="Mô hình ba chiều một ngôi nhà một tầng đặt giữa la bàn: chọn Hà Nội hoặc TP.HCM, hướng mặt chính nhà, tháng, giờ và độ vươn của mái đua để thấy mặt trời ở đâu, nắng rọi vào mặt nhà nào và bóng mái đổ bao xa" loading="lazy" style="width:100%;height:720px;border:1px solid var(--line,#a8a498);border-radius:6px"></iframe>

## Hà Nội và TP.HCM không giống nhau

Thử đặt thanh tháng ở tháng 6 và thanh giờ ở 12:00, ở Hà Nội. Mặt trời cao khoảng 87,6° so với mặt đất, gần như thẳng đầu, hơi lệch về phía bắc. Bóng nhà gần như biến mất dưới chân. Sang tháng 12, trưa Hà Nội chỉ còn khoảng 45,6°. Ở TP.HCM, trưa tháng 12 là khoảng 55,8° và trưa tháng 6 khoảng 77,4°. Vĩ độ càng thấp thì mặt trời càng ít đổi độ cao giữa các mùa, và mùa nào cũng cao.

Mặt trời còn đi qua đỉnh đầu hai lần trong năm ở mỗi nơi, khi độ xích vĩ đúng bằng vĩ độ. Tính từ công thức, Hà Nội vào khoảng cuối tháng 5 và giữa tháng 7, TP.HCM vào khoảng 20 tháng 4 và 24 tháng 8, có thể lệch một hai ngày so với niên giám thiên văn. Giữa hai ngày ấy ở Hà Nội, mặt trời lúc trưa nằm về phía bắc của đầu bạn, nên mặt nam không được nắng, còn mặt bắc thì có.

## Mặt đông và mặt tây là hai mặt khó tính

Đặt mặt chính quay về phía tây, tháng 6, 15:00 ở Hà Nội. Mặt trời cao 48° và đứng ngay trước mặt tường. Mái đua 1,2 m che được 1,4 m phía dưới mép mái, nhưng cửa sổ vẫn nhận nắng trực tiếp tới 85%. Kéo giờ về 16:30 thì còn tệ hơn: nắng thấp chui xuống dưới mép mái và vào hết ô cửa, mái đua 1,2 m không còn tác dụng. Mặt đông chịu cảnh tương tự vào buổi sáng, chỉ khác là nắng sáng dễ chịu hơn nắng chiều vì cả ngôi nhà vừa trải qua một đêm mát.

Chuyện này nằm trong một nguyên tắc mà các sách khí hậu nhiệt đới hay nhắc. Dean Hawkes, trong *Tropical Sustainable Architecture* (Bay và Ong biên tập, 2006, tr. 31 đến 32), phân biệt môi trường khép kín, bỏ qua hướng, với môi trường chọn lọc, trong đó hướng nhà quan trọng và cửa sổ đặt theo từng hướng. Elias Salleh, cũng trong tuyển tập ấy (ch. 11), đo ở các hẻm phố Kuala Lumpur và thấy hẻm chạy bắc nam che nắng tốt nhất. Vì thế mặt tây thường phải được chắn bằng tường dày, ít cửa, hoặc một lớp vỏ thứ hai; bài [Chống nóng bằng vỏ nhà](/bai-viet/chong-nong-bang-vo-nha/) đi vào chi tiết các cách làm đó.

## Mặt nam và mặt bắc dễ che hơn

Cho mặt chính quay về hướng nam ở Hà Nội, mái đua 1,2 m. Trưa tháng 6, mặt trời ở phía bắc, mặt tường nam không có nắng. Trưa tháng 12, mặt trời ở phía nam, cao 45,7°, mái đua che 1,2 m dưới mép mái, và cửa sổ nhận 98% nắng trực tiếp. Cùng một mái đua che nắng hè và cho nắng đông vào, nhờ độ cao mặt trời đổi theo mùa. Hợp với mùa lạnh ở Hà Nội. Ở TP.HCM thì khác: trưa tháng 12 mặt trời cao hơn, nên cũng mái đua ấy chỉ còn 52% cửa sổ nhận nắng, mà thành phố này lại không có mùa lạnh rõ rệt để cần thứ nắng ấy.

Cách tính mái che ở đây dùng góc bóng đứng, còn gọi là profile angle: bóng của mái đua rơi xuống tường sâu bằng độ vươn nhân với tang độ cao mặt trời chia cho cos của góc lệch giữa tia nắng và pháp tuyến tường. Mô hình tính đúng như vậy.

## Điều mô hình chưa nói

Mô hình chỉ có nắng trực tiếp lên một ngôi nhà đứng giữa đất trống. Nhà bên cạnh, cây, mái nhà đối diện, bầu trời sáng và ánh sáng phản xạ từ tường hay mặt đường đều làm khác đi. Gió, đường vào, hướng nhìn, và chuyện khu đất của bạn quay mặt về đâu cũng quan trọng. Le Corbusier từng quay tường kính về phía nắng, rồi như Reyner Banham kể trong *The Architecture of the Well-tempered Environment* (1969, ch. 8), ở Cité de Refuge phải thêm cửa sổ mở được và brise-soleil. Hướng nhà tốt là hướng đã qua thử với cả nắng, gió và đất.

## Bài tập năm phút bằng la bàn điện thoại

Tối nay hoặc cuối tuần, đứng ở chỗ bạn ngồi nhiều nhất trong nhà. Mở la bàn điện thoại và ghi lại hướng của từng cửa sổ. Rồi chọn một thành phố, hướng và giờ trong mô hình khớp với những gì bạn ghi, và xem nắng có rọi vào đúng lúc bạn thấy nóng không. Nếu muốn biết ánh sáng nào đáng giữ lại trong nhà, đọc tiếp [Ánh sáng tốt không phải ánh sáng nhiều](/bai-viet/anh-sang-tot-khong-phai-anh-sang-nhieu/).

> **Lưu ý.** Các thông tin mình tra cứu trong sách và kèm với nội dung bàn luận cá nhân. Sơ đồ vẽ để minh họa ý tưởng, chỉ dùng để tham khảo.

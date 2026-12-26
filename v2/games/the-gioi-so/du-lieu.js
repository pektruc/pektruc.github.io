/* Nội dung chép từ lop-1/the-gioi-so (giáo án HKII tuần 1, tiết 19 "Khám phá thế giới số quanh em"). */
const DEV = {
  tv: { ten: 'Tivi thông minh', nho: 'tivi thông minh', gon: 'Tivi\nthông minh', y: 'Màn hình rất to, cả nhà cùng xem.', dung: 'Tivi thông minh để cả nhà cùng xem.',
    ta: ['Màn hình rất to, đặt ở phòng khách. Cả nhà cùng ngồi xem phim.', 'Buổi tối, ông bà, bố mẹ và em cùng xem hoạt hình trên màn hình lớn.'] },
  dt: { ten: 'Điện thoại thông minh', nho: 'điện thoại thông minh', gon: 'Điện thoại\nthông minh', y: 'Nhỏ gọn, bỏ vừa túi áo.', dung: 'Điện thoại giúp em gọi cho người ở xa.',
    ta: ['Nhỏ gọn, bỏ vừa túi áo. Em dùng để gọi điện cho ông bà.', 'Mẹ cầm gọn trong một bàn tay và áp vào tai để nghe, gọi.'] },
  tb: { ten: 'Máy tính bảng', nho: 'máy tính bảng', gon: 'Máy tính\nbảng', y: 'To như quyển vở, em cầm hai tay.', dung: 'Máy tính bảng giúp em học bài, vẽ tranh.',
    ta: ['To như quyển vở, nhỏ hơn tivi. Em chạm vào màn hình để học bài.', 'To hơn điện thoại. Em cầm bằng hai tay để học bài và vẽ tranh.'] },
  dh: { ten: 'Đồng hồ số', nho: 'đồng hồ số', gon: 'Đồng hồ\nsố', y: 'Có các con số cho em biết mấy giờ.', dung: 'Đồng hồ số giúp em biết giờ.',
    ta: ['Có các con số sáng lên, cho em biết mấy giờ.', 'Sáng dậy, em nhìn vào đây để biết đã đến giờ đi học chưa.'] }
};
const KHAC = { tl: 'tủ lạnh', q: 'quạt điện', nc: 'nồi cơm điện', den: 'đèn bàn' };
const TRAM = [
  { ten: 'Tìm trong nhà', huyHieu: 'Mắt tinh', tuong: '#ffe3a0', chan: '#e8a93c' },
  { ten: 'To hay nhỏ', huyHieu: 'Đo giỏi', tuong: '#c4ecd8', chan: '#56b88d' },
  { ten: 'Ai nhanh hơn', huyHieu: 'Tai thính', tuong: '#cfdeff', chan: '#7394e6' },
  { ten: 'Dùng đúng cách', huyHieu: 'Dùng máy giỏi', tuong: '#ffd3c7', chan: '#e88468' }
];
/* Trạm 4: tranh = khoá của cảnh trong game.js */
const SIT = [
  { ok: 1, tranh: 'hoiMe', t: 'Em hỏi mẹ trước khi dùng điện thoại.', vi: 'Phải rồi, em xin phép người lớn trước nhé!' },
  { ok: 1, tranh: 'ngoiXa', t: 'Em ngồi xa tivi, lưng thẳng.', vi: 'Ngồi xa màn hình thì mắt em đỡ mỏi.' },
  { ok: 1, tranh: 'goiOngBa', t: 'Em gọi điện hỏi thăm ông bà khi mẹ cho phép.', vi: 'Điện thoại giúp em nghe giọng ông bà ở xa.' },
  { ok: 1, tranh: 'tatTivi', t: 'Xem xong, em tắt tivi rồi cất điều khiển.', vi: 'Dùng xong thì tắt máy và cất gọn gàng.' },
  { ok: 0, tranh: 'demKhuya', t: 'Đêm khuya rồi, em vẫn ngồi xem tivi.', vi: 'Khuya rồi, em tắt tivi và đi ngủ thôi!' },
  { ok: 0, tranh: 'anCom', t: 'Em vừa ăn cơm vừa xem điện thoại.', vi: 'Lúc ăn cơm, em cất điện thoại đi nhé!' },
  { ok: 0, tranh: 'tayUot', t: 'Tay em còn ướt mà đã cầm máy tính bảng.', vi: 'Tay ướt dễ làm hỏng máy. Em lau khô tay trước nhé!' },
  { ok: 0, tranh: 'boNgu', t: 'Bố đang ngủ, em tự lấy điện thoại của bố.', vi: 'Em không tự lấy. Em chờ bố dậy rồi xin phép nhé!' }
];
const GHI_NHO = 'Thiết bị số giúp em học tập, giải trí, gọi điện và xem giờ. Em chỉ dùng khi người lớn cho phép.';

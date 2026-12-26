/* mau.js - bộ câu hỏi mẫu để dùng thử. Ô đúng ghi bằng số thứ tự trong dung. */
(function () {
  const tn = (h, da, dung = [0], gt = '', d = 1) => ({ k: 'tn', h, a: '', tg: 20, d, da: da.map(c => ({ c, a: '' })), dung: [].concat(dung), dau: false, gt });
  const ds = (h, dung, gt = '') => ({ k: 'ds', h, a: '', tg: 15, d: 1, da: [{ c: 'Đúng', a: '' }, { c: 'Sai', a: '' }], dung: [dung ? 0 : 1], dau: false, gt });
  const go = (h, da, dau = false, gt = '') => ({ k: 'go', h, a: '', tg: 40, d: 1, da: da.map(c => ({ c, a: '' })), dung: [], dau, gt });
  const xep = (h, da, gt = '') => ({ k: 'xep', h, a: '', tg: 40, d: 1, da: da.map(c => ({ c, a: '' })), dung: [], dau: false, gt });
  const ks = (h, da) => ({ k: 'ks', h, a: '', tg: 20, d: 0, da: da.map(c => ({ c, a: '' })), dung: [], dau: false, gt: '' });
  BC.MAU = [
    { ten: 'Máy tính quanh em', lop: 3, mon: 'Tin học', cau: [
      tn('Bộ phận nào dùng để gõ chữ?', ['Bàn phím', 'Màn hình', 'Loa', 'Thân máy']), tn('Bộ phận nào hiện hình ảnh và chữ?', ['Màn hình', 'Chuột', 'Bàn phím', 'Loa']), ds('Loa dùng để phát ra âm thanh.', true),
      tn('Đâu là thiết bị nhập?', ['Bàn phím', 'Chuột', 'Màn hình', 'Loa'], [0, 1], 'Bàn phím và chuột đưa thông tin vào máy.'), xep('Tắt máy tính theo thứ tự nào?', ['Lưu bài', 'Đóng phần mềm', 'Chọn Shut down', 'Chờ máy tắt hẳn']),
      ds('Có thể rút phích điện khi máy tính đang chạy.', false, 'Phải tắt máy bằng Shut down rồi mới rút điện.'), go('Thiết bị nhỏ, cầm trong tay, dùng để di chuyển con trỏ gọi là gì?', ['chuột', 'chuột máy tính', 'con chuột']), ks('Em thích phần nào nhất?', ['Gõ chữ', 'Vẽ tranh', 'Tìm thông tin', 'Trò chơi học tập'])] },
    { ten: 'Tính nhanh trong bảng', lop: 2, mon: 'Toán', cau: [
      tn('2 x 6 = ?', ['12', '10', '14', '8']), tn('5 x 4 = ?', ['20', '25', '15', '9']), tn('18 : 2 = ?', ['9', '8', '7', '16']), ds('35 : 5 = 7', true), go('27 + 15 = ?', ['42']), xep('Xếp từ bé đến lớn', ['19', '28', '46', '64']), ds('60 - 24 = 46', false, '60 - 24 = 36'), tn('Mỗi hộp có 5 cái bánh. 3 hộp có mấy cái bánh?', ['15', '8', '10', '20'], 0, '5 x 3 = 15', 2)] },
    { ten: 'An toàn trên mạng', lop: 4, mon: 'Tin học', cau: [
      ds('Em nên cho người lạ trên mạng biết địa chỉ nhà.', false, 'Địa chỉ nhà là thông tin cá nhân.'), tn('Đâu là thông tin cá nhân cần giữ kín?', ['Số điện thoại', 'Mật khẩu', 'Tên một loài hoa', 'Bảng cửu chương'], [0, 1]), tn('Thấy tin nhắn làm em sợ, em làm gì trước?', ['Báo cho bố mẹ hoặc thầy cô', 'Trả lời lại', 'Gửi cho các bạn', 'Giữ im lặng']),
      tn('Mật khẩu nào khó đoán nhất?', ['Me0-xanh*27', '123456', 'matkhau', '111111']), ds('Dùng máy chung xong, em nên đăng xuất tài khoản.', true), { k: 'mo', h: 'Em sẽ nhắc bạn điều gì khi dùng mạng?', a: '', tg: 60, d: 0, da: [], dung: [], dau: false, gt: '' }] }
  ];
})();

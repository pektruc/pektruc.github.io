/* 28 mẫu rô bốt chép từ game-chung/lap-rap-robot (khung 240 x 320, y hướng xuống).
 * Mảnh: [hình, x, y, rộng, cao, màu, trang trí?, góc xoay?]; decoys = mảnh thừa; extras = lò xo, thanh nối vẽ phía sau. */
(function () {
'use strict';
const YEL='#ffd23b',ORG='#ff9f1c',ORG2='#ff7a45',RED='#ff5a5a',RED2='#d23b3b',GRN='#7dc242',GRN2='#3f9a2e',
      BLU='#3b7dd8',BLU2='#2c5aa0',CYA='#38bdf8',GRY='#b7c0cc',PUR='#a78bfa',PUR2='#7c3aed',
      PNK='#f78fb3',TEA='#2dd4bf',TEA2='#14b8a6',SAL='#f2909a';

const R1=[
 {name:'Rô Bốt Vuông', parts:[
   ['square',80,24,80,76,YEL,'happy'],
   ['rect',64,108,112,104,BLU],
   ['rect',30,116,28,76,RED],['rect',182,116,28,76,RED],
   ['rect',86,216,28,64,GRN],['rect',126,216,28,64,GRN]]},

 {name:'Rô Bốt Mũ Nhọn', parts:[
   ['triangle',84,2,72,42,RED],
   ['square',80,42,80,70,ORG,'happy'],
   ['rect',68,118,104,96,GRN],
   ['circle',100,142,40,40,YEL],
   ['rect',86,218,28,62,BLU],['rect',126,218,28,62,BLU]]},

 {name:'Rô Bốt Tròn Xoe', parts:[
   ['circle',78,14,84,84,PNK,'happy'],
   ['circle',58,102,124,124,PUR],
   ['circle',22,138,36,36,YEL],['circle',182,138,36,36,YEL],
   ['rect',88,222,26,58,PUR2],['rect',126,222,26,58,PUR2]]},

 {name:'Rô Bốt Bánh Xe', extras:[['bar',120,34,120,24,4,'#8892a3']], parts:[
   ['circle',108,4,24,24,RED],
   ['square',82,34,76,66,CYA,'happy'],
   ['rect',58,108,124,104,BLU2],
   ['circle',62,206,52,52,GRY],['circle',126,206,52,52,GRY]]},

 {name:'Rô Bốt Tai Mèo', parts:[
   ['triangle',80,8,34,34,ORG],['triangle',126,8,34,34,ORG],
   ['square',78,36,84,74,YEL,'happy'],
   ['square',72,118,96,96,ORG],
   ['rect',90,218,24,58,YEL],['rect',126,218,24,58,YEL]]},

 {name:'Rô Bốt Chân Nhọn', parts:[
   ['square',82,22,76,72,GRN,'tri'],
   ['rect',66,102,108,108,TEA],
   ['circle',100,130,40,40,YEL],
   ['rect',34,110,26,74,GRN],['rect',180,110,26,74,GRN],
   ['triangle',80,214,36,40,RED],['triangle',124,214,36,40,RED]]},
];

const R3=[
 {name:'Rô Bốt Xanh Lá', parts:[
   ['square',80,16,80,78,GRN,'tri'],
   ['rect',70,104,100,108,GRN],
   ['circle',100,128,20,20,GRN2],['circle',100,166,20,20,GRN2],
   ['rect',40,112,26,78,GRN],['rect',174,112,26,78,GRN],
   ['rect',88,214,24,66,GRN],['rect',128,214,24,66,GRN]]},

 {name:'Rô Bốt Ăng-ten', parts:[
   ['triangle',78,4,22,22,ORG],['triangle',140,4,22,22,ORG],
   ['square',82,22,76,72,YEL,'happy'],
   ['rect',70,102,100,96,BLU],
   ['circle',106,120,18,18,YEL],['circle',106,150,18,18,YEL],
   ['triangle',30,120,36,36,RED,null,-90],['triangle',174,120,36,36,RED,null,90],
   ['rect',88,200,22,58,YEL],['rect',130,200,22,58,YEL],
   ['circle',84,254,26,22,RED],['circle',126,254,26,22,RED]]},

 {name:'Rô Bốt Cổ Điển', parts:[
   ['rect',82,26,76,58,YEL,'happy'],
   ['square',72,92,96,96,BLU],
   ['circle',104,120,32,32,YEL],
   ['rect',44,100,26,70,RED],['rect',170,100,26,70,RED],
   ['rect',88,190,24,64,GRN],['rect',128,190,24,64,GRN],
   ['semicircle',82,250,32,16,RED],['semicircle',126,250,32,16,RED]]},

 {name:'Rô Bốt Xanh Dương', parts:[
   ['circle',114,2,16,16,RED],
   ['square',84,20,72,66,CYA,'happy'],
   ['circle',74,46,16,16,BLU2],['circle',150,46,16,16,BLU2],
   ['rect',74,96,92,100,BLU2],
   ['circle',100,120,40,40,CYA],
   ['rect',46,104,24,72,CYA],['rect',170,104,24,72,CYA],
   ['rect',88,198,24,60,BLU2],['rect',128,198,24,60,BLU2]]},

 {name:'Rô Bốt Hồng', parts:[
   ['circle',116,4,14,14,PNK],
   ['square',84,18,72,70,PNK,'happy'],
   ['rect',74,98,92,104,PNK],
   ['semicircle',88,108,64,28,YEL],
   ['circle',104,146,18,18,ORG],
   ['rect',46,106,24,70,PNK],['rect',170,106,24,70,PNK],
   ['rect',88,204,24,58,PNK],['rect',128,204,24,58,PNK],
   ['semicircle',84,256,30,16,YEL],['semicircle',126,256,30,16,YEL]]},

 {name:'Rô Bốt Vàng (Mẫu 2)', parts:[
   ['triangle',60,8,26,26,RED],['triangle',154,8,26,26,RED],
   ['square',80,22,80,72,YEL,'happy'],
   ['square',66,104,108,104,YEL],
   ['semicircle',86,112,68,34,ORG],
   ['circle',90,158,16,16,ORG],['circle',112,158,16,16,ORG],['circle',134,158,16,16,ORG],
   ['rect',40,116,22,70,GRY],['rect',178,116,22,70,GRY],
   ['rect',88,210,22,58,GRY],['rect',130,210,22,58,GRY],
   ['circle',84,262,26,24,RED],['circle',126,262,26,24,RED]]},

 {name:'Rô Bốt Tròn', extras:[['spring',112,20,112,4,GRN]], parts:[
   ['circle',105,2,14,14,RED],
   ['square',80,18,80,72,YEL,'eyesBig'],
   ['square',76,100,88,86,YEL],
   ['circle',108,128,32,32,RED],
   ['rect',42,110,30,16,TEA,null,-18],['rect',168,110,30,16,TEA,null,18],
   ['circle',28,128,24,24,YEL],['circle',188,128,24,24,YEL],
   ['rect',88,186,22,58,TEA],['rect',130,186,22,58,TEA],
   ['semicircle',82,242,30,16,RED],['semicircle',126,242,30,16,RED]]},

 {name:'Rô Bốt Ăng-ten Xoắn', extras:[['spring',96,42,80,8,ORG],['spring',144,42,160,8,ORG]], parts:[
   ['circle',73,2,14,14,RED],['circle',153,2,14,14,RED],
   ['rect',56,52,16,26,ORG],['rect',168,52,16,26,ORG],
   ['rect',76,34,88,54,YEL,'eyesBig'],
   ['square',78,104,84,92,PUR],
   ['triangle',98,120,44,44,PNK],
   ['rect',44,112,30,14,PUR,null,-18],['rect',166,112,30,14,PUR,null,18],
   ['circle',28,126,26,26,ORG],['circle',186,126,26,26,ORG],
   ['rect',90,196,20,44,PUR],['rect',130,196,20,44,PUR],
   ['triangle',80,236,32,24,ORG],['triangle',128,236,32,24,ORG]]},

 {name:'Rô Bốt Bàn Phím', extras:[['bar',74,46,54,42,4,'#3aa39a'],['bar',166,42,186,46,4,'#3aa39a']], parts:[
   ['circle',40,34,16,16,RED],['circle',184,34,16,16,RED],
   ['rect',78,28,84,50,TEA,'happy'],
   ['rect',72,92,96,96,BLU,'grid'],
   ['rect',46,100,24,70,TEA],['rect',170,100,24,70,TEA],
   ['rect',88,188,24,58,BLU2],['rect',128,188,24,58,BLU2],
   ['circle',84,242,26,20,RED],['circle',124,242,26,20,RED]]},

 {name:'Rô Bốt Mắt Cam', extras:[['spring',112,22,112,6,TEA]], parts:[
   ['circle',105,2,14,14,ORG],
   ['square',82,18,76,64,TEA,'happy'],
   ['square',76,96,88,92,TEA],
   ['rect',88,110,64,16,'#eef2f8'],
   ['circle',94,150,16,16,YEL],['circle',114,150,16,16,YEL],['circle',134,150,16,16,YEL],
   ['rect',44,104,26,72,TEA],['rect',170,104,26,72,TEA],
   ['rect',88,188,24,58,TEA2],['rect',128,188,24,58,TEA2],
   ['semicircle',84,244,30,16,ORG],['semicircle',126,244,30,16,ORG]]},
];

const R4=[
 {name:'Rô Bốt Ngôi Sao', parts:[
   ['triangle',92,2,16,18,ORG],['triangle',132,2,16,18,ORG],
   ['rect',80,20,80,58,ORG,'happy'],
   ['rect',72,86,96,104,BLU],
   ['circle',96,114,48,48,ORG],
   ['star',104,122,32,32,RED],
   ['circle',84,94,12,12,YEL],['circle',144,94,12,12,YEL],
   ['rect',44,94,26,64,RED],['rect',170,94,26,64,RED],
   ['circle',40,150,24,20,ORG],['circle',176,150,24,20,ORG],
   ['rect',90,192,22,56,GRN],['rect',128,192,22,56,GRN],
   ['semicircle',84,244,30,16,RED],['semicircle',126,244,30,16,RED]],
   decoys:[['hexagon',36,PUR],['star',34,GRN]]},

 {name:'Rô Bốt Lục Giác Vàng', parts:[
   ['square',84,24,72,64,CYA,'tri'],
   ['rect',26,60,62,20,BLU,null,-24],['rect',152,60,62,20,BLU,null,24],
   ['square',78,92,84,84,ORG],
   ['hexagon',90,104,26,26,BLU],['hexagon',122,104,26,26,BLU],
   ['hexagon',105,140,28,28,BLU2],
   ['rect',92,178,22,60,BLU],['rect',126,178,22,60,BLU],
   ['rect',86,236,30,14,BLU2],['rect',124,236,30,14,BLU2]],
   decoys:[['star',34,RED],['circle',30,YEL]]},

 {name:'Rô Bốt Lục Giác Cam', parts:[
   ['square',84,22,72,62,ORG2,'tri'],
   ['hexagon',108,38,24,24,BLU],
   ['rect',30,96,60,18,BLU,null,-20],['rect',150,96,60,18,BLU,null,20],
   ['square',80,92,80,80,ORG2],
   ['hexagon',106,108,28,28,BLU],
   ['circle',110,150,20,20,YEL],
   ['rect',92,174,22,58,BLU],['rect',126,174,22,58,BLU],
   ['rect',86,230,30,14,BLU2],['rect',124,230,30,14,BLU2]],
   decoys:[['star',34,GRN],['circle',28,RED]]},

 {name:'Rô Bốt Tím', parts:[
   ['circle',116,2,14,14,PUR],
   ['square',84,18,72,60,PUR,'happy'],
   ['hexagon',66,36,20,20,PUR2],['hexagon',154,36,20,20,PUR2],
   ['rect',74,86,92,100,PUR2],
   ['star',100,104,40,40,YEL],
   ['circle',90,150,16,16,PUR],['circle',134,150,16,16,PUR],
   ['rect',46,94,24,66,PUR],['rect',170,94,24,66,PUR],
   ['rect',88,188,24,58,PUR2],['rect',128,188,24,58,PUR2]],
   decoys:[['hexagon',32,ORG],['circle',28,GRN]]},

 {name:'Rô Bốt Đỏ Bánh Răng', parts:[
   ['triangle',92,4,16,18,RED],['triangle',132,4,16,18,RED],
   ['rect',80,22,80,56,RED,'happy'],
   ['square',78,86,84,84,RED2],
   ['star',96,98,44,44,YEL],
   ['circle',52,110,26,26,ORG],['circle',162,110,26,26,ORG],
   ['rect',44,96,22,64,RED],['rect',174,96,22,64,RED],
   ['rect',90,170,22,58,RED2],['rect',128,170,22,58,RED2],
   ['semicircle',84,222,30,16,ORG],['semicircle',126,222,30,16,ORG]],
   decoys:[['hexagon',32,PUR],['star',34,BLU]]},

 {name:'Rô Bốt Ngọc Bích', parts:[
   ['hexagon',108,2,24,20,TEA2],
   ['square',84,20,72,64,TEA,'happy'],
   ['rect',74,90,92,98,TEA2],
   ['star',98,102,44,44,YEL],
   ['hexagon',94,150,24,22,TEA],['hexagon',122,150,24,22,TEA],
   ['rect',46,98,24,66,TEA],['rect',170,98,24,66,TEA],
   ['rect',88,190,24,58,TEA2],['rect',128,190,24,58,TEA2],
   ['circle',84,244,26,22,YEL],['circle',126,244,26,22,YEL]],
   decoys:[['triangle',34,RED],['circle',28,PNK]]},

 {name:'Rô Bốt Đồng Hồ', extras:[['spring',96,44,74,8,GRN],['spring',144,44,166,8,GRN]], parts:[
   ['circle',67,2,14,14,RED],['circle',159,2,14,14,RED],
   ['rect',54,52,18,30,GRN],['rect',168,52,18,30,GRN],
   ['rect',74,36,92,64,YEL,'eyesBig'],
   ['square',74,118,92,86,SAL],
   ['circle',95,130,50,50,'#ffffff','gauge'],
   ['rect',36,120,34,16,BLU,null,-22],['rect',170,120,34,16,BLU,null,22],
   ['circle',24,140,24,24,GRY],['circle',192,140,24,24,GRY],
   ['rect',86,206,20,58,GRN],['rect',134,206,20,58,GRN],
   ['semicircle',78,262,32,16,SAL],['semicircle',130,262,32,16,SAL]],
   decoys:[['hexagon',30,PUR],['star',32,BLU]]},

 {name:'Rô Bốt Phi Hành Gia', extras:[['spring',96,42,80,8,TEA],['spring',144,42,160,8,TEA]], parts:[
   ['circle',73,2,14,14,RED],['circle',153,2,14,14,RED],
   ['rect',56,52,16,26,ORG],['rect',168,52,16,26,ORG],
   ['rect',76,34,88,54,YEL,'eyesBig'],
   ['square',78,104,84,92,BLU2],
   ['star',96,116,46,46,PNK],
   ['rect',44,112,30,14,PUR,null,-18],['rect',166,112,30,14,PUR,null,18],
   ['hexagon',26,124,28,28,ORG],['hexagon',186,124,28,28,ORG],
   ['rect',90,196,20,44,PUR],['rect',130,196,20,44,PUR],
   ['triangle',80,236,32,24,YEL],['triangle',128,236,32,24,YEL]],
   decoys:[['star',32,GRN],['circle',26,RED]]},

 {name:'Rô Bốt Nút Bấm', extras:[['spring',112,20,112,4,RED]], parts:[
   ['circle',105,2,14,14,RED],
   ['square',84,18,72,60,BLU,'eyesBig'],
   ['square',74,92,92,92,BLU,'grid'],
   ['rect',44,100,26,60,BLU,null,-12],['rect',170,100,26,60,BLU,null,12],
   ['circle',30,150,24,24,ORG],['circle',192,150,24,24,ORG],
   ['rect',88,184,24,54,BLU2],['rect',128,184,24,54,BLU2],
   ['semicircle',82,238,32,16,ORG],['semicircle',126,238,32,16,ORG]],
   decoys:[['star',30,YEL],['hexagon',28,GRN]]},

 {name:'Rô Bốt Cuộn Lò Xo', extras:[['spring',70,120,32,150,YEL],['spring',170,120,208,150,YEL]], parts:[
   ['circle',82,14,76,64,ORG,'eyesBig'],
   ['square',76,92,88,92,RED2],
   ['circle',94,116,52,52,'#eef2f8','gear'],
   ['circle',96,160,14,14,YEL],['circle',118,160,14,14,YEL],['circle',140,160,14,14,YEL],
   ['circle',20,140,24,24,ORG],['circle',196,140,24,24,ORG],
   ['rect',90,184,22,54,RED2],['rect',128,184,22,54,RED2],
   ['semicircle',84,238,30,16,ORG],['semicircle',126,238,30,16,ORG]],
   decoys:[['hexagon',28,BLU],['star',30,GRN]]},

 {name:'Rô Bốt Bánh Xe', extras:[['bar',86,24,72,14,3,'#c05a8a'],['bar',154,24,168,14,3,'#c05a8a']], parts:[
   ['circle',65,6,14,14,RED],['circle',161,6,14,14,RED],
   ['rect',80,22,80,54,PNK,'happy'],
   ['square',78,90,84,84,PUR],
   ['circle',96,108,48,48,'#f6e6f2','gear'],
   ['rect',44,100,28,16,PNK,null,-18],['rect',168,100,28,16,PNK,null,18],
   ['circle',30,114,22,22,RED],['circle',188,114,22,22,RED],
   ['circle',78,182,84,30,PNK],
   ['circle',108,200,24,24,PUR]],
   decoys:[['triangle',30,YEL],['star',30,TEA]]},

 {name:'Rô Bốt Xanh Bánh Răng', extras:[['bar',62,38,48,38,4,'#2e857c'],['bar',178,38,192,38,4,'#2e857c']], parts:[
   ['circle',44,30,16,16,RED],['circle',180,30,16,16,RED],
   ['rect',78,26,84,46,TEA2,'happy'],
   ['square',74,86,92,96,TEA],
   ['circle',90,100,44,44,'#eef7f6','gear'],
   ['circle',98,152,14,14,RED],['circle',126,152,14,14,RED],
   ['rect',46,94,24,66,TEA2],['rect',170,94,24,66,TEA2],
   ['rect',88,182,24,56,TEA2],['rect',128,182,24,56,TEA2],
   ['circle',84,236,26,20,RED],['circle',124,236,26,20,RED]],
   decoys:[['hexagon',28,PUR],['star',30,YEL]]},
];
window.MAU_ROBOT = { 1: R1, 3: R3, 4: R4 };
window.MAU_TUDO = [YEL, ORG, RED, GRN, BLU, CYA, PUR, PNK, TEA, GRY, '#2b2f45', '#ffffff'];
})();

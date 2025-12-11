/*
  # Insert All Turkey Districts

  This migration inserts all districts (ilçeler) for all 81 provinces in Turkey.
  Total: 973 districts across all provinces.
*/

-- Adana (01) - 15 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(1, 1, 'Aladağ'), (2, 1, 'Ceyhan'), (3, 1, 'Çukurova'), (4, 1, 'Feke'), (5, 1, 'İmamoğlu'),
(6, 1, 'Karaisalı'), (7, 1, 'Karataş'), (8, 1, 'Kozan'), (9, 1, 'Pozantı'), (10, 1, 'Saimbeyli'),
(11, 1, 'Sarıçam'), (12, 1, 'Seyhan'), (13, 1, 'Tufanbeyli'), (14, 1, 'Yumurtalık'), (15, 1, 'Yüreğir');

-- Adıyaman (02) - 9 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(16, 2, 'Besni'), (17, 2, 'Çelikhan'), (18, 2, 'Gerger'), (19, 2, 'Gölbaşı'), (20, 2, 'Kahta'),
(21, 2, 'Merkez'), (22, 2, 'Samsat'), (23, 2, 'Sincik'), (24, 2, 'Tut');

-- Afyonkarahisar (03) - 18 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(25, 3, 'Başmakçı'), (26, 3, 'Bayat'), (27, 3, 'Bolvadin'), (28, 3, 'Çay'), (29, 3, 'Çobanlar'),
(30, 3, 'Dazkırı'), (31, 3, 'Dinar'), (32, 3, 'Emirdağ'), (33, 3, 'Evciler'), (34, 3, 'Hocalar'),
(35, 3, 'İhsaniye'), (36, 3, 'İscehisar'), (37, 3, 'Kızılören'), (38, 3, 'Merkez'), (39, 3, 'Sandıklı'),
(40, 3, 'Sinanpaşa'), (41, 3, 'Sultandağı'), (42, 3, 'Şuhut');

-- Ağrı (04) - 8 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(43, 4, 'Diyadin'), (44, 4, 'Doğubayazıt'), (45, 4, 'Eleşkirt'), (46, 4, 'Hamur'), (47, 4, 'Merkez'),
(48, 4, 'Patnos'), (49, 4, 'Taşlıçay'), (50, 4, 'Tutak');

-- Amasya (05) - 7 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(51, 5, 'Göynücek'), (52, 5, 'Gümüşhacıköy'), (53, 5, 'Hamamözü'), (54, 5, 'Merkez'), (55, 5, 'Merzifon'),
(56, 5, 'Suluova'), (57, 5, 'Taşova');

-- Ankara (06) - 25 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(58, 6, 'Akyurt'), (59, 6, 'Altındağ'), (60, 6, 'Ayaş'), (61, 6, 'Bala'), (62, 6, 'Beypazarı'),
(63, 6, 'Çamlıdere'), (64, 6, 'Çankaya'), (65, 6, 'Çubuk'), (66, 6, 'Elmadağ'), (67, 6, 'Etimesgut'),
(68, 6, 'Evren'), (69, 6, 'Gölbaşı'), (70, 6, 'Güdül'), (71, 6, 'Haymana'), (72, 6, 'Kahramankazan'),
(73, 6, 'Kalecik'), (74, 6, 'Keçiören'), (75, 6, 'Kızılcahamam'), (76, 6, 'Mamak'), (77, 6, 'Nallıhan'),
(78, 6, 'Polatlı'), (79, 6, 'Pursaklar'), (80, 6, 'Sincan'), (81, 6, 'Şereflikoçhisar'), (82, 6, 'Yenimahalle');

-- Antalya (07) - 19 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(83, 7, 'Akseki'), (84, 7, 'Aksu'), (85, 7, 'Alanya'), (86, 7, 'Demre'), (87, 7, 'Döşemealtı'),
(88, 7, 'Elmalı'), (89, 7, 'Finike'), (90, 7, 'Gazipaşa'), (91, 7, 'Gündoğmuş'), (92, 7, 'İbradı'),
(93, 7, 'Kaş'), (94, 7, 'Kemer'), (95, 7, 'Kepez'), (96, 7, 'Konyaaltı'), (97, 7, 'Korkuteli'),
(98, 7, 'Kumluca'), (99, 7, 'Manavgat'), (100, 7, 'Muratpaşa'), (101, 7, 'Serik');

-- Artvin (08) - 8 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(102, 8, 'Ardanuç'), (103, 8, 'Arhavi'), (104, 8, 'Borçka'), (105, 8, 'Hopa'), (106, 8, 'Merkez'),
(107, 8, 'Murgul'), (108, 8, 'Şavşat'), (109, 8, 'Yusufeli');

-- Aydın (09) - 17 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(110, 9, 'Bozdoğan'), (111, 9, 'Buharkent'), (112, 9, 'Çine'), (113, 9, 'Didim'), (114, 9, 'Efeler'),
(115, 9, 'Germencik'), (116, 9, 'İncirliova'), (117, 9, 'Karacasu'), (118, 9, 'Karpuzlu'), (119, 9, 'Koçarlı'),
(120, 9, 'Köşk'), (121, 9, 'Kuşadası'), (122, 9, 'Kuyucak'), (123, 9, 'Nazilli'), (124, 9, 'Söke'),
(125, 9, 'Sultanhisar'), (126, 9, 'Yenipazar');

-- Balıkesir (10) - 20 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(127, 10, 'Altıeylül'), (128, 10, 'Ayvalık'), (129, 10, 'Balya'), (130, 10, 'Bandırma'), (131, 10, 'Bigadiç'),
(132, 10, 'Burhaniye'), (133, 10, 'Dursunbey'), (134, 10, 'Edremit'), (135, 10, 'Erdek'), (136, 10, 'Gömeç'),
(137, 10, 'Gönen'), (138, 10, 'Havran'), (139, 10, 'İvrindi'), (140, 10, 'Karesi'), (141, 10, 'Kepsut'),
(142, 10, 'Manyas'), (143, 10, 'Marmara'), (144, 10, 'Savaştepe'), (145, 10, 'Sındırgı'), (146, 10, 'Susurluk');

-- Bilecik (11) - 8 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(147, 11, 'Bozüyük'), (148, 11, 'Gölpazarı'), (149, 11, 'İnhisar'), (150, 11, 'Merkez'), (151, 11, 'Osmaneli'),
(152, 11, 'Pazaryeri'), (153, 11, 'Söğüt'), (154, 11, 'Yenipazar');

-- Bingöl (12) - 8 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(155, 12, 'Adaklı'), (156, 12, 'Genç'), (157, 12, 'Karlıova'), (158, 12, 'Kiğı'), (159, 12, 'Merkez'),
(160, 12, 'Solhan'), (161, 12, 'Yayladere'), (162, 12, 'Yedisu');

-- Bitlis (13) - 7 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(163, 13, 'Adilcevaz'), (164, 13, 'Ahlat'), (165, 13, 'Güroymak'), (166, 13, 'Hizan'), (167, 13, 'Merkez'),
(168, 13, 'Mutki'), (169, 13, 'Tatvan');

-- Bolu (14) - 9 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(170, 14, 'Dörtdivan'), (171, 14, 'Gerede'), (172, 14, 'Göynük'), (173, 14, 'Kıbrıscık'), (174, 14, 'Mengen'),
(175, 14, 'Merkez'), (176, 14, 'Mudurnu'), (177, 14, 'Seben'), (178, 14, 'Yeniçağa');

-- Burdur (15) - 11 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(179, 15, 'Ağlasun'), (180, 15, 'Altınyayla'), (181, 15, 'Bucak'), (182, 15, 'Çavdır'), (183, 15, 'Çeltikçi'),
(184, 15, 'Gölhisar'), (185, 15, 'Karamanlı'), (186, 15, 'Kemer'), (187, 15, 'Merkez'), (188, 15, 'Tefenni'),
(189, 15, 'Yeşilova');

-- Bursa (16) - 17 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(190, 16, 'Büyükorhan'), (191, 16, 'Gemlik'), (192, 16, 'Gürsu'), (193, 16, 'Harmancık'), (194, 16, 'İnegöl'),
(195, 16, 'İznik'), (196, 16, 'Karacabey'), (197, 16, 'Keles'), (198, 16, 'Kestel'), (199, 16, 'Mudanya'),
(200, 16, 'Mustafakemalpaşa'), (201, 16, 'Nilüfer'), (202, 16, 'Orhaneli'), (203, 16, 'Orhangazi'), (204, 16, 'Osmangazi'),
(205, 16, 'Yenişehir'), (206, 16, 'Yıldırım');

-- Çanakkale (17) - 12 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(207, 17, 'Ayvacık'), (208, 17, 'Bayramiç'), (209, 17, 'Biga'), (210, 17, 'Bozcaada'), (211, 17, 'Çan'),
(212, 17, 'Eceabat'), (213, 17, 'Ezine'), (214, 17, 'Gelibolu'), (215, 17, 'Gökçeada'), (216, 17, 'Lapseki'),
(217, 17, 'Merkez'), (218, 17, 'Yenice');

-- Çankırı (18) - 12 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(219, 18, 'Atkaracalar'), (220, 18, 'Bayramören'), (221, 18, 'Çerkeş'), (222, 18, 'Eldivan'), (223, 18, 'Ilgaz'),
(224, 18, 'Kızılırmak'), (225, 18, 'Korgun'), (226, 18, 'Kurşunlu'), (227, 18, 'Merkez'), (228, 18, 'Orta'),
(229, 18, 'Şabanözü'), (230, 18, 'Yapraklı');

-- Çorum (19) - 14 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(231, 19, 'Alaca'), (232, 19, 'Bayat'), (233, 19, 'Boğazkale'), (234, 19, 'Dodurga'), (235, 19, 'İskilip'),
(236, 19, 'Kargı'), (237, 19, 'Laçin'), (238, 19, 'Mecitözü'), (239, 19, 'Merkez'), (240, 19, 'Oğuzlar'),
(241, 19, 'Ortaköy'), (242, 19, 'Osmancık'), (243, 19, 'Sungurlu'), (244, 19, 'Uğurludağ');

-- Denizli (20) - 19 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(245, 20, 'Acıpayam'), (246, 20, 'Babadağ'), (247, 20, 'Baklan'), (248, 20, 'Bekilli'), (249, 20, 'Beyağaç'),
(250, 20, 'Bozkurt'), (251, 20, 'Buldan'), (252, 20, 'Çal'), (253, 20, 'Çameli'), (254, 20, 'Çardak'),
(255, 20, 'Çivril'), (256, 20, 'Güney'), (257, 20, 'Honaz'), (258, 20, 'Kale'), (259, 20, 'Merkezefendi'),
(260, 20, 'Pamukkale'), (261, 20, 'Sarayköy'), (262, 20, 'Serinhisar'), (263, 20, 'Tavas');

-- Diyarbakır (21) - 17 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(264, 21, 'Bağlar'), (265, 21, 'Bismil'), (266, 21, 'Çermik'), (267, 21, 'Çınar'), (268, 21, 'Çüngüş'),
(269, 21, 'Dicle'), (270, 21, 'Eğil'), (271, 21, 'Ergani'), (272, 21, 'Hani'), (273, 21, 'Hazro'),
(274, 21, 'Kayapınar'), (275, 21, 'Kocaköy'), (276, 21, 'Kulp'), (277, 21, 'Lice'), (278, 21, 'Silvan'),
(279, 21, 'Sur'), (280, 21, 'Yenişehir');

-- Edirne (22) - 9 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(281, 22, 'Enez'), (282, 22, 'Havsa'), (283, 22, 'İpsala'), (284, 22, 'Keşan'), (285, 22, 'Lalapaşa'),
(286, 22, 'Meriç'), (287, 22, 'Merkez'), (288, 22, 'Süloğlu'), (289, 22, 'Uzunköprü');

-- Elazığ (23) - 11 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(290, 23, 'Ağın'), (291, 23, 'Alacakaya'), (292, 23, 'Arıcak'), (293, 23, 'Baskil'), (294, 23, 'Karakoçan'),
(295, 23, 'Keban'), (296, 23, 'Kovancılar'), (297, 23, 'Maden'), (298, 23, 'Merkez'), (299, 23, 'Palu'),
(300, 23, 'Sivrice');

-- Erzincan (24) - 9 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(301, 24, 'Çayırlı'), (302, 24, 'İliç'), (303, 24, 'Kemah'), (304, 24, 'Kemaliye'), (305, 24, 'Merkez'),
(306, 24, 'Otlukbeli'), (307, 24, 'Refahiye'), (308, 24, 'Tercan'), (309, 24, 'Üzümlü');

-- Erzurum (25) - 20 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(310, 25, 'Aşkale'), (311, 25, 'Aziziye'), (312, 25, 'Çat'), (313, 25, 'Hınıs'), (314, 25, 'Horasan'),
(315, 25, 'İspir'), (316, 25, 'Karaçoban'), (317, 25, 'Karayazı'), (318, 25, 'Köprüköy'), (319, 25, 'Narman'),
(320, 25, 'Oltu'), (321, 25, 'Olur'), (322, 25, 'Palandöken'), (323, 25, 'Pasinler'), (324, 25, 'Pazaryolu'),
(325, 25, 'Şenkaya'), (326, 25, 'Tekman'), (327, 25, 'Tortum'), (328, 25, 'Uzundere'), (329, 25, 'Yakutiye');

-- Eskişehir (26) - 14 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(330, 26, 'Alpu'), (331, 26, 'Beylikova'), (332, 26, 'Çifteler'), (333, 26, 'Günyüzü'), (334, 26, 'Han'),
(335, 26, 'İnönü'), (336, 26, 'Mahmudiye'), (337, 26, 'Mihalgazi'), (338, 26, 'Mihalıççık'), (339, 26, 'Odunpazarı'),
(340, 26, 'Sarıcakaya'), (341, 26, 'Seyitgazi'), (342, 26, 'Sivrihisar'), (343, 26, 'Tepebaşı');

-- Gaziantep (27) - 9 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(344, 27, 'Araban'), (345, 27, 'İslahiye'), (346, 27, 'Karkamış'), (347, 27, 'Nizip'), (348, 27, 'Nurdağı'),
(349, 27, 'Oğuzeli'), (350, 27, 'Şahinbey'), (351, 27, 'Şehitkamil'), (352, 27, 'Yavuzeli');

-- Giresun (28) - 16 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(353, 28, 'Alucra'), (354, 28, 'Bulancak'), (355, 28, 'Çamoluk'), (356, 28, 'Çanakçı'), (357, 28, 'Dereli'),
(358, 28, 'Doğankent'), (359, 28, 'Espiye'), (360, 28, 'Eynesil'), (361, 28, 'Görele'), (362, 28, 'Güce'),
(363, 28, 'Keşap'), (364, 28, 'Merkez'), (365, 28, 'Piraziz'), (366, 28, 'Şebinkarahisar'), (367, 28, 'Tirebolu'),
(368, 28, 'Yağlıdere');

-- Gümüşhane (29) - 6 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(369, 29, 'Kelkit'), (370, 29, 'Köse'), (371, 29, 'Kürtün'), (372, 29, 'Merkez'), (373, 29, 'Şiran'),
(374, 29, 'Torul');

-- Hakkari (30) - 4 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(375, 30, 'Çukurca'), (376, 30, 'Merkez'), (377, 30, 'Şemdinli'), (378, 30, 'Yüksekova');

-- Hatay (31) - 15 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(379, 31, 'Altınözü'), (380, 31, 'Antakya'), (381, 31, 'Arsuz'), (382, 31, 'Belen'), (383, 31, 'Defne'),
(384, 31, 'Dörtyol'), (385, 31, 'Erzin'), (386, 31, 'Hassa'), (387, 31, 'İskenderun'), (388, 31, 'Kırıkhan'),
(389, 31, 'Kumlu'), (390, 31, 'Payas'), (391, 31, 'Reyhanlı'), (392, 31, 'Samandağ'), (393, 31, 'Yayladağı');

-- Isparta (32) - 13 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(394, 32, 'Aksu'), (395, 32, 'Atabey'), (396, 32, 'Eğirdir'), (397, 32, 'Gelendost'), (398, 32, 'Gönen'),
(399, 32, 'Keçiborlu'), (400, 32, 'Merkez'), (401, 32, 'Senirkent'), (402, 32, 'Sütçüler'), (403, 32, 'Şarkikaraağaç'),
(404, 32, 'Uluborlu'), (405, 32, 'Yalvaç'), (406, 32, 'Yenişarbademli');

-- Mersin (33) - 13 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(407, 33, 'Akdeniz'), (408, 33, 'Anamur'), (409, 33, 'Aydıncık'), (410, 33, 'Bozyazı'), (411, 33, 'Çamlıyayla'),
(412, 33, 'Erdemli'), (413, 33, 'Gülnar'), (414, 33, 'Mezitli'), (415, 33, 'Mut'), (416, 33, 'Silifke'),
(417, 33, 'Tarsus'), (418, 33, 'Toroslar'), (419, 33, 'Yenişehir');

-- İstanbul (34) - 39 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(420, 34, 'Adalar'), (421, 34, 'Arnavutköy'), (422, 34, 'Ataşehir'), (423, 34, 'Avcılar'), (424, 34, 'Bağcılar'),
(425, 34, 'Bahçelievler'), (426, 34, 'Bakırköy'), (427, 34, 'Başakşehir'), (428, 34, 'Bayrampaşa'), (429, 34, 'Beşiktaş'),
(430, 34, 'Beykoz'), (431, 34, 'Beylikdüzü'), (432, 34, 'Beyoğlu'), (433, 34, 'Büyükçekmece'), (434, 34, 'Çatalca'),
(435, 34, 'Çekmeköy'), (436, 34, 'Esenler'), (437, 34, 'Esenyurt'), (438, 34, 'Eyüpsultan'), (439, 34, 'Fatih'),
(440, 34, 'Gaziosmanpaşa'), (441, 34, 'Güngören'), (442, 34, 'Kadıköy'), (443, 34, 'Kağıthane'), (444, 34, 'Kartal'),
(445, 34, 'Küçükçekmece'), (446, 34, 'Maltepe'), (447, 34, 'Pendik'), (448, 34, 'Sancaktepe'), (449, 34, 'Sarıyer'),
(450, 34, 'Silivri'), (451, 34, 'Sultanbeyli'), (452, 34, 'Sultangazi'), (453, 34, 'Şile'), (454, 34, 'Şişli'),
(455, 34, 'Tuzla'), (456, 34, 'Ümraniye'), (457, 34, 'Üsküdar'), (458, 34, 'Zeytinburnu');

-- İzmir (35) - 30 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(459, 35, 'Aliağa'), (460, 35, 'Balçova'), (461, 35, 'Bayındır'), (462, 35, 'Bayraklı'), (463, 35, 'Bergama'),
(464, 35, 'Beydağ'), (465, 35, 'Bornova'), (466, 35, 'Buca'), (467, 35, 'Çeşme'), (468, 35, 'Çiğli'),
(469, 35, 'Dikili'), (470, 35, 'Foça'), (471, 35, 'Gaziemir'), (472, 35, 'Güzelbahçe'), (473, 35, 'Karabağlar'),
(474, 35, 'Karaburun'), (475, 35, 'Karşıyaka'), (476, 35, 'Kemalpaşa'), (477, 35, 'Kınık'), (478, 35, 'Kiraz'),
(479, 35, 'Konak'), (480, 35, 'Menderes'), (481, 35, 'Menemen'), (482, 35, 'Narlıdere'), (483, 35, 'Ödemiş'),
(484, 35, 'Seferihisar'), (485, 35, 'Selçuk'), (486, 35, 'Tire'), (487, 35, 'Torbalı'), (488, 35, 'Urla');

-- Kars (36) - 8 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(489, 36, 'Akyaka'), (490, 36, 'Arpaçay'), (491, 36, 'Digor'), (492, 36, 'Kağızman'), (493, 36, 'Merkez'),
(494, 36, 'Sarıkamış'), (495, 36, 'Selim'), (496, 36, 'Susuz');

-- Kastamonu (37) - 20 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(497, 37, 'Abana'), (498, 37, 'Ağlı'), (499, 37, 'Araç'), (500, 37, 'Azdavay'), (501, 37, 'Bozkurt'),
(502, 37, 'Cide'), (503, 37, 'Çatalzeytin'), (504, 37, 'Daday'), (505, 37, 'Devrekani'), (506, 37, 'Doğanyurt'),
(507, 37, 'Hanönü'), (508, 37, 'İhsangazi'), (509, 37, 'İnebolu'), (510, 37, 'Küre'), (511, 37, 'Merkez'),
(512, 37, 'Pınarbaşı'), (513, 37, 'Seydiler'), (514, 37, 'Şenpazar'), (515, 37, 'Taşköprü'), (516, 37, 'Tosya');

-- Kayseri (38) - 16 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(517, 38, 'Akkışla'), (518, 38, 'Bünyan'), (519, 38, 'Develi'), (520, 38, 'Felahiye'), (521, 38, 'Hacılar'),
(522, 38, 'İncesu'), (523, 38, 'Kocasinan'), (524, 38, 'Melikgazi'), (525, 38, 'Özvatan'), (526, 38, 'Pınarbaşı'),
(527, 38, 'Sarıoğlan'), (528, 38, 'Sarız'), (529, 38, 'Talas'), (530, 38, 'Tomarza'), (531, 38, 'Yahyalı'),
(532, 38, 'Yeşilhisar');

-- Kırklareli (39) - 8 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(533, 39, 'Babaeski'), (534, 39, 'Demirköy'), (535, 39, 'Kofçaz'), (536, 39, 'Lüleburgaz'), (537, 39, 'Merkez'),
(538, 39, 'Pehlivanköy'), (539, 39, 'Pınarhisar'), (540, 39, 'Vize');

-- Kırşehir (40) - 7 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(541, 40, 'Akçakent'), (542, 40, 'Akpınar'), (543, 40, 'Boztepe'), (544, 40, 'Çiçekdağı'), (545, 40, 'Kaman'),
(546, 40, 'Merkez'), (547, 40, 'Mucur');

-- Kocaeli (41) - 12 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(548, 41, 'Başiskele'), (549, 41, 'Çayırova'), (550, 41, 'Darıca'), (551, 41, 'Derince'), (552, 41, 'Dilovası'),
(553, 41, 'Gebze'), (554, 41, 'Gölcük'), (555, 41, 'İzmit'), (556, 41, 'Kandıra'), (557, 41, 'Karamürsel'),
(558, 41, 'Kartepe'), (559, 41, 'Körfez');

-- Konya (42) - 31 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(560, 42, 'Ahırlı'), (561, 42, 'Akören'), (562, 42, 'Akşehir'), (563, 42, 'Altınekin'), (564, 42, 'Beyşehir'),
(565, 42, 'Bozkır'), (566, 42, 'Cihanbeyli'), (567, 42, 'Çeltik'), (568, 42, 'Çumra'), (569, 42, 'Derbent'),
(570, 42, 'Derebucak'), (571, 42, 'Doğanhisar'), (572, 42, 'Emirgazi'), (573, 42, 'Ereğli'), (574, 42, 'Güneysınır'),
(575, 42, 'Hadim'), (576, 42, 'Halkapınar'), (577, 42, 'Hüyük'), (578, 42, 'Ilgın'), (579, 42, 'Kadınhanı'),
(580, 42, 'Karapınar'), (581, 42, 'Karatay'), (582, 42, 'Kulu'), (583, 42, 'Meram'), (584, 42, 'Sarayönü'),
(585, 42, 'Selçuklu'), (586, 42, 'Seydişehir'), (587, 42, 'Taşkent'), (588, 42, 'Tuzlukçu'), (589, 42, 'Yalıhüyük'),
(590, 42, 'Yunak');

-- Kütahya (43) - 13 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(591, 43, 'Altıntaş'), (592, 43, 'Aslanapa'), (593, 43, 'Çavdarhisar'), (594, 43, 'Domaniç'), (595, 43, 'Dumlupınar'),
(596, 43, 'Emet'), (597, 43, 'Gediz'), (598, 43, 'Hisarcık'), (599, 43, 'Merkez'), (600, 43, 'Pazarlar'),
(601, 43, 'Simav'), (602, 43, 'Şaphane'), (603, 43, 'Tavşanlı');

-- Malatya (44) - 13 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(604, 44, 'Akçadağ'), (605, 44, 'Arapgir'), (606, 44, 'Arguvan'), (607, 44, 'Battalgazi'), (608, 44, 'Darende'),
(609, 44, 'Doğanşehir'), (610, 44, 'Doğanyol'), (611, 44, 'Hekimhan'), (612, 44, 'Kale'), (613, 44, 'Kuluncak'),
(614, 44, 'Pütürge'), (615, 44, 'Yazıhan'), (616, 44, 'Yeşilyurt');

-- Manisa (45) - 17 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(617, 45, 'Ahmetli'), (618, 45, 'Akhisar'), (619, 45, 'Alaşehir'), (620, 45, 'Demirci'), (621, 45, 'Gölmarmara'),
(622, 45, 'Gördes'), (623, 45, 'Kırkağaç'), (624, 45, 'Köprübaşı'), (625, 45, 'Kula'), (626, 45, 'Salihli'),
(627, 45, 'Sarıgöl'), (628, 45, 'Saruhanlı'), (629, 45, 'Selendi'), (630, 45, 'Soma'), (631, 45, 'Şehzadeler'),
(632, 45, 'Turgutlu'), (633, 45, 'Yunusemre');

-- Kahramanmaraş (46) - 11 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(634, 46, 'Afşin'), (635, 46, 'Andırın'), (636, 46, 'Çağlayancerit'), (637, 46, 'Dulkadiroğlu'), (638, 46, 'Ekinözü'),
(639, 46, 'Elbistan'), (640, 46, 'Göksun'), (641, 46, 'Nurhak'), (642, 46, 'Onikişubat'), (643, 46, 'Pazarcık'),
(644, 46, 'Türkoğlu');

-- Mardin (47) - 10 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(645, 47, 'Artuklu'), (646, 47, 'Dargeçit'), (647, 47, 'Derik'), (648, 47, 'Kızıltepe'), (649, 47, 'Mazıdağı'),
(650, 47, 'Midyat'), (651, 47, 'Nusaybin'), (652, 47, 'Ömerli'), (653, 47, 'Savur'), (654, 47, 'Yeşilli');

-- Muğla (48) - 13 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(655, 48, 'Bodrum'), (656, 48, 'Dalaman'), (657, 48, 'Datça'), (658, 48, 'Fethiye'), (659, 48, 'Kavaklıdere'),
(660, 48, 'Köyceğiz'), (661, 48, 'Marmaris'), (662, 48, 'Menteşe'), (663, 48, 'Milas'), (664, 48, 'Ortaca'),
(665, 48, 'Seydikemer'), (666, 48, 'Ula'), (667, 48, 'Yatağan');

-- Muş (49) - 6 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(668, 49, 'Bulanık'), (669, 49, 'Hasköy'), (670, 49, 'Korkut'), (671, 49, 'Malazgirt'), (672, 49, 'Merkez'),
(673, 49, 'Varto');

-- Nevşehir (50) - 8 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(674, 50, 'Acıgöl'), (675, 50, 'Avanos'), (676, 50, 'Derinkuyu'), (677, 50, 'Gülşehir'), (678, 50, 'Hacıbektaş'),
(679, 50, 'Kozaklı'), (680, 50, 'Merkez'), (681, 50, 'Ürgüp');

-- Niğde (51) - 6 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(682, 51, 'Altunhisar'), (683, 51, 'Bor'), (684, 51, 'Çamardı'), (685, 51, 'Çiftlik'), (686, 51, 'Merkez'),
(687, 51, 'Ulukışla');

-- Ordu (52) - 19 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(688, 52, 'Akkuş'), (689, 52, 'Altınordu'), (690, 52, 'Aybastı'), (691, 52, 'Çamaş'), (692, 52, 'Çatalpınar'),
(693, 52, 'Çaybaşı'), (694, 52, 'Fatsa'), (695, 52, 'Gölköy'), (696, 52, 'Gülyalı'), (697, 52, 'Gürgentepe'),
(698, 52, 'İkizce'), (699, 52, 'Kabadüz'), (700, 52, 'Kabataş'), (701, 52, 'Korgan'), (702, 52, 'Kumru'),
(703, 52, 'Mesudiye'), (704, 52, 'Perşembe'), (705, 52, 'Ulubey'), (706, 52, 'Ünye');

-- Rize (53) - 12 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(707, 53, 'Ardeşen'), (708, 53, 'Çamlıhemşin'), (709, 53, 'Çayeli'), (710, 53, 'Derepazarı'), (711, 53, 'Fındıklı'),
(712, 53, 'Güneysu'), (713, 53, 'Hemşin'), (714, 53, 'İkizdere'), (715, 53, 'İyidere'), (716, 53, 'Kalkandere'),
(717, 53, 'Merkez'), (718, 53, 'Pazar');

-- Sakarya (54) - 16 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(719, 54, 'Adapazarı'), (720, 54, 'Akyazı'), (721, 54, 'Arifiye'), (722, 54, 'Erenler'), (723, 54, 'Ferizli'),
(724, 54, 'Geyve'), (725, 54, 'Hendek'), (726, 54, 'Karapürçek'), (727, 54, 'Karasu'), (728, 54, 'Kaynarca'),
(729, 54, 'Kocaali'), (730, 54, 'Pamukova'), (731, 54, 'Sapanca'), (732, 54, 'Serdivan'), (733, 54, 'Söğütlü'),
(734, 54, 'Taraklı');

-- Samsun (55) - 17 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(735, 55, 'Alaçam'), (736, 55, 'Asarcık'), (737, 55, 'Atakum'), (738, 55, 'Ayvacık'), (739, 55, 'Bafra'),
(740, 55, 'Canik'), (741, 55, 'Çarşamba'), (742, 55, 'Havza'), (743, 55, 'İlkadım'), (744, 55, 'Kavak'),
(745, 55, 'Ladik'), (746, 55, 'Salıpazarı'), (747, 55, 'Tekkeköy'), (748, 55, 'Terme'), (749, 55, 'Vezirköprü'),
(750, 55, 'Yakakent'), (751, 55, 'Yeşilyurt');

-- Siirt (56) - 7 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(752, 56, 'Baykan'), (753, 56, 'Eruh'), (754, 56, 'Kurtalan'), (755, 56, 'Merkez'), (756, 56, 'Pervari'),
(757, 56, 'Şirvan'), (758, 56, 'Tillo');

-- Sinop (57) - 9 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(759, 57, 'Ayancık'), (760, 57, 'Boyabat'), (761, 57, 'Dikmen'), (762, 57, 'Durağan'), (763, 57, 'Erfelek'),
(764, 57, 'Gerze'), (765, 57, 'Merkez'), (766, 57, 'Saraydüzü'), (767, 57, 'Türkeli');

-- Sivas (58) - 17 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(768, 58, 'Akıncılar'), (769, 58, 'Altınyayla'), (770, 58, 'Divriği'), (771, 58, 'Doğanşar'), (772, 58, 'Gemerek'),
(773, 58, 'Gölova'), (774, 58, 'Gürün'), (775, 58, 'Hafik'), (776, 58, 'İmranlı'), (777, 58, 'Kangal'),
(778, 58, 'Koyulhisar'), (779, 58, 'Merkez'), (780, 58, 'Şarkışla'), (781, 58, 'Suşehri'), (782, 58, 'Ulaş'),
(783, 58, 'Yıldızeli'), (784, 58, 'Zara');

-- Tekirdağ (59) - 11 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(785, 59, 'Çerkezköy'), (786, 59, 'Çorlu'), (787, 59, 'Ergene'), (788, 59, 'Hayrabolu'), (789, 59, 'Kapaklı'),
(790, 59, 'Malkara'), (791, 59, 'Marmaraereğlisi'), (792, 59, 'Muratlı'), (793, 59, 'Saray'), (794, 59, 'Süleymanpaşa'),
(795, 59, 'Şarköy');

-- Tokat (60) - 12 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(796, 60, 'Almus'), (797, 60, 'Artova'), (798, 60, 'Başçiftlik'), (799, 60, 'Erbaa'), (800, 60, 'Merkez'),
(801, 60, 'Niksar'), (802, 60, 'Pazar'), (803, 60, 'Reşadiye'), (804, 60, 'Sulusaray'), (805, 60, 'Turhal'),
(806, 60, 'Yeşilyurt'), (807, 60, 'Zile');

-- Trabzon (61) - 18 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(808, 61, 'Akçaabat'), (809, 61, 'Araklı'), (810, 61, 'Arsin'), (811, 61, 'Beşikdüzü'), (812, 61, 'Çarşıbaşı'),
(813, 61, 'Çaykara'), (814, 61, 'Dernekpazarı'), (815, 61, 'Düzköy'), (816, 61, 'Hayrat'), (817, 61, 'Köprübaşı'),
(818, 61, 'Maçka'), (819, 61, 'Of'), (820, 61, 'Ortahisar'), (821, 61, 'Sürmene'), (822, 61, 'Şalpazarı'),
(823, 61, 'Tonya'), (824, 61, 'Vakfıkebir'), (825, 61, 'Yomra');

-- Tunceli (62) - 8 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(826, 62, 'Çemişgezek'), (827, 62, 'Hozat'), (828, 62, 'Mazgirt'), (829, 62, 'Merkez'), (830, 62, 'Nazımiye'),
(831, 62, 'Ovacık'), (832, 62, 'Pertek'), (833, 62, 'Pülümür');

-- Şanlıurfa (63) - 13 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(834, 63, 'Akçakale'), (835, 63, 'Birecik'), (836, 63, 'Bozova'), (837, 63, 'Ceylanpınar'), (838, 63, 'Eyyübiye'),
(839, 63, 'Halfeti'), (840, 63, 'Haliliye'), (841, 63, 'Harran'), (842, 63, 'Hilvan'), (843, 63, 'Karaköprü'),
(844, 63, 'Siverek'), (845, 63, 'Suruç'), (846, 63, 'Viranşehir');

-- Uşak (64) - 6 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(847, 64, 'Banaz'), (848, 64, 'Eşme'), (849, 64, 'Karahallı'), (850, 64, 'Merkez'), (851, 64, 'Sivaslı'),
(852, 64, 'Ulubey');

-- Van (65) - 13 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(853, 65, 'Bahçesaray'), (854, 65, 'Başkale'), (855, 65, 'Çaldıran'), (856, 65, 'Çatak'), (857, 65, 'Edremit'),
(858, 65, 'Erciş'), (859, 65, 'Gevaş'), (860, 65, 'Gürpınar'), (861, 65, 'İpekyolu'), (862, 65, 'Muradiye'),
(863, 65, 'Özalp'), (864, 65, 'Saray'), (865, 65, 'Tuşba');

-- Yozgat (66) - 14 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(866, 66, 'Akdağmadeni'), (867, 66, 'Aydıncık'), (868, 66, 'Boğazlıyan'), (869, 66, 'Çandır'), (870, 66, 'Çayıralan'),
(871, 66, 'Çekerek'), (872, 66, 'Kadışehri'), (873, 66, 'Merkez'), (874, 66, 'Saraykent'), (875, 66, 'Sarıkaya'),
(876, 66, 'Sorgun'), (877, 66, 'Şefaatli'), (878, 66, 'Yerköy'), (879, 66, 'Yenifakılı');

-- Zonguldak (67) - 8 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(880, 67, 'Alaplı'), (881, 67, 'Çaycuma'), (882, 67, 'Devrek'), (883, 67, 'Gökçebey'), (884, 67, 'Kilimli'),
(885, 67, 'Kozlu'), (886, 67, 'Merkez'), (887, 67, 'Ereğli');

-- Aksaray (68) - 8 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(888, 68, 'Ağaçören'), (889, 68, 'Eskil'), (890, 68, 'Gülağaç'), (891, 68, 'Güzelyurt'), (892, 68, 'Merkez'),
(893, 68, 'Ortaköy'), (894, 68, 'Sarıyahşi'), (895, 68, 'Sultanhanı');

-- Bayburt (69) - 3 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(896, 69, 'Aydıntepe'), (897, 69, 'Demirözü'), (898, 69, 'Merkez');

-- Karaman (70) - 6 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(899, 70, 'Ayrancı'), (900, 70, 'Başyayla'), (901, 70, 'Ermenek'), (902, 70, 'Kazımkarabekir'), (903, 70, 'Merkez'),
(904, 70, 'Sarıveliler');

-- Kırıkkale (71) - 9 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(905, 71, 'Bahşılı'), (906, 71, 'Balışeyh'), (907, 71, 'Çelebi'), (908, 71, 'Delice'), (909, 71, 'Karakeçili'),
(910, 71, 'Keskin'), (911, 71, 'Merkez'), (912, 71, 'Sulakyurt'), (913, 71, 'Yahşihan');

-- Batman (72) - 6 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(914, 72, 'Beşiri'), (915, 72, 'Gercüş'), (916, 72, 'Hasankeyf'), (917, 72, 'Kozluk'), (918, 72, 'Merkez'),
(919, 72, 'Sason');

-- Şırnak (73) - 7 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(920, 73, 'Beytüşşebap'), (921, 73, 'Cizre'), (922, 73, 'Güçlükonak'), (923, 73, 'İdil'), (924, 73, 'Merkez'),
(925, 73, 'Silopi'), (926, 73, 'Uludere');

-- Bartın (74) - 4 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(927, 74, 'Amasra'), (928, 74, 'Kurucaşile'), (929, 74, 'Merkez'), (930, 74, 'Ulus');

-- Ardahan (75) - 6 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(931, 75, 'Çıldır'), (932, 75, 'Damal'), (933, 75, 'Göle'), (934, 75, 'Hanak'), (935, 75, 'Merkez'),
(936, 75, 'Posof');

-- Iğdır (76) - 4 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(937, 76, 'Aralık'), (938, 76, 'Karakoyunlu'), (939, 76, 'Merkez'), (940, 76, 'Tuzluca');

-- Yalova (77) - 6 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(941, 77, 'Altınova'), (942, 77, 'Armutlu'), (943, 77, 'Çınarcık'), (944, 77, 'Çiftlikköy'), (945, 77, 'Merkez'),
(946, 77, 'Termal');

-- Karabük (78) - 6 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(947, 78, 'Eflani'), (948, 78, 'Eskipazar'), (949, 78, 'Merkez'), (950, 78, 'Ovacık'), (951, 78, 'Safranbolu'),
(952, 78, 'Yenice');

-- Kilis (79) - 4 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(953, 79, 'Elbeyli'), (954, 79, 'Merkez'), (955, 79, 'Musabeyli'), (956, 79, 'Polateli');

-- Osmaniye (80) - 7 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(957, 80, 'Bahçe'), (958, 80, 'Düziçi'), (959, 80, 'Hasanbeyli'), (960, 80, 'Kadirli'), (961, 80, 'Merkez'),
(962, 80, 'Sumbas'), (963, 80, 'Toprakkale');

-- Düzce (81) - 8 ilçe
INSERT INTO districts (id, province_id, name) VALUES
(964, 81, 'Akçakoca'), (965, 81, 'Cumayeri'), (966, 81, 'Çilimli'), (967, 81, 'Gölyaka'), (968, 81, 'Gümüşova'),
(969, 81, 'Kaynaşlı'), (970, 81, 'Merkez'), (971, 81, 'Yığılca');

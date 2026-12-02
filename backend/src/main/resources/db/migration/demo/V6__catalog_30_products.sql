-- DEVELOPMENT/DEMO BUSINESS CONTENT ONLY. Opt in via the demo Flyway location.
-- V1-V5 and existing IDs/order/payment history remain immutable.

INSERT INTO product(id,slug,name,description,category_id,room_ids,style_ids,status,display_rank,is_demo)
SELECT ('21000000-0000-0000-0000-'||lpad(x.n::text,12,'0'))::uuid,x.slug,x.name,x.description,c.id,ARRAY[x.room],ARRAY[x.style],
       'DRAFT',7+x.n,true
FROM (VALUES
 (1,'sofa-lua','Sofa Lụa','Sofa hai chỗ với vải kem mềm, tỷ lệ gọn cho phòng khách nhỏ. Nội dung minh họa.','SOFA','phong-khach','japandi'),
 (2,'sofa-goc-am','Sofa góc Ấm','Sofa chữ L màu xám nhạt, tạo góc quây quần cho gia đình. Nội dung minh họa.','SOFA','phong-khach','hien-dai'),
 (3,'sofa-bong','Sofa Bông','Sofa vải boucle trắng ngà với đường cong êm, phù hợp không gian hiện đại. Nội dung minh họa.','SOFA','phong-khach','hien-dai'),
 (4,'ban-ben-hat','Bàn bên Hạt','Bàn phụ tròn nhỏ chân gỗ, đặt cạnh sofa hoặc ghế đọc sách. Nội dung minh họa.','TABLE','phong-khach','japandi'),
 (5,'ban-lam-viec-tinh','Bàn làm việc Tĩnh','Bàn viết gỗ có ngăn kéo, giữ góc làm việc gọn và yên tĩnh. Nội dung minh họa.','TABLE','phong-lam-viec','japandi'),
 (6,'ban-an-vong','Bàn ăn Vòng','Bàn ăn tròn chân trụ dành cho những bữa cơm gần gũi. Nội dung minh họa.','TABLE','phong-an','japandi'),
 (7,'ban-trang-diem-suong','Bàn trang điểm Sương','Bàn trang điểm gỗ kèm gương, hoàn thiện góc nghỉ ngơi sáng nhẹ. Nội dung minh họa.','TABLE','phong-ngu','hien-dai'),
 (8,'ban-console-thanh','Bàn console Thanh','Bàn console hẹp cho lối vào, cân bằng công năng và khoảng thở. Nội dung minh họa.','TABLE','phong-khach','hien-dai'),
 (9,'ghe-an-tre','Ghế ăn Tre','Ghế ăn khung gỗ với tựa mây đan, nhẹ nhàng cho bàn ăn. Nội dung minh họa.','CHAIR','phong-an','japandi'),
 (10,'ghe-an-mien','Ghế ăn Miên','Ghế ăn bọc vải màu kem, êm ái cho những bữa cơm dài. Nội dung minh họa.','CHAIR','phong-an','hien-dai'),
 (11,'ghe-bap-benh-gio','Ghế bập bênh Gió','Ghế bập bênh gỗ cong, dành cho một khoảng thư giãn chậm rãi. Nội dung minh họa.','CHAIR','phong-khach','japandi'),
 (12,'ghe-bang-lam','Ghế băng Lam','Ghế băng gỗ dài, linh hoạt bên bàn ăn hoặc lối vào. Nội dung minh họa.','CHAIR','phong-an','japandi'),
 (13,'don-vai-may','Đôn vải Mây','Đôn tròn bọc vải kem, thêm chỗ ngồi linh hoạt cho phòng khách. Nội dung minh họa.','CHAIR','phong-khach','hien-dai'),
 (14,'giuong-mien','Giường Miên','Giường đầu giường bọc vải be, tạo cảm giác êm và ấm cho phòng ngủ. Nội dung minh họa.','BED','phong-ngu','hien-dai'),
 (15,'giuong-ngan','Giường Ngân','Giường platform gỗ thấp với tỷ lệ tối giản, phù hợp không gian Japandi. Nội dung minh họa.','BED','phong-ngu','japandi'),
 (16,'giuong-tua','Giường Tựa','Giường đầu giường gỗ nan dọc, giữ phòng ngủ thoáng và có điểm tựa. Nội dung minh họa.','BED','phong-ngu','hien-dai'),
 (17,'tu-ao-nau','Tủ áo Nâu','Tủ quần áo gỗ hai cánh, bề mặt nâu ấm và sức chứa vừa đủ. Nội dung minh họa.','STORAGE','phong-ngu','japandi'),
 (18,'tu-dau-giuong-som','Tủ đầu giường Sớm','Tủ đầu giường hai ngăn kéo, hoàn thiện nhịp điệu đầu giường. Nội dung minh họa.','STORAGE','phong-ngu','japandi'),
 (19,'ke-tivi-song','Kệ TV Sóng','Kệ TV gỗ dáng thấp, đường nét ngang giúp phòng khách gọn hơn. Nội dung minh họa.','STORAGE','phong-khach','hien-dai'),
 (20,'tu-giay-loi','Tủ giày Lối','Tủ giày cửa nan gỗ, giữ khu vực lối vào thoáng và kín đáo. Nội dung minh họa.','STORAGE','phong-khach','japandi'),
 (21,'tu-ngan-keo-tho','Tủ ngăn kéo Thô','Tủ gỗ nhiều ngăn kéo, phù hợp lưu trữ quần áo và vật dụng phòng ngủ. Nội dung minh họa.','STORAGE','phong-ngu','japandi'),
 (22,'tu-ly-su','Tủ ly Sứ','Tủ sideboard cửa kính, trưng bày đồ bàn ăn một cách tinh gọn. Nội dung minh họa.','STORAGE','phong-an','hien-dai'),
 (23,'ke-trang-tri-nen','Kệ trang trí Nền','Kệ gỗ mở dạng bậc, dành cho sách và những vật dụng được chọn lọc. Nội dung minh họa.','STORAGE','phong-khach','japandi')
) AS x(n,slug,name,description,category_code,room,style) JOIN category c ON c.code=x.category_code;

INSERT INTO product_attribute_assignment(product_id,attribute_id,display_order)
SELECT p.id,a.id,a.display_order FROM product p CROSS JOIN product_attribute a
WHERE p.id::text LIKE '21000000-0000-0000-0000-%' AND a.code IN ('color','material');

INSERT INTO sku(id,product_id,sku_code,status,fulfillment_type,width_mm,depth_mm,height_mm,package_width_mm,package_depth_mm,package_height_mm,weight_grams,max_per_order)
SELECT ('31000000-0000-0000-0000-'||right(p.id::text,12))::uuid,p.id,'MG-C30-'||lpad(right(p.id::text,2),2,'0'),'ACTIVE','stock',
 CASE c.code WHEN 'SOFA' THEN 1800 WHEN 'TABLE' THEN 1000 WHEN 'CHAIR' THEN 550 WHEN 'BED' THEN 1800 ELSE 1000 END,
 CASE c.code WHEN 'SOFA' THEN 900 WHEN 'TABLE' THEN 700 WHEN 'CHAIR' THEN 600 WHEN 'BED' THEN 2100 ELSE 450 END,
 CASE c.code WHEN 'SOFA' THEN 800 WHEN 'TABLE' THEN 750 WHEN 'CHAIR' THEN 850 WHEN 'BED' THEN 1000 ELSE 1800 END,
 CASE c.code WHEN 'SOFA' THEN 1900 WHEN 'TABLE' THEN 1100 WHEN 'CHAIR' THEN 650 WHEN 'BED' THEN 1900 ELSE 1100 END,
 CASE c.code WHEN 'SOFA' THEN 1000 WHEN 'TABLE' THEN 800 WHEN 'CHAIR' THEN 700 WHEN 'BED' THEN 2200 ELSE 550 END,
 CASE c.code WHEN 'SOFA' THEN 900 WHEN 'TABLE' THEN 850 WHEN 'CHAIR' THEN 950 WHEN 'BED' THEN 1100 ELSE 1900 END,
 CASE c.code WHEN 'SOFA' THEN 45000 WHEN 'TABLE' THEN 25000 WHEN 'CHAIR' THEN 10000 WHEN 'BED' THEN 60000 ELSE 50000 END,5
FROM product p JOIN category c ON c.id=p.category_id WHERE p.id::text LIKE '21000000-0000-0000-0000-%';

INSERT INTO sku_option_value(sku_id,product_id,attribute_id,value_id)
SELECT s.id,s.product_id,'40000000-0000-0000-0000-000000000001',
 CASE WHEN c.code='SOFA' THEN '50000000-0000-0000-0000-000000000001'::uuid ELSE '50000000-0000-0000-0000-000000000003'::uuid END
FROM sku s JOIN product p ON p.id=s.product_id JOIN category c ON c.id=p.category_id WHERE s.id::text LIKE '31000000-0000-0000-0000-%';
INSERT INTO sku_option_value(sku_id,product_id,attribute_id,value_id)
SELECT s.id,s.product_id,'40000000-0000-0000-0000-000000000002',
 CASE WHEN c.code='SOFA' OR p.slug IN ('ghe-an-mien','don-vai-may') THEN '50000000-0000-0000-0000-000000000005'::uuid ELSE '50000000-0000-0000-0000-000000000006'::uuid END
FROM sku s JOIN product p ON p.id=s.product_id JOIN category c ON c.id=p.category_id WHERE s.id::text LIKE '31000000-0000-0000-0000-%';

INSERT INTO sku_price(id,sku_id,amount,effective_from)
SELECT ('71000000-0000-0000-0000-'||right(s.id::text,12))::uuid,s.id,
 CASE p.slug
 WHEN 'sofa-lua' THEN 14900000 WHEN 'sofa-goc-am' THEN 28900000 WHEN 'sofa-bong' THEN 19900000 WHEN 'ban-ben-hat' THEN 2490000
 WHEN 'ban-lam-viec-tinh' THEN 6900000 WHEN 'ban-an-vong' THEN 10900000 WHEN 'ban-trang-diem-suong' THEN 5900000 WHEN 'ban-console-thanh' THEN 4900000
 WHEN 'ghe-an-tre' THEN 2190000 WHEN 'ghe-an-mien' THEN 2690000 WHEN 'ghe-bap-benh-gio' THEN 5900000 WHEN 'ghe-bang-lam' THEN 3990000
 WHEN 'don-vai-may' THEN 1790000 WHEN 'giuong-mien' THEN 18900000 WHEN 'giuong-ngan' THEN 13900000 WHEN 'giuong-tua' THEN 17900000
 WHEN 'tu-ao-nau' THEN 17900000 WHEN 'tu-dau-giuong-som' THEN 3290000 WHEN 'ke-tivi-song' THEN 7900000 WHEN 'tu-giay-loi' THEN 5490000
 WHEN 'tu-ngan-keo-tho' THEN 7490000 WHEN 'tu-ly-su' THEN 11900000 WHEN 'ke-trang-tri-nen' THEN 4590000 END,'2025-01-01T00:00:00Z'
FROM sku s JOIN product p ON p.id=s.product_id WHERE s.id::text LIKE '31000000-0000-0000-0000-%';

INSERT INTO inventory_balance(sku_id,warehouse_id,on_hand,reserved,blocked)
SELECT s.id,'60000000-0000-0000-0000-000000000001',8,0,0 FROM sku s WHERE s.id::text LIKE '31000000-0000-0000-0000-%';

UPDATE product p SET default_sku_id=s.id,status='PUBLISHED'
FROM sku s WHERE s.product_id=p.id AND p.id::text LIKE '21000000-0000-0000-0000-%';

-- Each cover is a separately curated, licensed image from MEDIA_MANIFEST.json.
WITH asset(slug,url,alt) AS (VALUES
 ('ghe-sofa-nang','https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Cozy_living_space_with_natural_light%2C_plush_sofa%2C_and_minimalist_decor_in_an_attic_setting.jpg/1280px-Cozy_living_space_with_natural_light%2C_plush_sofa%2C_and_minimalist_decor_in_an_attic_setting.jpg','Ghế sofa Nắng bọc vải dệt màu be 3 chỗ trong không gian sáng tự nhiên'),
 ('ban-tra-may','https://pd.w.org/2025/02/58767b0267bc2e906.18851946-1536x2048.jpeg','Bàn trà Mây gỗ sồi dáng tròn thấp phong cách Japandi'),
 ('ghe-thu-gian-moc','https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/PO%C3%84NG_in_%E2%80%9CKnisa_Beige%E2%80%9D_%2845144076894%29.jpg/1280px-PO%C3%84NG_in_%E2%80%9CKnisa_Beige%E2%80%9D_%2845144076894%29.jpg','Ghế thư giãn Mộc khung gỗ cong kèm đệm vải màu be'),
 ('giuong-yen','https://cdn.stocksnap.io/img-thumbs/960w/XVTMPEYKEE.jpg','Giường Yên khung gỗ sồi tối giản với ga trải giường sáng màu'),
 ('ban-an-nep','https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Dining_table_brown.jpg/1280px-Dining_table_brown.jpg','Bàn ăn Nếp gỗ tự nhiên chữ nhật 6 chỗ ngồi'),
 ('ke-sach-tram','https://live.staticflickr.com/5509/11785759206_95a51217db_b.jpg','Kệ sách Trầm đứng nhiều tầng gỗ óc chó trong phòng khách'),
 ('sofa-an','https://pd.w.org/2025/05/231683592119135f7.77221100-2048x1536.jpg','Sofa An vải be dáng thấp đường nét bo tròn mềm mại'),
 ('sofa-lua','https://live.staticflickr.com/3743/9203954040_ff1604f0e8_b.jpg','Sofa Lụa hai chỗ bọc vải kem trong phòng khách tối giản'),
 ('sofa-goc-am','https://live.staticflickr.com/7140/13467250735_3b386908ef_b.jpg','Sofa góc Ấm chữ L bọc vải màu xám nhạt hiện đại'),
 ('sofa-bong','https://live.staticflickr.com/3702/9203762080_23f7b38ef9_b.jpg','Sofa Bông dáng dài bọc vải trắng ngà phong cách hiện đại'),
 ('ban-ben-hat','https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Round_table_in_a_bright_room_%28Unsplash%29.jpg/1280px-Round_table_in_a_bright_room_%28Unsplash%29.jpg','Bàn bên Hạt mặt tròn nhỏ chân gỗ trong góc sáng'),
 ('ban-lam-viec-tinh','https://cdn.stocksnap.io/img-thumbs/960w/4ALWT6KXM0.jpg','Bàn làm việc Tĩnh gỗ tối giản trong phòng làm việc sáng tự nhiên'),
 ('ban-an-vong','https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Modern_kitchen_and_dining_area_with_wooden_table_and_chairs_during_daytime.jpg/1280px-Modern_kitchen_and_dining_area_with_wooden_table_and_chairs_during_daytime.jpg','Bàn ăn Vòng mặt gỗ tròn ấm áp cho phòng ăn gia đình'),
 ('ban-trang-diem-suong','https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Modern_wooden_vanity_with_round_mirror_in_minimalistic_interior_design.jpg/1280px-Modern_wooden_vanity_with_round_mirror_in_minimalistic_interior_design.jpg','Bàn trang điểm Sương gỗ tự nhiên kèm gương tròn'),
 ('ban-console-thanh','https://live.staticflickr.com/1549/25539424120_422ec1934c_b.jpg','Bàn console Thanh dáng hẹp bằng gỗ đặt lối vào'),
 ('ghe-an-tre','https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/RATTAN_CHAIR_WITH_PAPERCRETE_POT.jpg/1280px-RATTAN_CHAIR_WITH_PAPERCRETE_POT.jpg','Ghế ăn Tre khung gỗ tự nhiên tựa lưng mây đan'),
 ('ghe-an-mien','https://live.staticflickr.com/8518/8575015304_d25b32ff54_b.jpg','Ghế ăn Miên bọc vải màu kem chân gỗ tự nhiên'),
 ('ghe-bap-benh-gio','https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIyLTA0L3BkMTA5LXBkb2JqMDAzNDktaW1hZ2UuanBn.jpg','Ghế bập bênh Gió khung gỗ uốn cong cổ điển tối giản'),
 ('ghe-bang-lam','https://live.staticflickr.com/16/19454846_e5fdcc3223_b.jpg','Ghế băng Lam gỗ tự nhiên nguyên khối dáng dài'),
 ('don-vai-may','https://live.staticflickr.com/3200/5812795163_d002d9623f_b.jpg','Đôn vải Mây bọc vải kem tối giản'),
 ('giuong-mien','https://upload.wikimedia.org/wikipedia/commons/7/7c/Balanced_Modern_Bedroom_Design_with_Neutral_Tones_and_Layered_Lighting.jpg','Giường Miên đầu giường bọc vải màu be trung tính'),
 ('giuong-ngan','https://upload.wikimedia.org/wikipedia/commons/5/56/Handcrafted_custom_floating_walnut_bed.jpg','Giường Ngân dáng platform gỗ thấp phong cách Japandi'),
 ('giuong-tua','https://live.staticflickr.com/3694/12172712936_a2f557b9a5_b.jpg','Giường Tựa khung gỗ tự nhiên đầu giường nan dọc'),
 ('tu-ao-nau','https://upload.wikimedia.org/wikipedia/commons/0/0b/Wardrobe_%28De_Luz%29.jpg','Tủ áo Nâu hai cánh gỗ nâu trầm tối giản'),
 ('tu-dau-giuong-som','https://live.staticflickr.com/3683/11784982215_823c1b425d_b.jpg','Tủ đầu giường Sớm bằng gỗ có ngăn kéo bên cạnh giường'),
 ('ke-tivi-song','https://live.staticflickr.com/3016/5867021013_ff80fd5487_b.jpg','Kệ TV Sóng bằng gỗ dáng thấp phong cách tối giản'),
 ('tu-giay-loi','https://pd.w.org/2026/05/3836a0c172e60b743.58983352-2048x1634.jpeg','Tủ giày Lối bằng gỗ mặt cửa nan đan thoáng khí'),
 ('tu-ngan-keo-tho','https://live.staticflickr.com/3696/11780184094_9c1c3167a3_b.jpg','Tủ ngăn kéo Thô nhiều tầng bằng gỗ sồi tự nhiên'),
 ('tu-ly-su','https://live.staticflickr.com/5489/11780525666_82ceaba8b7_b.jpg','Tủ ly Sứ sideboard gỗ tự nhiên kết hợp cửa kính'),
 ('ke-trang-tri-nen','https://live.staticflickr.com/3665/11779957423_a44f118648_b.jpg','Kệ trang trí Nền khung gỗ mở nhiều ô trưng bày')
)
UPDATE product_media m SET url=asset.url,alt=asset.alt,width=800,height=1000
FROM product p JOIN asset ON asset.slug=p.slug
WHERE m.product_id=p.id AND p.status='PUBLISHED';

WITH asset(slug,url,alt) AS (VALUES
 ('sofa-lua','https://live.staticflickr.com/3743/9203954040_ff1604f0e8_b.jpg','Sofa Lụa hai chỗ bọc vải kem trong phòng khách tối giản'),
 ('sofa-goc-am','https://live.staticflickr.com/7140/13467250735_3b386908ef_b.jpg','Sofa góc Ấm chữ L bọc vải màu xám nhạt hiện đại'),
 ('sofa-bong','https://live.staticflickr.com/3702/9203762080_23f7b38ef9_b.jpg','Sofa Bông dáng dài bọc vải trắng ngà phong cách hiện đại'),
 ('ban-ben-hat','https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Round_table_in_a_bright_room_%28Unsplash%29.jpg/1280px-Round_table_in_a_bright_room_%28Unsplash%29.jpg','Bàn bên Hạt mặt tròn nhỏ chân gỗ trong góc sáng'),
 ('ban-lam-viec-tinh','https://cdn.stocksnap.io/img-thumbs/960w/4ALWT6KXM0.jpg','Bàn làm việc Tĩnh gỗ tối giản trong phòng làm việc sáng tự nhiên'),
 ('ban-an-vong','https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Modern_kitchen_and_dining_area_with_wooden_table_and_chairs_during_daytime.jpg/1280px-Modern_kitchen_and_dining_area_with_wooden_table_and_chairs_during_daytime.jpg','Bàn ăn Vòng mặt gỗ tròn ấm áp cho phòng ăn gia đình'),
 ('ban-trang-diem-suong','https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Modern_wooden_vanity_with_round_mirror_in_minimalistic_interior_design.jpg/1280px-Modern_wooden_vanity_with_round_mirror_in_minimalistic_interior_design.jpg','Bàn trang điểm Sương gỗ tự nhiên kèm gương tròn'),
 ('ban-console-thanh','https://live.staticflickr.com/1549/25539424120_422ec1934c_b.jpg','Bàn console Thanh dáng hẹp bằng gỗ đặt lối vào'),
 ('ghe-an-tre','https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/RATTAN_CHAIR_WITH_PAPERCRETE_POT.jpg/1280px-RATTAN_CHAIR_WITH_PAPERCRETE_POT.jpg','Ghế ăn Tre khung gỗ tự nhiên tựa lưng mây đan'),
 ('ghe-an-mien','https://live.staticflickr.com/8518/8575015304_d25b32ff54_b.jpg','Ghế ăn Miên bọc vải màu kem chân gỗ tự nhiên'),
 ('ghe-bap-benh-gio','https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIyLTA0L3BkMTA5LXBkb2JqMDAzNDktaW1hZ2UuanBn.jpg','Ghế bập bênh Gió khung gỗ uốn cong cổ điển tối giản'),
 ('ghe-bang-lam','https://live.staticflickr.com/16/19454846_e5fdcc3223_b.jpg','Ghế băng Lam gỗ tự nhiên nguyên khối dáng dài'),
 ('don-vai-may','https://live.staticflickr.com/3200/5812795163_d002d9623f_b.jpg','Đôn vải Mây bọc vải kem tối giản'),
 ('giuong-mien','https://upload.wikimedia.org/wikipedia/commons/7/7c/Balanced_Modern_Bedroom_Design_with_Neutral_Tones_and_Layered_Lighting.jpg','Giường Miên đầu giường bọc vải màu be trung tính'),
 ('giuong-ngan','https://upload.wikimedia.org/wikipedia/commons/5/56/Handcrafted_custom_floating_walnut_bed.jpg','Giường Ngân dáng platform gỗ thấp phong cách Japandi'),
 ('giuong-tua','https://live.staticflickr.com/3694/12172712936_a2f557b9a5_b.jpg','Giường Tựa khung gỗ tự nhiên đầu giường nan dọc'),
 ('tu-ao-nau','https://upload.wikimedia.org/wikipedia/commons/0/0b/Wardrobe_%28De_Luz%29.jpg','Tủ áo Nâu hai cánh gỗ nâu trầm tối giản'),
 ('tu-dau-giuong-som','https://live.staticflickr.com/3683/11784982215_823c1b425d_b.jpg','Tủ đầu giường Sớm bằng gỗ có ngăn kéo bên cạnh giường'),
 ('ke-tivi-song','https://live.staticflickr.com/3016/5867021013_ff80fd5487_b.jpg','Kệ TV Sóng bằng gỗ dáng thấp phong cách tối giản'),
 ('tu-giay-loi','https://pd.w.org/2026/05/3836a0c172e60b743.58983352-2048x1634.jpeg','Tủ giày Lối bằng gỗ mặt cửa nan đan thoáng khí'),
 ('tu-ngan-keo-tho','https://live.staticflickr.com/3696/11780184094_9c1c3167a3_b.jpg','Tủ ngăn kéo Thô nhiều tầng bằng gỗ sồi tự nhiên'),
 ('tu-ly-su','https://live.staticflickr.com/5489/11780525666_82ceaba8b7_b.jpg','Tủ ly Sứ sideboard gỗ tự nhiên kết hợp cửa kính'),
 ('ke-trang-tri-nen','https://live.staticflickr.com/3665/11779957423_a44f118648_b.jpg','Kệ trang trí Nền khung gỗ mở nhiều ô trưng bày')
)
INSERT INTO product_media(id,product_id,url,alt,width,height,display_order)
SELECT ('81000000-0000-0000-0000-'||lpad(row_number() OVER (ORDER BY p.slug)::text,12,'0'))::uuid,p.id,asset.url,asset.alt,800,1000,0
FROM product p JOIN asset ON asset.slug=p.slug;

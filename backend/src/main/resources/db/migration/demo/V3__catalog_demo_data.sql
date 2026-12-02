-- DEVELOPMENT/DEMO BUSINESS CONTENT ONLY. Opt in via the demo Flyway location; all products are is_demo=true.
-- Images, measurements, price, availability and lead times are illustrative, not commercial records.
INSERT INTO category(id,code,slug,name,parent_id,display_order) VALUES
('10000000-0000-0000-0000-000000000001','FURNITURE','noi-that','Nội thất',NULL,0),
('10000000-0000-0000-0000-000000000002','SOFA','sofa','Sofa','10000000-0000-0000-0000-000000000001',1),
('10000000-0000-0000-0000-000000000003','TABLE','ban','Bàn','10000000-0000-0000-0000-000000000001',2),
('10000000-0000-0000-0000-000000000004','CHAIR','ghe','Ghế','10000000-0000-0000-0000-000000000001',3),
('10000000-0000-0000-0000-000000000005','BED','giuong','Giường','10000000-0000-0000-0000-000000000001',4),
('10000000-0000-0000-0000-000000000006','STORAGE','luu-tru','Lưu trữ','10000000-0000-0000-0000-000000000001',5);

INSERT INTO product_attribute(id,code,label,display_order) VALUES
('40000000-0000-0000-0000-000000000001','color','Màu sắc',1),
('40000000-0000-0000-0000-000000000002','material','Chất liệu',2),
('40000000-0000-0000-0000-000000000003','size','Kích cỡ',3);
INSERT INTO product_attribute_value(id,attribute_id,code,label,swatch) VALUES
('50000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001','be','Be','#D7C8AC'),
('50000000-0000-0000-0000-000000000002','40000000-0000-0000-0000-000000000001','xam','Xám','#777874'),
('50000000-0000-0000-0000-000000000003','40000000-0000-0000-0000-000000000001','tu-nhien','Tự nhiên','#CDAE82'),
('50000000-0000-0000-0000-000000000004','40000000-0000-0000-0000-000000000001','nau','Nâu','#76523C'),
('50000000-0000-0000-0000-000000000005','40000000-0000-0000-0000-000000000002','vai','Vải dệt',NULL),
('50000000-0000-0000-0000-000000000006','40000000-0000-0000-0000-000000000002','oak','Gỗ sồi',NULL),
('50000000-0000-0000-0000-000000000007','40000000-0000-0000-0000-000000000002','walnut','Gỗ óc chó',NULL),
('50000000-0000-0000-0000-000000000008','40000000-0000-0000-0000-000000000003','160','160 cm',NULL),
('50000000-0000-0000-0000-000000000009','40000000-0000-0000-0000-000000000003','180','180 cm',NULL);

INSERT INTO product(id,slug,name,description,category_id,room_ids,style_ids,display_rank,rating_average,rating_count,is_demo) VALUES
('20000000-0000-0000-0000-000000000001','ghe-sofa-nang','Ghế sofa Nắng','Đường nét thanh thoát, vải dệt mềm và tông màu ấm cho phòng khách. Nội dung minh họa.','10000000-0000-0000-0000-000000000002',ARRAY['phong-khach'],ARRAY['hien-dai'],1,4.5,12,true),
('20000000-0000-0000-0000-000000000002','ban-tra-may','Bàn trà Mây','Bàn trà gỗ sồi với mặt bàn bo mềm, gợi một góc sống thư thái. Nội dung minh họa.','10000000-0000-0000-0000-000000000003',ARRAY['phong-khach'],ARRAY['japandi'],2,NULL,0,true),
('20000000-0000-0000-0000-000000000003','ghe-thu-gian-moc','Ghế thư giãn Mộc','Một chỗ ngồi yên tĩnh với khung gỗ và tựa lưng thoải mái. Nội dung minh họa.','10000000-0000-0000-0000-000000000004',ARRAY['phong-khach','phong-ngu'],ARRAY['japandi'],3,4.8,8,true),
('20000000-0000-0000-0000-000000000004','giuong-yen','Giường Yên','Khung giường gỗ sồi tối giản, phù hợp không gian nghỉ ngơi nhẹ nhàng. Nội dung minh họa.','10000000-0000-0000-0000-000000000005',ARRAY['phong-ngu'],ARRAY['japandi'],4,NULL,0,true),
('20000000-0000-0000-0000-000000000005','ban-an-nep','Bàn ăn Nếp','Bàn ăn gỗ tự nhiên dành cho những bữa cơm gia đình. Nội dung minh họa.','10000000-0000-0000-0000-000000000003',ARRAY['phong-an'],ARRAY['hien-dai'],5,4.2,5,true),
('20000000-0000-0000-0000-000000000006','ke-sach-tram','Kệ sách Trầm','Kệ sách gỗ óc chó, bố cục mở và sắc nâu trầm. Nội dung minh họa.','10000000-0000-0000-0000-000000000006',ARRAY['phong-khach'],ARRAY['hien-dai'],6,NULL,0,true),
('20000000-0000-0000-0000-000000000007','sofa-an','Sofa An','Sofa vải màu be, tỷ lệ cân bằng và hình khối êm dịu. Nội dung minh họa.','10000000-0000-0000-0000-000000000002',ARRAY['phong-khach'],ARRAY['japandi'],7,4.6,4,true),
('20000000-0000-0000-0000-000000000008','don-mo','Đôn Mơ','Bản nháp minh họa, không được xuất hiện trong API công khai.','10000000-0000-0000-0000-000000000004',ARRAY['phong-ngu'],ARRAY['japandi'],8,NULL,0,true);

INSERT INTO product_attribute_assignment(product_id,attribute_id,display_order)
SELECT p.id,a.id,a.display_order FROM product p CROSS JOIN product_attribute a
WHERE a.code IN ('color','material') OR (p.slug='giuong-yen' AND a.code='size');

INSERT INTO sku(id,product_id,sku_code,status,fulfillment_type,width_mm,depth_mm,height_mm,package_width_mm,package_depth_mm,package_height_mm,weight_grams,lead_time_min_days,lead_time_max_days,max_per_order) VALUES
('30000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','MG-NANG-BE','ACTIVE','stock',2200,900,800,2250,950,850,55000,NULL,NULL,10),
('30000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000001','MG-NANG-XAM','ACTIVE','stock',2200,900,800,2250,950,850,55000,NULL,NULL,10),
('30000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000002','MG-MAY-TN','ACTIVE','made_to_order',900,600,400,950,650,450,18000,21,30,5),
('30000000-0000-0000-0000-000000000004','20000000-0000-0000-0000-000000000002','MG-MAY-NAU','ACTIVE','stock',900,600,400,950,650,450,18000,NULL,NULL,5),
('30000000-0000-0000-0000-000000000005','20000000-0000-0000-0000-000000000003','MG-MOC-TN','ACTIVE','stock',760,800,850,810,850,900,14000,NULL,NULL,5),
('30000000-0000-0000-0000-000000000006','20000000-0000-0000-0000-000000000003','MG-MOC-NAU','ACTIVE','stock',760,800,850,810,850,900,14000,NULL,NULL,5),
('30000000-0000-0000-0000-000000000007','20000000-0000-0000-0000-000000000004','MG-YEN-160','ACTIVE','stock',1660,2100,950,2200,450,250,48000,NULL,NULL,3),
('30000000-0000-0000-0000-000000000008','20000000-0000-0000-0000-000000000004','MG-YEN-180','ACTIVE','stock',1860,2100,950,2200,500,250,54000,NULL,NULL,3),
('30000000-0000-0000-0000-000000000009','20000000-0000-0000-0000-000000000005','MG-NEP-TN','ACTIVE','stock',1600,800,750,1650,850,220,38000,NULL,NULL,5),
('30000000-0000-0000-0000-000000000010','20000000-0000-0000-0000-000000000006','MG-TRAM-NAU','ACTIVE','stock',1000,350,1800,1050,400,1850,42000,NULL,NULL,3),
('30000000-0000-0000-0000-000000000011','20000000-0000-0000-0000-000000000007','MG-AN-BE','ACTIVE','stock',2000,900,780,2050,950,830,47000,NULL,NULL,5),
('30000000-0000-0000-0000-000000000012','20000000-0000-0000-0000-000000000008','MG-MO-BE','DISCONTINUED','stock',400,400,450,450,450,500,5000,NULL,NULL,5);

INSERT INTO sku_option_value(sku_id,product_id,attribute_id,value_id)
SELECT s.id,s.product_id,'40000000-0000-0000-0000-000000000001'::uuid,
    CASE WHEN s.sku_code IN ('MG-NANG-BE','MG-AN-BE','MG-MO-BE') THEN '50000000-0000-0000-0000-000000000001'::uuid
         WHEN s.sku_code='MG-NANG-XAM' THEN '50000000-0000-0000-0000-000000000002'::uuid
         WHEN s.sku_code IN ('MG-MAY-NAU','MG-MOC-NAU','MG-TRAM-NAU') THEN '50000000-0000-0000-0000-000000000004'::uuid
         ELSE '50000000-0000-0000-0000-000000000003'::uuid END FROM sku s;
INSERT INTO sku_option_value(sku_id,product_id,attribute_id,value_id)
SELECT s.id,s.product_id,'40000000-0000-0000-0000-000000000002'::uuid,
    CASE WHEN s.sku_code IN ('MG-NANG-BE','MG-NANG-XAM','MG-AN-BE','MG-MO-BE') THEN '50000000-0000-0000-0000-000000000005'::uuid
         WHEN s.sku_code='MG-TRAM-NAU' THEN '50000000-0000-0000-0000-000000000007'::uuid
         ELSE '50000000-0000-0000-0000-000000000006'::uuid END FROM sku s;
INSERT INTO sku_option_value(sku_id,product_id,attribute_id,value_id)
SELECT s.id,s.product_id,'40000000-0000-0000-0000-000000000003'::uuid,
    CASE WHEN s.sku_code='MG-YEN-160' THEN '50000000-0000-0000-0000-000000000008'::uuid ELSE '50000000-0000-0000-0000-000000000009'::uuid END
FROM sku s WHERE s.sku_code IN ('MG-YEN-160','MG-YEN-180');

INSERT INTO warehouse(id,code,name) VALUES('60000000-0000-0000-0000-000000000001','DEMO-HCM','Kho minh họa TP. Hồ Chí Minh');
INSERT INTO inventory_balance(sku_id,warehouse_id,on_hand,reserved,blocked)
SELECT id,'60000000-0000-0000-0000-000000000001',
CASE WHEN sku_code IN ('MG-NANG-XAM','MG-MAY-TN','MG-MOC-NAU','MG-TRAM-NAU') THEN 0 WHEN sku_code='MG-MAY-NAU' THEN 2 WHEN sku_code='MG-NANG-BE' THEN 10 ELSE 8 END,
CASE WHEN sku_code='MG-NANG-BE' THEN 3 ELSE 0 END,
CASE WHEN sku_code='MG-NANG-BE' THEN 2 ELSE 0 END FROM sku;

INSERT INTO sku_price(id,sku_id,amount,effective_from)
SELECT ('70000000-0000-0000-0000-'||lpad(row_number() OVER(ORDER BY sku_code)::text,12,'0'))::uuid,id,
CASE sku_code WHEN 'MG-NANG-BE' THEN 18900000 WHEN 'MG-NANG-XAM' THEN 19900000 WHEN 'MG-MAY-TN' THEN 6500000 WHEN 'MG-MAY-NAU' THEN 7200000
WHEN 'MG-MOC-TN' THEN 8200000 WHEN 'MG-YEN-160' THEN 16500000 WHEN 'MG-YEN-180' THEN 18500000 WHEN 'MG-NEP-TN' THEN 12800000 WHEN 'MG-TRAM-NAU' THEN 9600000 WHEN 'MG-AN-BE' THEN 22400000 ELSE 2200000 END,
'2025-01-01T00:00:00Z'::timestamptz FROM sku WHERE sku_code<>'MG-MOC-NAU';
INSERT INTO sku_price(id,sku_id,amount,effective_from,effective_to) VALUES
('70000000-0000-0000-0000-000000000099','30000000-0000-0000-0000-000000000009',12200000,'2024-01-01T00:00:00Z','2025-01-01T00:00:00Z');

INSERT INTO product_media(id,product_id,url,alt,width,height,display_order)
SELECT ('80000000-0000-0000-0000-'||lpad(row_number() OVER(ORDER BY p.id)::text,12,'0'))::uuid,p.id,
CASE WHEN c.code='SOFA' THEN 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80'
WHEN c.code IN ('TABLE','BED','STORAGE') THEN 'https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=1000&q=80'
ELSE 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1000&q=80' END,
'Ảnh minh họa '||p.name,1000,1200,0 FROM product p JOIN category c ON c.id=p.category_id;
INSERT INTO product_media(id,product_id,sku_id,url,alt,width,height,display_order) VALUES
('80000000-0000-0000-0000-000000000099','20000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000002','https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80','Ảnh minh họa không gian sofa Nắng màu xám',1000,1200,0);

UPDATE product p SET default_sku_id=(SELECT min(s.id::text)::uuid FROM sku s WHERE s.product_id=p.id AND s.status='ACTIVE'), status='PUBLISHED'
WHERE p.slug<>'don-mo';

-- A fresh schema-only installation needs one operational warehouse before
-- Admin-created SKUs can receive stock through the inventory API.
-- This creates no products and no positive inventory.
INSERT INTO warehouse (id, code, name, active, publicly_sellable)
VALUES ('01300000-0000-4000-8000-000000000001', 'MOCGIA-DEFAULT', 'Mộc Gia', true, true)
ON CONFLICT (code) DO NOTHING;

INSERT INTO inventory_balance (sku_id, warehouse_id, on_hand, reserved, blocked)
SELECT s.id, w.id, 0, 0, 0
FROM sku s
CROSS JOIN warehouse w
WHERE w.code = 'MOCGIA-DEFAULT'
ON CONFLICT (sku_id, warehouse_id) DO NOTHING;

-- Managed local media is served by the application from storage outside Git.
-- Remote media remains HTTPS-only; loopback is permitted only for generated local assets.
ALTER TABLE product_media DROP CONSTRAINT IF EXISTS product_media_url_check;
ALTER TABLE product_media ADD CONSTRAINT product_media_url_check CHECK (url ~ '^https://' OR url ~ '^http://(127\.0\.0\.1|localhost)(:[0-9]+)?/api/v1/admin/media/assets/[0-9a-f-]+\.(jpeg|png|webp)$');

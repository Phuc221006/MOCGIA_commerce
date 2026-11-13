// Sample fixtures only. Replace with the agreed API adapter when it is available.
export type Availability = "in_stock" | "made_to_order" | "out_of_stock";
export type Media = { id: string; url: string; alt: string; width: number; height: number };
export type Sku = { id: string; code: string; color: string; colorId: string; material: string; materialId: string; price: string | null; availability: Availability; width: number; depth: number; height: number; media: Media[] };
export type Product = { id: string; slug: string; name: string; description: string; category: string; room: string; style: string; rating: number | null; rank: number; year: number; skus: Sku[] };

const media = (id: string, photo: string, alt: string): Media => ({ id, url: `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1000&q=80`, alt, width: 1000, height: 1200 });
const sofa = media("sofa", "photo-1555041469-a586c61ea9bc", "Ảnh minh họa ghế sofa trong phòng khách");
const sofaRoom = media("sofa-room", "photo-1600210492486-724fe5c67fb0", "Ảnh minh họa không gian phòng khách");
const table = media("table", "photo-1499933374294-4584851497cc", "Ảnh minh họa bàn trong không gian sống");
const chair = media("chair", "photo-1567538096630-e0c55bd6374c", "Ảnh minh họa ghế thư giãn");

export const products: Product[] = [
  { id: "p1", slug: "ghe-sofa-nang", name: "Ghế sofa Nắng", description: "Một thiết kế minh họa cho không gian sống nhẹ nhàng.", category: "Sofa", room: "Phòng khách", style: "Hiện đại", rating: 4, rank: 1, year: 2026, skus: [
    { id: "nang-be", code: "MG-NANG-BE", color: "Be", colorId: "be", material: "Vải", materialId: "vai", price: "18900000", availability: "in_stock", width: 2200, depth: 900, height: 800, media: [sofa, sofaRoom] },
    { id: "nang-xam", code: "MG-NANG-XAM", color: "Xám", colorId: "xam", material: "Vải", materialId: "vai", price: "19900000", availability: "out_of_stock", width: 2200, depth: 900, height: 800, media: [sofaRoom, sofa] },
  ] },
  { id: "p2", slug: "ban-tra-may", name: "Bàn trà Mây", description: "Đường nét mềm mại cho một góc sinh hoạt thư thái.", category: "Bàn", room: "Phòng khách", style: "Japandi", rating: null, rank: 2, year: 2025, skus: [
    { id: "may-tu-nhien", code: "MG-MAY-TN", color: "Tự nhiên", colorId: "tu-nhien", material: "Gỗ", materialId: "go", price: "6500000", availability: "made_to_order", width: 900, depth: 600, height: 400, media: [table, sofaRoom] },
    { id: "may-nau", code: "MG-MAY-NAU", color: "Nâu", colorId: "nau", material: "Gỗ", materialId: "go", price: "7200000", availability: "in_stock", width: 900, depth: 600, height: 400, media: [table, sofaRoom] },
  ] },
  { id: "p3", slug: "ghe-thu-gian-moc", name: "Ghế thư giãn Mộc", description: "Một chỗ ngồi minh họa để chậm lại trong ngày.", category: "Ghế", room: "Phòng ngủ", style: "Japandi", rating: 5, rank: 3, year: 2024, skus: [
    { id: "moc-tu-nhien", code: "MG-MOC-TN", color: "Tự nhiên", colorId: "tu-nhien", material: "Gỗ", materialId: "go", price: "8200000", availability: "in_stock", width: 760, depth: 800, height: 850, media: [chair, sofaRoom] },
    { id: "moc-nau", code: "MG-MOC-NAU", color: "Nâu", colorId: "nau", material: "Gỗ", materialId: "go", price: null, availability: "out_of_stock", width: 760, depth: 800, height: 850, media: [chair, sofaRoom] },
  ] },
];

export const availabilityLabels: Record<Availability, string> = { in_stock: "Có sẵn (minh họa)", made_to_order: "Đặt làm (minh họa)", out_of_stock: "Tạm hết (minh họa)" };
export const formatPrice = (price: string) => `${new Intl.NumberFormat("vi-VN").format(Number(price))} ₫`;
export const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase();

export const taxonomyId = (label: string) => normalize(label).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const taxonomyLabel = (id: string) => { for (const product of products) { for (const label of [product.category, product.room, product.style, ...product.skus.flatMap((sku) => [sku.color, sku.material])]) if (taxonomyId(label) === id) return label; } return id; };

export type SearchParams = Record<string, string | string[] | undefined>;
export const values = (params: SearchParams, key: string) => { const value = params[key]; return (Array.isArray(value) ? value : value ? [value] : []).filter(Boolean); };
export const first = (params: SearchParams, key: string) => values(params, key)[0] ?? "";
export const facetNames = ["category", "room", "style", "material", "color", "availability"] as const;
export const facetLabels: Record<(typeof facetNames)[number], string> = { category: "Danh mục", room: "Không gian", style: "Phong cách", material: "Chất liệu", color: "Màu sắc", availability: "Tình trạng" };
export function validateQuery(params: SearchParams): boolean {
  const rangeKeys = ["minPrice", "maxPrice", "minWidthMm", "maxWidthMm", "minDepthMm", "maxDepthMm", "minHeightMm", "maxHeightMm"];
  const singles = ["q", "sort", "page", "pageSize", "minRating", ...rangeKeys];
  const known = new Set([...singles, ...facetNames]);
  if (Object.keys(params).some((key) => !known.has(key)) || singles.some((key) => Array.isArray(params[key]))) return false;
  if ([...first(params, "q")].length > 120 || (first(params, "sort") && !["relevance", "bestselling", "newest", "price_asc", "price_desc", "rating"].includes(first(params, "sort")))) return false;
  const validInteger = (key: string, min: number, max: number) => { const value = first(params, key); return !value || (/^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) >= min && Number(value) <= max); };
  if (!validInteger("page", 1, Number.MAX_SAFE_INTEGER) || !validInteger("pageSize", 1, 48) || !validInteger("minRating", 1, 5) || rangeKeys.some((key) => !validInteger(key, key.includes("Price") ? 0 : 1, Number.MAX_SAFE_INTEGER))) return false;
  for (const axis of ["Price", "WidthMm", "DepthMm", "HeightMm"]) { const min = first(params, `min${axis}`), max = first(params, `max${axis}`); if (min && max && Number(min) > Number(max)) return false; }
  for (const key of facetNames) {
    const selected = values(params, key);
    const allowed = new Set(products.flatMap((product) => key === "category" || key === "room" || key === "style" ? [taxonomyId(product[key])] : product.skus.map((sku) => key === "material" ? sku.materialId : key === "color" ? sku.colorId : sku.availability)));
    if (selected.length > 20 || selected.some((value) => !allowed.has(value))) return false;
  }
  return true;
}
const bound = (value: number, params: SearchParams, min: string, max: string) => (!first(params, min) || value >= Number(first(params, min))) && (!first(params, max) || value <= Number(first(params, max)));
const has = (params: SearchParams, key: string, value: string) => !values(params, key).length || values(params, key).includes(value);
export type Match = { product: Product; skus: Sku[] };

export function searchProducts(params: SearchParams): Match[] {
  const q = normalize(first(params, "q").trim());
  const result = products.flatMap((product) => {
    if (!has(params, "category", taxonomyId(product.category)) || !has(params, "room", taxonomyId(product.room)) || !has(params, "style", taxonomyId(product.style)) || (first(params, "minRating") && (product.rating ?? 0) < Number(first(params, "minRating")))) return [];
    const skus = product.skus.filter((sku) => has(params, "material", sku.materialId) && has(params, "color", sku.colorId) && has(params, "availability", sku.availability) && ((!first(params, "minPrice") && !first(params, "maxPrice")) || (sku.price !== null && bound(Number(sku.price), params, "minPrice", "maxPrice"))) && bound(sku.width, params, "minWidthMm", "maxWidthMm") && bound(sku.depth, params, "minDepthMm", "maxDepthMm") && bound(sku.height, params, "minHeightMm", "maxHeightMm"));
    const text = normalize([product.name, product.description, product.category, product.room, product.style, ...product.skus.flatMap((s) => [s.code, s.material, s.color])].join(" "));
    return skus.length && (!q || text.includes(q)) ? [{ product, skus }] : [];
  });
  const sort = first(params, "sort");
  return result.sort((a, b) => {
    const pricedA = a.skus.flatMap((s) => s.price === null ? [] : [Number(s.price)]);
    const pricedB = b.skus.flatMap((s) => s.price === null ? [] : [Number(s.price)]);
    const priceA = pricedA.length ? Math.min(...pricedA) : null;
    const priceB = pricedB.length ? Math.min(...pricedB) : null;
    if ((sort === "price_asc" || sort === "price_desc") && (priceA === null || priceB === null)) return priceA === priceB ? a.product.id.localeCompare(b.product.id) : priceA === null ? 1 : -1;
    const delta = sort === "price_asc" ? (priceA ?? 0) - (priceB ?? 0) : sort === "price_desc" ? (priceB ?? 0) - (priceA ?? 0) : sort === "newest" ? b.product.year - a.product.year : sort === "rating" ? (b.product.rating ?? -1) - (a.product.rating ?? -1) : a.product.rank - b.product.rank;
    return delta || a.product.id.localeCompare(b.product.id);
  });
}

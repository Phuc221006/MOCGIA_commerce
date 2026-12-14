export type SearchParams = Record<string, string | string[] | undefined>;
export type Money = { amount: string; currency: string };
export type Media = { id: string; url: string; alt: string; width: number; height: number };
export type Availability = { status: string; label: string };
export type Facet = { id: string; label: string; values?: { id: string; label: string; count: number }[] };
export type ProductCard = { id: string; slug: string; name: string; categoryLabel: string; subtitle: string; image: Media | null; representativeSkuId: string; priceRange: { min: Money; max: Money } | null; availability: Availability };
export type ProductList = { items: ProductCard[]; facets: Facet[]; pagination: { page: number; pageSize: number; totalItems: number; totalPages: number } };
export type Option = { id: string; label: string; values: { id: string; label: string }[] };
export type ProductSku = { id: string; code: string; optionValueIds: Record<string, string>; price: Money | null; media: Media[]; dimensionsMm: { width: number; depth: number; height: number } | null; availability: Availability };
export type ProductDetail = { id: string; slug: string; name: string; description: string; category: { label: string }; media: Media[]; options: Option[]; skus: ProductSku[]; selectedSkuId: string | null; selectionNotice: string | null };
type Envelope<T> = { data: T; meta?: { dataSource?: string } };

export class CatalogError extends Error { status: number; constructor(status: number) { super(`Catalog API returned ${status}`); this.status = status; } }
export const first = (params: SearchParams, key: string) => { const value = params[key]; return Array.isArray(value) ? value[0] ?? "" : value ?? ""; };
export const values = (params: SearchParams, key: string) => { const value = params[key]; return Array.isArray(value) ? value : value === undefined ? [] : [value]; };
export function queryString(params: SearchParams) { const query = new URLSearchParams(); Object.entries(params).forEach(([key, value]) => (Array.isArray(value) ? value : value === undefined ? [] : [value]).forEach((item) => query.append(key, item))); return query.toString(); }
export function formatMoney(money: Money) { return `${money.amount.replace(/\B(?=(\d{3})+(?!\d))/g, ".")} ${money.currency === "VND" ? "₫" : money.currency}`; }
const configuredCatalogBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8081";
function catalogApiBase(): string {
  if (typeof window === "undefined") {
    const internal = process.env.API_INTERNAL_BASE_URL;
    return `${(internal || configuredCatalogBase).replace(/\/$/, "")}/api/v1`;
  }
  if (configuredCatalogBase === "same-origin") return `${window.location.origin}/api/v1`;
  if (typeof window !== "undefined") {
    try {
      const parsed = new URL(configuredCatalogBase);
      const host = window.location.hostname;
      if ((parsed.hostname === "127.0.0.1" && host === "localhost") || (parsed.hostname === "localhost" && host === "127.0.0.1")) {
        parsed.hostname = host;
        return `${parsed.toString().replace(/\/$/, "")}/api/v1`;
      }
    } catch { /* keep configured */ }
  }
  return `${configuredCatalogBase}/api/v1`;
}
async function get<T>(path: string): Promise<Envelope<T>> {
  let response: Response;
  try { response = await fetch(`${catalogApiBase()}${path}`, { cache: "no-store" }); }
  catch { throw new CatalogError(0); }
  if (!response.ok) throw new CatalogError(response.status);
  return response.json() as Promise<Envelope<T>>;
}
export const getCatalog = (params: SearchParams) => get<ProductList>(`/products${queryString(params) ? `?${queryString(params)}` : ""}`);
export const getProduct = (slug: string, params: SearchParams) => get<ProductDetail>(`/products/${encodeURIComponent(slug)}${queryString(params) ? `?${queryString(params)}` : ""}`);

export interface Product {
  id: string;
  title: string;
  brand: string;
  price: number;
  discountPrice: number;
  rating: number;
  images: string[];
  category: string;
  description: string;
  sizes: string[];
  colors?: { name: string; hex: string }[];
}

const PRODUCTS_API_URL =
  'https://api-hamsini.easybizcart.com/public/api/ecom/products';
const HOME_SECTIONS_API_URL =
  'https://api-hamsini.easybizcart.com/public/api/ecom/home-sections';
const LANDING_BANNERS_API_URL =
  'https://api-hamsini.easybizcart.com/public/api/ecom/landing-banners';
const MENU_API_URL =
  'https://api-hamsini.easybizcart.com/public/api/ecom/menu';
const COLLECTIONS_API_URL =
  'https://api-hamsini.easybizcart.com/public/api/ecom/collections';
const USER_DASHBOARD_API_URL =
  'https://api-hamsini.easybizcart.com/public/api/user-dashboard';

export interface MenuCategoryGroup {
  key: string;
  label: string;
  items: string[];
}

export interface HomeSection {
  id: string;
  name: string;
  slug: string;
  products: Product[];
}

export interface LandingBanner {
  id: string;
  title: string;
  subtitle: string;
  smallText: string;
  buttonText: string;
  buttonLink: string;
  image: string;
}

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400';

interface ApiVariation {
  name?: string | null;
}

interface ApiVariantValue {
  value?: string | null;
  color_code?: string | null;
  variation?: ApiVariation | null;
}

interface ApiVariantCombination {
  amount?: number | string | null;
  extra_price?: number | string | null;
  discount?: number | string | null;
  values?: ApiVariantValue[] | null;
}

interface ApiProductImage {
  image_url?: string | null;
  is_primary?: boolean | null;
}

interface ApiCategory {
  name?: string | null;
}

interface ApiProduct {
  id: number | string;
  name?: string | null;
  description?: string | null;
  price?: string | number | null;
  final_price?: string | number | null;
  base_price?: string | number | null;
  discount?: string | number | null;
  category_name?: string | null;
  category_main?: string | null;
  brand_name?: string | null;
  category?: ApiCategory | null;
  images?: ApiProductImage[] | null;
  variant_combinations?: ApiVariantCombination[] | null;
}

interface ApiProductsPagination {
  current_page?: number;
  last_page?: number;
  total?: number;
  data?: ApiProduct[];
}

interface ApiProductsResponse {
  success?: boolean;
  data?: ApiProductsPagination;
}

interface ApiCollectionsResponse {
  success?: boolean;
  data?: ApiProduct[];
}

interface ApiHomeSection {
  id: number | string;
  name?: string | null;
  slug?: string | null;
  products?: ApiProduct[] | null;
}

interface ApiHomeSectionsResponse {
  success?: boolean;
  data?: ApiHomeSection[];
}

interface ApiLandingBanner {
  id: number | string;
  title?: string | null;
  subtitle?: string | null;
  small_text?: string | null;
  button_text?: string | null;
  button_link?: string | null;
  image_url?: string | null;
}

interface ApiLandingBannersResponse {
  success?: boolean;
  data?: ApiLandingBanner[];
}

interface ApiAddress {
  id?: number | string;
  name?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  pincode?: string | null;
  is_default?: string | number | null;
}

interface ApiOrderProductImage {
  image_url?: string | null;
}

interface ApiOrderProduct {
  id?: number | string;
  name?: string | null;
  slug?: string | null;
  images?: ApiOrderProductImage[] | null;
}

interface ApiOrderItem {
  id?: number | string;
  order_id?: number | string | null;
  product_id?: number | string | null;
  quantity?: number | string | null;
  price?: number | string | null;
  total?: number | string | null;
  product?: ApiOrderProduct | null;
}

interface ApiOrder {
  id?: number | string;
  address_id?: number | string | null;
  payment_method?: string | null;
  subtotal?: number | string | null;
  discount?: number | string | null;
  coupon_code?: string | null;
  total_amount?: number | string | null;
  status?: string | null;
  shipment_status?: string | null;
  tracking_id?: string | null;
  created_at?: string | null;
  items?: ApiOrderItem[] | null;
}

interface ApiEnvelope<T> {
  success?: boolean;
  status?: boolean;
  message?: string;
  data?: T;
}

export interface AddressPayload {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface AddressRecord {
  id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  isDefault: boolean;
}

export interface OrderItemRecord {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
  total: number;
  productName: string;
  productSlug: string;
  image: string;
}

export interface OrderRecord {
  id: string;
  addressId: string;
  paymentMethod: string;
  subtotal: number;
  discount: number;
  totalAmount: number;
  couponCode: string;
  status: string;
  shipmentStatus: string;
  trackingId: string;
  createdAt: string;
  items: OrderItemRecord[];
}

const ADDRESS_LIST_ENDPOINTS = [
  `${USER_DASHBOARD_API_URL}/cart/get-address`,
  `${USER_DASHBOARD_API_URL}/cart/addresses`,
  `${USER_DASHBOARD_API_URL}/cart/address`,
  `${USER_DASHBOARD_API_URL}/cart/address-list`,
  `${USER_DASHBOARD_API_URL}/cart/list-address`,
];

let remoteProducts: Product[] = [];
let hasLoadedAllProducts = false;

function toNumber(value: unknown, fallback: number = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function isHexColor(value: string): boolean {
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(value);
}

function uniqueById(list: Product[]): Product[] {
  const map = new Map<string, Product>();
  list.forEach(item => map.set(item.id, item));
  return Array.from(map.values());
}

export function toCategorySlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function mergeRemoteProducts(items: Product[]): void {
  remoteProducts = uniqueById([...remoteProducts, ...items]);
}

function getPrimaryOrFirstImage(images: ApiProductImage[] | null | undefined): string[] {
  const prioritized = [...(images ?? [])].sort(
    (a, b) => Number(Boolean(b?.is_primary)) - Number(Boolean(a?.is_primary))
  );

  const urls = prioritized
    .map(image => image?.image_url || '')
    .filter(Boolean);

  if (urls.length === 0) {
    return [FALLBACK_IMAGE];
  }

  return urls;
}

function mapApiProductToProduct(apiProduct: ApiProduct): Product {
  const firstVariant = apiProduct.variant_combinations?.[0];
  const fallbackBasePrice =
    toNumber(apiProduct.price, 0) ||
    toNumber(apiProduct.base_price, 0);

  const mappedPrice =
    toNumber(firstVariant?.extra_price, 0) ||
    toNumber(firstVariant?.amount, 0) ||
    fallbackBasePrice;

  const mappedDiscountPrice =
    toNumber(firstVariant?.amount, 0) ||
    toNumber(apiProduct.final_price, 0) ||
    Math.max(mappedPrice - toNumber(firstVariant?.discount ?? apiProduct.discount, 0), 0) ||
    mappedPrice;

  const variantValues =
    apiProduct.variant_combinations?.flatMap(variant => variant.values ?? []) ?? [];

  const sizeValues = variantValues
    .filter(
      value => value?.variation?.name?.toLowerCase() === 'size' && value?.value
    )
    .map(value => value.value as string);

  const colorValues = variantValues
    .filter(
      value => value?.variation?.name?.toLowerCase() === 'color' && value?.value
    )
    .map(value => {
      const hex =
        typeof value.color_code === 'string' && isHexColor(value.color_code)
          ? value.color_code
          : '#000000';
      return { name: value.value as string, hex };
    });

  return {
    id: String(apiProduct.id),
    title: apiProduct.name?.trim() || 'Untitled Saree',
    brand: apiProduct.brand_name?.trim() || 'Hamsini',
    price: mappedPrice,
    discountPrice: mappedDiscountPrice,
    rating: 4.5,
    images: getPrimaryOrFirstImage(apiProduct.images),
    category:
      apiProduct.category?.name?.trim() ||
      apiProduct.category_name?.trim() ||
      apiProduct.category_main?.trim() ||
      'Sarees',
    description: apiProduct.description?.trim() || 'Saree details unavailable',
    sizes: Array.from(new Set(sizeValues)).length > 0
      ? Array.from(new Set(sizeValues))
      : ['Free Size'],
    colors: Array.from(
      new Map(colorValues.map(item => [item.name.toLowerCase(), item])).values()
    ),
  };
}

function formatErrorMessage(responseJson: unknown, statusCode: number): string {
  if (responseJson && typeof responseJson === 'object') {
    const candidate = responseJson as { message?: string };
    if (typeof candidate.message === 'string' && candidate.message.trim()) {
      return candidate.message.trim();
    }
  }

  return `Request failed (${statusCode})`;
}

async function fetchAuthorizedJson(
  url: string,
  token: string,
  init: RequestInit = {}
): Promise<unknown> {
  if (!token?.trim()) {
    throw new Error('Please login to continue.');
  }

  const headers = new Headers(init.headers || {});
  headers.set('Accept', 'application/json');

  if (init.body) {
    headers.set('Content-Type', 'application/json');
  }

  headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(url, {
    ...init,
    headers,
  });

  let json: unknown = null;
  try {
    json = await response.json();
  } catch {
    json = null;
  }

  if (!response.ok) {
    const error = new Error(formatErrorMessage(json, response.status)) as Error & {
      status?: number;
    };
    error.status = response.status;
    throw error;
  }

  return json;
}

function ensureSuccessfulEnvelope<T>(json: unknown): ApiEnvelope<T> {
  if (!json || typeof json !== 'object') {
    throw new Error('Invalid API response.');
  }

  const envelope = json as ApiEnvelope<T>;
  if (envelope.success === false || envelope.status === false) {
    throw new Error(envelope.message || 'Request failed.');
  }

  return envelope;
}

function mapApiAddressToRecord(address: ApiAddress): AddressRecord {
  return {
    id: String(address.id ?? ''),
    name: address.name?.trim() || '',
    phone: address.phone?.trim() || '',
    address: address.address?.trim() || '',
    city: address.city?.trim() || '',
    state: address.state?.trim() || '',
    country: address.country?.trim() || 'India',
    pincode: address.pincode?.trim() || '',
    isDefault: String(address.is_default ?? '0') === '1',
  };
}

function mapApiOrderItem(item: ApiOrderItem): OrderItemRecord {
  const product = item.product;
  const productImages = product?.images ?? [];
  const image =
    productImages.find(entry => entry?.image_url)?.image_url?.trim() || FALLBACK_IMAGE;

  return {
    id: String(item.id ?? ''),
    orderId: String(item.order_id ?? ''),
    productId: String(item.product_id ?? product?.id ?? ''),
    quantity: Math.max(1, toNumber(item.quantity, 1)),
    price: toNumber(item.price, 0),
    total: toNumber(item.total, toNumber(item.price, 0)),
    productName: product?.name?.trim() || 'Product unavailable',
    productSlug: product?.slug?.trim() || '',
    image,
  };
}

function mapApiOrderToRecord(order: ApiOrder): OrderRecord {
  return {
    id: String(order.id ?? ''),
    addressId: String(order.address_id ?? ''),
    paymentMethod: order.payment_method?.trim() || 'unknown',
    subtotal: toNumber(order.subtotal, 0),
    discount: toNumber(order.discount, 0),
    totalAmount: toNumber(order.total_amount, 0),
    couponCode: order.coupon_code?.trim() || '',
    status: order.status?.trim() || 'pending',
    shipmentStatus: order.shipment_status?.trim() || 'pending',
    trackingId: order.tracking_id?.trim() || '',
    createdAt: order.created_at?.trim() || '',
    items: (order.items ?? []).map(mapApiOrderItem),
  };
}
export function setRemoteProducts(items: Product[]): void {
  remoteProducts = uniqueById(items);
  hasLoadedAllProducts = false;
}

export function upsertCatalogProducts(items: Product[]): void {
  mergeRemoteProducts(items);
}

export function clearRemoteProducts(): void {
  remoteProducts = [];
  hasLoadedAllProducts = false;
}

export function getCatalogProducts(): Product[] {
  return [...remoteProducts];
}

export function getCatalogCategories(): string[] {
  const categories = new Set<string>();
  getCatalogProducts().forEach(product => {
    if (product.category?.trim()) {
      categories.add(product.category.trim());
    }
  });
  return ['All', ...Array.from(categories)];
}

export function getProductById(id: string): Product | undefined {
  return getCatalogProducts().find(product => product.id === id);
}

export async function fetchHomeSections(): Promise<HomeSection[]> {
  const response = await fetch(HOME_SECTIONS_API_URL);
  if (!response.ok) {
    throw new Error(`Home sections request failed with status ${response.status}`);
  }

  const json = (await response.json()) as ApiHomeSectionsResponse;
  if (!json?.success || !Array.isArray(json.data)) {
    throw new Error('Invalid home sections API response');
  }

  const sections: HomeSection[] = json.data.map(section => {
    const name = section.name?.trim() || 'Section';
    const products = uniqueById((section.products ?? []).map(mapApiProductToProduct));

    return {
      id: String(section.id),
      name,
      slug: section.slug?.trim() || toCategorySlug(name),
      products,
    };
  });

  const allProducts = uniqueById(sections.flatMap(section => section.products));
  upsertCatalogProducts(allProducts);

  return sections;
}

export async function fetchLandingBanners(): Promise<LandingBanner[]> {
  const response = await fetch(LANDING_BANNERS_API_URL);
  if (!response.ok) {
    throw new Error(`Landing banners request failed with status ${response.status}`);
  }

  const json = (await response.json()) as ApiLandingBannersResponse;
  if (!json?.success || !Array.isArray(json.data)) {
    throw new Error('Invalid landing banners API response');
  }

  return json.data
    .map(item => ({
      id: String(item.id),
      title: item.title?.trim() || '',
      subtitle: item.subtitle?.trim() || '',
      smallText: item.small_text?.trim() || '',
      buttonText: item.button_text?.trim() || '',
      buttonLink: item.button_link?.trim() || '',
      image: item.image_url?.trim() || '',
    }))
    .filter(item => Boolean(item.image));
}

export async function fetchMenuCategories(): Promise<MenuCategoryGroup[]> {
  const response = await fetch(MENU_API_URL);
  if (!response.ok) {
    throw new Error(`Menu request failed with status ${response.status}`);
  }

  const json = (await response.json()) as unknown;
  if (!Array.isArray(json)) {
    throw new Error('Invalid menu API response');
  }
  return json
    .map(item => {
      const entry = item as Partial<MenuCategoryGroup>;
      const key = typeof entry.key === 'string' ? entry.key.trim() : '';
      const label = typeof entry.label === 'string' ? entry.label.trim() : '';
      const items = Array.isArray(entry.items)
        ? entry.items.filter((sub): sub is string => typeof sub === 'string').map(sub => sub.trim()).filter(Boolean)
        : [];

      return { key, label, items };
    })
    .filter(group => Boolean(group.key) && Boolean(group.label) && group.items.length > 0);
}

export async function fetchCollectionByCategory(categorySlug: string): Promise<Product[]> {
  const response = await fetch(
    `${COLLECTIONS_API_URL}?category=${encodeURIComponent(categorySlug)}`
  );
  if (!response.ok) {
    throw new Error(`Collections request failed with status ${response.status}`);
  }

  const json = (await response.json()) as ApiCollectionsResponse;
  if (!json?.success || !Array.isArray(json.data)) {
    throw new Error('Invalid collections API response');
  }

  const products = uniqueById(json.data.map(mapApiProductToProduct));
  mergeRemoteProducts(products);
  return products;
}

export async function fetchProductsPage(page: number = 1): Promise<{
  products: Product[];
  currentPage: number;
  lastPage: number;
  total: number;
}> {
  const response = await fetch(`${PRODUCTS_API_URL}?page=${page}`);
  if (!response.ok) {
    throw new Error(`Products request failed with status ${response.status}`);
  }

  const json = (await response.json()) as ApiProductsResponse;
  if (!json?.success || !json.data || !Array.isArray(json.data.data)) {
    throw new Error('Invalid products API response');
  }

  const currentPage = toNumber(json.data.current_page, 1);
  const lastPage = toNumber(json.data.last_page, 1);
  const total = toNumber(json.data.total, json.data.data.length);

  return {
    products: uniqueById(json.data.data.map(mapApiProductToProduct)),
    currentPage,
    lastPage,
    total,
  };
}

export async function fetchAllProducts(): Promise<Product[]> {
  const allProducts: Product[] = [];
  let currentPage = 1;
  let lastPage = 1;

  do {
    const pageResult = await fetchProductsPage(currentPage);
    allProducts.push(...pageResult.products);
    lastPage = pageResult.lastPage;
    currentPage += 1;
  } while (currentPage <= lastPage);

  const uniqueProducts = uniqueById(allProducts);
  remoteProducts = uniqueProducts;
  hasLoadedAllProducts = true;
  return uniqueProducts;
}

export async function ensureCatalogLoaded(): Promise<Product[]> {
  if (hasLoadedAllProducts && remoteProducts.length > 0) {
    return getCatalogProducts();
  }

  return fetchAllProducts();
}

export function getPaginatedProducts(
  page: number,
  limit: number = 6,
  category?: string,
  searchQuery?: string,
  sortBy?: string
): { data: Product[]; hasMore: boolean; total: number } {
  let filtered = [...getCatalogProducts()];

  if (category && category !== 'All') {
    filtered = filtered.filter(p => p.category === category);
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      p =>
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  if (sortBy === 'low-high') {
    filtered.sort((a, b) => a.discountPrice - b.discountPrice);
  } else if (sortBy === 'high-low') {
    filtered.sort((a, b) => b.discountPrice - a.discountPrice);
  } else if (sortBy === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  const start = (page - 1) * limit;
  const end = start + limit;
  const data = filtered.slice(start, end);

  return {
    data,
    hasMore: end < filtered.length,
    total: filtered.length,
  };
}

export async function fetchUserAddresses(token: string): Promise<AddressRecord[]> {
  let lastNotFoundError: Error | null = null;

  for (const endpoint of ADDRESS_LIST_ENDPOINTS) {
    try {
      const json = await fetchAuthorizedJson(endpoint, token, {
        method: 'GET',
      });
      const envelope = ensureSuccessfulEnvelope<ApiAddress[] | ApiAddress>(json);

      if (Array.isArray(envelope.data)) {
        return envelope.data.map(mapApiAddressToRecord).filter(item => Boolean(item.id));
      }

      if (envelope.data && typeof envelope.data === 'object') {
        return [mapApiAddressToRecord(envelope.data as ApiAddress)].filter(item =>
          Boolean(item.id)
        );
      }
    } catch (error) {
      const errorWithStatus = error as Error & { status?: number };
      if (errorWithStatus.status === 404 || errorWithStatus.status === 405) {
        lastNotFoundError = errorWithStatus;
        continue;
      }

      throw errorWithStatus;
    }
  }

  if (lastNotFoundError) {
    throw new Error('Address list endpoint is unavailable. Add a new address first.');
  }

  return [];
}

export async function addUserAddress(
  token: string,
  payload: AddressPayload
): Promise<AddressRecord> {
  const json = await fetchAuthorizedJson(
    `${USER_DASHBOARD_API_URL}/cart/add-address`,
    token,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );

  const envelope = ensureSuccessfulEnvelope<ApiAddress>(json);
  if (!envelope.data || typeof envelope.data !== 'object') {
    throw new Error('Invalid add-address response.');
  }

  return mapApiAddressToRecord(envelope.data);
}

export async function updateUserAddress(
  token: string,
  addressId: string,
  payload: AddressPayload
): Promise<AddressRecord> {
  const endpoint = `${USER_DASHBOARD_API_URL}/cart/update-address/${encodeURIComponent(
    addressId
  )}`;

  const methods: Array<'PUT' | 'POST'> = ['PUT', 'POST'];
  let lastError: Error | null = null;

  for (const method of methods) {
    try {
      const json = await fetchAuthorizedJson(endpoint, token, {
        method,
        body: JSON.stringify(payload),
      });

      const envelope = ensureSuccessfulEnvelope<ApiAddress>(json);
      if (!envelope.data || typeof envelope.data !== 'object') {
        throw new Error('Invalid update-address response.');
      }

      return mapApiAddressToRecord(envelope.data);
    } catch (error) {
      const err = error as Error & { status?: number };
      lastError = err;

      if (
        method === 'PUT' &&
        (err.status === 404 || err.status === 405 || err.status === 422)
      ) {
        continue;
      }

      throw err;
    }
  }

  throw lastError || new Error('Unable to update address.');
}

export async function fetchUserOrders(token: string): Promise<OrderRecord[]> {
  const json = await fetchAuthorizedJson(`${USER_DASHBOARD_API_URL}/orders`, token, {
    method: 'GET',
  });
  const envelope = ensureSuccessfulEnvelope<ApiOrder[]>(json);

  if (!Array.isArray(envelope.data)) {
    throw new Error('Invalid orders response.');
  }

  return envelope.data.map(mapApiOrderToRecord);
}

export type Category = 'cpu' | 'motherboard' | 'ram' | 'gpu' | 'storage' | 'psu' | 'case' | 'laptop' | 'monitor' | 'peripheral';

export interface Product {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  description: string;
  price: number;
  category: Category;
  stock: number;
  image?: string;
  accent: string;
  specs: Record<string, string | number | boolean | string[]>;
  rating: number;
  reviews: number;
  featured?: boolean;
}

export interface ProductPage {
  items: Product[];
  total: number;
  page: number;
  pages: number;
}

export interface ProductQuery {
  q?: string;
  category?: Category;
  maxPrice?: number;
  inStock?: boolean;
  featured?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating';
  page?: number;
  limit?: number;
}

export type CartProduct = Pick<Product, '_id' | 'name' | 'slug' | 'brand' | 'category' | 'price' | 'stock' | 'image' | 'accent'>;

export interface CartLine {
  product: CartProduct;
  quantity: number;
  lineTotal: number;
}

export interface AppliedCoupon {
  code: string;
  type: 'percent' | 'fixed' | 'shipping';
  value: number;
  description?: string;
}

export interface Cart {
  cartId: string;
  items: CartLine[];
  count: number;
  subtotal: number;
  discount: number;
  coupon: AppliedCoupon | null;
  couponWarning?: string;
  shipping: number;
  total: number;
  freeShippingThreshold: number;
}

export type OrderStatus = 'pending' | 'paid' | 'failed' | 'shipped' | 'delivered';

export interface Order {
  _id: string;
  status: OrderStatus;
  items: { product: string; name: string; price: number; quantity: number; category?: Category }[];
  subtotal: number;
  discount: number;
  couponCode: string;
  shipping: number;
  total: number;
  createdAt: string;
  paidAt?: string;
  customer: { name: string; city: string };
}

export interface Customer {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
}

export const CATEGORY_LABELS: Record<Category, string> = {
  cpu: 'Processeurs',
  motherboard: 'Cartes mères',
  ram: 'Mémoire',
  gpu: 'Cartes graphiques',
  storage: 'Stockage',
  psu: 'Alimentations',
  case: 'Boîtiers',
  laptop: 'Portables',
  monitor: 'Écrans',
  peripheral: 'Périphériques',
};

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];

export interface Review {
  _id: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  createdAt: string;
}

export interface ReviewSummary {
  count: number;
  average: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'En attente',
  paid: 'Payée',
  failed: 'Échouée',
  shipped: 'Expédiée',
  delivered: 'Livrée',
};

export interface AdminStats {
  revenue: number;
  orders: number;
  averageBasket: number;
  customers: number;
  products: number;
  days: { date: string; revenue: number; orders: number }[];
  statuses: Partial<Record<OrderStatus, number>>;
  topProducts: { productId: string; name: string; quantity: number; revenue: number }[];
  lowStock: { _id: string; name: string; slug: string; stock: number }[];
}

export interface AdminOrderRow {
  _id: string;
  status: OrderStatus;
  total: number;
  discount: number;
  couponCode: string;
  createdAt: string;
  itemCount: number;
  customer: { name: string; email: string; city: string };
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  accent_color: string;
  is_visible: boolean;
  sort_order: number;
  product_count: number;
  created_at?: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category_id: number;
  category_name: string;
  category_slug: string;
  brand: string;
  price: number;
  discount_price: number | null;
  effective_price: number;
  discount_percent: number;
  description: string;
  short_description: string;
  features: string[];
  specifications: Record<string, string>;
  age_group: string;
  colors: string[];
  images: string[];
  stock: number;
  is_featured: boolean;
  is_trending: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  is_visible: boolean;
  rating_avg: number;
  review_count: number;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: number;
  product_id: number;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface Banner {
  id: number;
  type: 'hero' | 'promo';
  title: string;
  subtitle: string;
  badge_text: string;
  cta_text: string;
  cta_link: string;
  image: string;
  bg_color: string;
  is_active: boolean;
  sort_order: number;
}

export interface Testimonial {
  id: number;
  customer_name: string;
  location: string;
  rating: number;
  quote: string;
  tag: string;
  is_active?: boolean;
}

export interface StoreSettings {
  store_name: string;
  tagline: string;
  logo_url: string;
  whatsapp_number: string;
  contact_phone: string;
  email: string;
  address: string;
  maps_embed_url: string;
  maps_link: string;
  opening_hours: string;
  instagram_url: string;
  facebook_url: string;
  delivery_info: string;
  delivery_charge: number;
  free_delivery_threshold: number;
  announcement_text: string;
  homepage_promo_title: string;
  homepage_promo_subtitle: string;
}

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  brand: string;
  image: string;
  price: number;
  originalPrice: number;
  quantity: number;
  selectedColor: string;
  stock: number;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  product_image: string;
  selected_color: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface Order {
  id: number;
  order_ref: string;
  customer_name: string;
  phone: string;
  address: string;
  instructions: string;
  source: 'whatsapp' | 'manual' | 'phone' | 'in_store';
  status: OrderStatus;
  subtotal: number;
  delivery_charge: number;
  total: number;
  admin_notes: string;
  whatsapp_message: string;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'staff';
  is_active?: boolean;
  created_at?: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  created_at: string;
}

export interface NewsletterSubscriber {
  id: number;
  email: string;
  created_at: string;
}

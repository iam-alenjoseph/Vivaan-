import { z } from 'zod';

const urlOrPath = z
  .string()
  .trim()
  .refine(
    (v) => v === '' || v.startsWith('/') || v.startsWith('http://') || v.startsWith('https://'),
    'Must be a valid URL or relative path starting with /'
  );

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['admin', 'staff']),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  slug: z.string().trim().min(2).max(90).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens').optional(),
  description: z.string().trim().max(400).optional().default(''),
  image: urlOrPath.optional().default(''),
  accent_color: z.string().trim().max(30).optional().default('#FFF3EB'),
  is_visible: z.boolean().optional().default(true),
  sort_order: z.coerce.number().int().min(0).max(999).optional().default(0),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(140),
  slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9-]+$/).optional(),
  sku: z.string().trim().max(60).optional().default(''),
  category_id: z.coerce.number().int().positive('Category is required'),
  brand: z.string().trim().min(1, 'Brand is required').max(80),
  price: z.coerce.number().positive('Price must be greater than 0').max(1000000),
  discount_price: z.coerce.number().min(0).max(1000000).nullable().optional(),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(4000),
  short_description: z.string().trim().max(260).optional().default(''),
  features: z.array(z.string().trim().min(1).max(200)).optional().default([]),
  specifications: z.record(z.string(), z.string()).optional().default({}),
  age_group: z.string().trim().min(1, 'Age group is required').max(50),
  colors: z.array(z.string().trim().min(1).max(40)).optional().default([]),
  images: z.array(urlOrPath.refine((v) => v.length > 0)).min(1, 'At least one product image is required'),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative').max(100000),
  is_featured: z.boolean().optional().default(false),
  is_trending: z.boolean().optional().default(false),
  is_bestseller: z.boolean().optional().default(false),
  is_new_arrival: z.boolean().optional().default(false),
  is_visible: z.boolean().optional().default(true),
});

export const reviewSchema = z.object({
  author_name: z.string().trim().min(2, 'Please enter your name').max(80),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(5, 'Please write a short review').max(1000),
});

export const orderItemSchema = z.object({
  product_id: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1).max(50),
  selected_color: z.string().trim().max(40).optional().default(''),
});

export const createOrderEnquirySchema = z.object({
  customer_name: z.string().trim().min(2, 'Full name is required').max(100),
  phone: z
    .string()
    .trim()
    .min(8, 'Enter a valid phone number')
    .max(20)
    .regex(/^[+\d\s\-()]+$/, 'Invalid phone number format'),
  address: z.string().trim().min(8, 'Please enter your delivery address').max(500),
  instructions: z.string().trim().max(400).optional().default(''),
  items: z.array(orderItemSchema).min(1, 'Your cart is empty'),
});

export const adminCreateOrderSchema = createOrderEnquirySchema.extend({
  source: z.enum(['whatsapp', 'manual', 'phone', 'in_store']).optional().default('whatsapp'),
  status: z
    .enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'])
    .optional()
    .default('pending'),
  delivery_charge: z.coerce.number().min(0).max(50000).optional(),
  admin_notes: z.string().trim().max(600).optional().default(''),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
  admin_notes: z.string().trim().max(600).optional(),
});

export const bannerSchema = z.object({
  type: z.enum(['hero', 'promo']),
  title: z.string().trim().min(2).max(140),
  subtitle: z.string().trim().max(300).optional().default(''),
  badge_text: z.string().trim().max(60).optional().default(''),
  cta_text: z.string().trim().max(50).optional().default('Shop Now'),
  cta_link: urlOrPath.optional().default('/shop'),
  image: urlOrPath.refine((v) => v.length > 0, 'Banner image is required'),
  bg_color: z.string().trim().max(60).optional().default('#FFF4EC'),
  is_active: z.boolean().optional().default(true),
  sort_order: z.coerce.number().int().min(0).max(999).optional().default(0),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().email('Valid email required'),
  phone: z.string().trim().max(20).optional().default(''),
  subject: z.string().trim().min(2, 'Subject is required').max(150),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

export const settingsSchema = z.object({
  store_name: z.string().trim().min(2).max(80),
  tagline: z.string().trim().max(160).optional().default(''),
  logo_url: urlOrPath.optional().default(''),
  whatsapp_number: z
    .string()
    .trim()
    .min(8, 'Enter a valid WhatsApp number')
    .max(20),
  contact_phone: z.string().trim().min(6).max(25),
  email: z.string().trim().email(),
  address: z.string().trim().min(5).max(300),
  maps_embed_url: urlOrPath.optional().default(''),
  maps_link: urlOrPath.optional().default(''),
  opening_hours: z.string().trim().max(200).optional().default(''),
  instagram_url: urlOrPath.optional().default(''),
  facebook_url: urlOrPath.optional().default(''),
  delivery_info: z.string().trim().max(400).optional().default(''),
  delivery_charge: z.coerce.number().min(0).max(10000),
  free_delivery_threshold: z.coerce.number().min(0).max(100000),
  announcement_text: z.string().trim().max(200).optional().default(''),
  homepage_promo_title: z.string().trim().max(160).optional().default(''),
  homepage_promo_subtitle: z.string().trim().max(300).optional().default(''),
});

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

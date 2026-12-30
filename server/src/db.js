import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { config } from './config.js';

const dbDir = path.dirname(config.sqlitePath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new DatabaseSync(config.sqlitePath);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin', 'staff')) DEFAULT 'staff',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      accent_color TEXT NOT NULL DEFAULT '#FFF3EB',
      is_visible INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      sku TEXT NOT NULL DEFAULT '',
      category_id INTEGER NOT NULL,
      brand TEXT NOT NULL DEFAULT 'VIVAAN',
      price REAL NOT NULL,
      discount_price REAL,
      description TEXT NOT NULL,
      short_description TEXT NOT NULL DEFAULT '',
      features_json TEXT NOT NULL DEFAULT '[]',
      specifications_json TEXT NOT NULL DEFAULT '{}',
      age_group TEXT NOT NULL DEFAULT '3-8 Years',
      colors_json TEXT NOT NULL DEFAULT '[]',
      images_json TEXT NOT NULL DEFAULT '[]',
      stock INTEGER NOT NULL DEFAULT 0,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_trending INTEGER NOT NULL DEFAULT 0,
      is_bestseller INTEGER NOT NULL DEFAULT 0,
      is_new_arrival INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1,
      rating_avg REAL NOT NULL DEFAULT 4.8,
      review_count INTEGER NOT NULL DEFAULT 0,
      view_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_visible ON products(is_visible);
    CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      author_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_ref TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      instructions TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'whatsapp' CHECK(source IN ('whatsapp', 'manual', 'phone', 'in_store')),
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
      subtotal REAL NOT NULL,
      delivery_charge REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL,
      admin_notes TEXT NOT NULL DEFAULT '',
      whatsapp_message TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER,
      product_name TEXT NOT NULL,
      product_image TEXT NOT NULL DEFAULT '',
      selected_color TEXT NOT NULL DEFAULT '',
      unit_price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      line_total REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('hero', 'promo')) DEFAULT 'hero',
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      badge_text TEXT NOT NULL DEFAULT '',
      cta_text TEXT NOT NULL DEFAULT 'Shop Now',
      cta_link TEXT NOT NULL DEFAULT '/shop',
      image TEXT NOT NULL,
      bg_color TEXT NOT NULL DEFAULT '#FFF4EC',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      rating INTEGER NOT NULL DEFAULT 5,
      quote TEXT NOT NULL,
      tag TEXT NOT NULL DEFAULT 'Verified Parent',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'read', 'replied')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      store_name TEXT NOT NULL DEFAULT 'VIVAAN',
      tagline TEXT NOT NULL DEFAULT 'Premium Toys & Ride-On Wonders',
      logo_url TEXT NOT NULL DEFAULT '',
      whatsapp_number TEXT NOT NULL DEFAULT '918590455472',
      contact_phone TEXT NOT NULL DEFAULT '+91 85904 55472',
      email TEXT NOT NULL DEFAULT 'hello@vivaantoys.in',
      address TEXT NOT NULL DEFAULT 'VIVAAN Toy Store, MG Road, Kochi, Kerala 682016, India',
      maps_embed_url TEXT NOT NULL DEFAULT 'https://www.google.com/maps?q=MG+Road,+Kochi,+Kerala,+India&output=embed',
      maps_link TEXT NOT NULL DEFAULT 'https://maps.google.com/?q=MG+Road,+Kochi,+Kerala,+India',
      opening_hours TEXT NOT NULL DEFAULT 'Mon – Sun: 10:00 AM – 8:30 PM',
      instagram_url TEXT NOT NULL DEFAULT 'https://instagram.com/vivaantoys',
      facebook_url TEXT NOT NULL DEFAULT 'https://facebook.com/vivaantoys',
      delivery_info TEXT NOT NULL DEFAULT 'Fast doorstep delivery across India. Ride-on jeeps ship safely in reinforced boxes with setup support on WhatsApp.',
      delivery_charge REAL NOT NULL DEFAULT 99,
      free_delivery_threshold REAL NOT NULL DEFAULT 2999,
      announcement_text TEXT NOT NULL DEFAULT 'Free Delivery on orders above ₹2,999 • Instant WhatsApp Ordering on +91 85904 55472',
      homepage_promo_title TEXT NOT NULL DEFAULT 'Festival Ride-On Carnival — Up to 28% Off!',
      homepage_promo_subtitle TEXT NOT NULL DEFAULT 'Grab our bestselling 12V 4×4 Electric Jeeps with parental remote control, LED headlights & swing mode.'
    );
  `);
}

export function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function formatProduct(row) {
  if (!row) return null;
  const price = Number(row.price);
  const discountPrice =
    row.discount_price !== null && row.discount_price !== undefined && Number(row.discount_price) > 0 && Number(row.discount_price) < price
      ? Number(row.discount_price)
      : null;
  const discountPercent = discountPrice ? Math.round(((price - discountPrice) / price) * 100) : 0;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    category_id: row.category_id,
    category_name: row.category_name || '',
    category_slug: row.category_slug || '',
    brand: row.brand,
    price,
    discount_price: discountPrice,
    effective_price: discountPrice ?? price,
    discount_percent: discountPercent,
    description: row.description,
    short_description: row.short_description,
    features: safeJsonParse(row.features_json, []),
    specifications: safeJsonParse(row.specifications_json, {}),
    age_group: row.age_group,
    colors: safeJsonParse(row.colors_json, []),
    images: safeJsonParse(row.images_json, []),
    stock: Number(row.stock),
    is_featured: Boolean(row.is_featured),
    is_trending: Boolean(row.is_trending),
    is_bestseller: Boolean(row.is_bestseller),
    is_new_arrival: Boolean(row.is_new_arrival),
    is_visible: Boolean(row.is_visible),
    rating_avg: Number(Number(row.rating_avg || 0).toFixed(1)),
    review_count: Number(row.review_count || 0),
    view_count: Number(row.view_count || 0),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function formatCategory(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    image: row.image,
    accent_color: row.accent_color,
    is_visible: Boolean(row.is_visible),
    sort_order: Number(row.sort_order),
    product_count: Number(row.product_count ?? 0),
    created_at: row.created_at,
  };
}

export function formatBanner(row) {
  if (!row) return null;
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    subtitle: row.subtitle,
    badge_text: row.badge_text,
    cta_text: row.cta_text,
    cta_link: row.cta_link,
    image: row.image,
    bg_color: row.bg_color,
    is_active: Boolean(row.is_active),
    sort_order: Number(row.sort_order),
  };
}

export function getSettings() {
  let row = db.prepare('SELECT * FROM settings WHERE id = 1').get();
  if (!row) {
    db.prepare('INSERT OR IGNORE INTO settings (id, whatsapp_number) VALUES (1, ?)').run(
      config.defaultWhatsAppNumber
    );
    row = db.prepare('SELECT * FROM settings WHERE id = 1').get();
  }
  return {
    ...row,
    delivery_charge: Number(row.delivery_charge),
    free_delivery_threshold: Number(row.free_delivery_threshold),
  };
}

export function generateOrderRef() {
  const year = new Date().getFullYear();
  const row = db
    .prepare("SELECT COUNT(*) AS count FROM orders WHERE order_ref LIKE ?")
    .get(`VIV-${year}-%`);
  const next = Number(row?.count || 0) + 1;
  const suffix = Math.floor(100 + Math.random() * 900);
  return `VIV-${year}-${String(next).padStart(4, '0')}-${suffix}`;
}

export function formatOrderWithItems(orderRow) {
  if (!orderRow) return null;
  const items = db
    .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
    .all(orderRow.id)
    .map((item) => ({
      ...item,
      unit_price: Number(item.unit_price),
      quantity: Number(item.quantity),
      line_total: Number(item.line_total),
    }));
  return {
    ...orderRow,
    subtotal: Number(orderRow.subtotal),
    delivery_charge: Number(orderRow.delivery_charge),
    total: Number(orderRow.total),
    items,
  };
}

export function buildWhatsAppOrderMessage({ orderRef, customer, items, subtotal, deliveryCharge, total }) {
  const lines = [
    `*NEW ORDER ENQUIRY – VIVAAN*`,
    `Order Ref: *${orderRef}*`,
    ``,
    `*Customer Details*`,
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    `Address: ${customer.address}`,
  ];
  if (customer.instructions && customer.instructions.trim()) {
    lines.push(`Delivery Note: ${customer.instructions.trim()}`);
  }
  lines.push(``, `*Ordered Toys (${items.reduce((s, i) => s + i.quantity, 0)} items)*`);
  items.forEach((item, idx) => {
    const colorText = item.selected_color ? ` [${item.selected_color}]` : '';
    lines.push(
      `${idx + 1}. ${item.product_name}${colorText}`,
      `   Qty: ${item.quantity} × ₹${Number(item.unit_price).toLocaleString('en-IN')} = ₹${Number(item.line_total).toLocaleString('en-IN')}`
    );
  });
  lines.push(
    ``,
    `Subtotal: ₹${Number(subtotal).toLocaleString('en-IN')}`,
    `Delivery: ${Number(deliveryCharge) === 0 ? 'FREE' : `₹${Number(deliveryCharge).toLocaleString('en-IN')}`}`,
    `*Grand Total: ₹${Number(total).toLocaleString('en-IN')}*`,
    ``,
    `_Please confirm availability and delivery timeline. Thank you!_`
  );
  return lines.join('\n');
}

export function recalculateProductRating(productId) {
  const stats = db
    .prepare('SELECT COUNT(*) AS cnt, COALESCE(AVG(rating), 0) AS avg_rating FROM reviews WHERE product_id = ?')
    .get(productId);
  db.prepare('UPDATE products SET rating_avg = ?, review_count = ? WHERE id = ?').run(
    Number(stats.cnt) > 0 ? Number(Number(stats.avg_rating).toFixed(1)) : 0,
    Number(stats.cnt),
    productId
  );
}

import { Router } from 'express';
import {
  db,
  formatProduct,
  formatCategory,
  formatBanner,
  getSettings,
  generateOrderRef,
  buildWhatsAppOrderMessage,
  recalculateProductRating,
} from '../db.js';
import {
  reviewSchema,
  createOrderEnquirySchema,
  contactMessageSchema,
  newsletterSchema,
} from '../validation.js';

const router = Router();

// Public Store Settings
router.get('/settings', (_req, res) => {
  res.json({ settings: getSettings() });
});

// Homepage Bundle (single crisp request for ultra-fast load)
router.get('/homepage', (_req, res) => {
  const settings = getSettings();
  const banners = db
    .prepare('SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
    .all()
    .map(formatBanner);

  const categories = db
    .prepare(`
      SELECT c.*, COUNT(CASE WHEN p.is_visible = 1 THEN 1 END) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      WHERE c.is_visible = 1
      GROUP BY c.id
      ORDER BY c.sort_order ASC, c.name ASC
    `)
    .all()
    .map(formatCategory);

  const baseSelect = `
    SELECT p.*, c.name AS category_name, c.slug AS category_slug
    FROM products p
    JOIN categories c ON c.id = p.category_id
    WHERE p.is_visible = 1 AND c.is_visible = 1
  `;

  const featured = db.prepare(`${baseSelect} AND p.is_featured = 1 ORDER BY p.id DESC LIMIT 8`).all().map(formatProduct);
  const bestsellers = db.prepare(`${baseSelect} AND p.is_bestseller = 1 ORDER BY p.view_count DESC LIMIT 8`).all().map(formatProduct);
  const newArrivals = db.prepare(`${baseSelect} AND p.is_new_arrival = 1 ORDER BY p.created_at DESC, p.id DESC LIMIT 8`).all().map(formatProduct);
  const trending = db.prepare(`${baseSelect} AND p.is_trending = 1 ORDER BY p.view_count DESC LIMIT 8`).all().map(formatProduct);
  const deals = db
    .prepare(`${baseSelect} AND p.discount_price IS NOT NULL AND p.discount_price > 0 AND p.discount_price < p.price ORDER BY ((p.price - p.discount_price) / p.price) DESC LIMIT 8`)
    .all()
    .map(formatProduct);

  const testimonials = db
    .prepare('SELECT * FROM testimonials WHERE is_active = 1 ORDER BY id DESC LIMIT 6')
    .all();

  res.json({
    settings,
    heroBanners: banners.filter((b) => b.type === 'hero'),
    promoBanners: banners.filter((b) => b.type === 'promo'),
    categories,
    featured,
    bestsellers,
    newArrivals,
    trending,
    deals,
    testimonials,
  });
});

// Public Categories
router.get('/categories', (_req, res) => {
  const categories = db
    .prepare(`
      SELECT c.*, COUNT(CASE WHEN p.is_visible = 1 THEN 1 END) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      WHERE c.is_visible = 1
      GROUP BY c.id
      ORDER BY c.sort_order ASC, c.name ASC
    `)
    .all()
    .map(formatCategory);
  res.json({ categories });
});

// Filter metadata (brands, age groups, min/max price)
router.get('/filters', (_req, res) => {
  const brands = db
    .prepare('SELECT DISTINCT brand FROM products WHERE is_visible = 1 ORDER BY brand ASC')
    .all()
    .map((r) => r.brand);
  const ageGroups = db
    .prepare('SELECT DISTINCT age_group FROM products WHERE is_visible = 1 ORDER BY age_group ASC')
    .all()
    .map((r) => r.age_group);
  const bounds = db
    .prepare('SELECT MIN(COALESCE(discount_price, price)) AS min_price, MAX(price) AS max_price FROM products WHERE is_visible = 1')
    .get();
  res.json({
    brands,
    ageGroups,
    minPrice: Number(bounds?.min_price ?? 0),
    maxPrice: Number(bounds?.max_price ?? 30000),
  });
});

// Public Products Search, Filter, Sort & Pagination
router.get('/products', (req, res) => {
  const {
    search = '',
    category = '',
    brand = '',
    age = '',
    minPrice,
    maxPrice,
    inStock,
    featured,
    trending,
    bestseller,
    newArrival,
    deals,
    sort = 'popular',
    page = '1',
    limit = '12',
  } = req.query;

  const where = ['p.is_visible = 1', 'c.is_visible = 1'];
  const params = [];

  if (String(search).trim()) {
    const q = `%${String(search).trim()}%`;
    where.push('(p.name LIKE ? OR p.brand LIKE ? OR p.short_description LIKE ? OR p.sku LIKE ? OR c.name LIKE ?)');
    params.push(q, q, q, q, q);
  }
  if (String(category).trim()) {
    where.push('c.slug = ?');
    params.push(String(category).trim());
  }
  if (String(brand).trim()) {
    where.push('LOWER(p.brand) = LOWER(?)');
    params.push(String(brand).trim());
  }
  if (String(age).trim()) {
    where.push('LOWER(p.age_group) = LOWER(?)');
    params.push(String(age).trim());
  }
  if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
    where.push('COALESCE(NULLIF(p.discount_price, 0), p.price) >= ?');
    params.push(Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    where.push('COALESCE(NULLIF(p.discount_price, 0), p.price) <= ?');
    params.push(Number(maxPrice));
  }
  if (inStock === 'true' || inStock === '1') {
    where.push('p.stock > 0');
  }
  if (featured === 'true' || featured === '1') where.push('p.is_featured = 1');
  if (trending === 'true' || trending === '1') where.push('p.is_trending = 1');
  if (bestseller === 'true' || bestseller === '1') where.push('p.is_bestseller = 1');
  if (newArrival === 'true' || newArrival === '1') where.push('p.is_new_arrival = 1');
  if (deals === 'true' || deals === '1') {
    where.push('p.discount_price IS NOT NULL AND p.discount_price > 0 AND p.discount_price < p.price');
  }

  let orderBy = 'p.is_bestseller DESC, p.view_count DESC, p.id DESC';
  switch (String(sort)) {
    case 'price_asc':
      orderBy = 'COALESCE(NULLIF(p.discount_price, 0), p.price) ASC';
      break;
    case 'price_desc':
      orderBy = 'COALESCE(NULLIF(p.discount_price, 0), p.price) DESC';
      break;
    case 'newest':
      orderBy = 'p.created_at DESC, p.id DESC';
      break;
    case 'discount':
      orderBy = 'CASE WHEN p.discount_price IS NOT NULL AND p.discount_price > 0 THEN (p.price - p.discount_price) / p.price ELSE 0 END DESC';
      break;
    default:
      orderBy = 'p.is_bestseller DESC, p.view_count DESC, p.id DESC';
  }

  const pageNum = Math.max(1, Number.parseInt(String(page), 10) || 1);
  const limitNum = Math.min(48, Math.max(1, Number.parseInt(String(limit), 10) || 12));
  const offset = (pageNum - 1) * limitNum;

  const whereSql = `WHERE ${where.join(' AND ')}`;
  const totalRow = db
    .prepare(`SELECT COUNT(*) AS total FROM products p JOIN categories c ON c.id = p.category_id ${whereSql}`)
    .get(...params);
  const total = Number(totalRow?.total || 0);

  const rows = db
    .prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ${whereSql}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `)
    .all(...params, limitNum, offset);

  res.json({
    products: rows.map(formatProduct),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

// Single Product Details by slug or id + reviews + related
router.get('/products/:identifier', (req, res) => {
  const { identifier } = req.params;
  const isNumeric = /^\d+$/.test(identifier);
  const row = db
    .prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE ${isNumeric ? 'p.id = ?' : 'p.slug = ?'} AND p.is_visible = 1
    `)
    .get(isNumeric ? Number(identifier) : identifier);

  if (!row) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  // Increment view count smoothly
  db.prepare('UPDATE products SET view_count = view_count + 1 WHERE id = ?').run(row.id);

  const product = formatProduct({ ...row, view_count: row.view_count + 1 });
  const reviews = db
    .prepare('SELECT id, product_id, author_name, rating, comment, created_at FROM reviews WHERE product_id = ? ORDER BY id DESC')
    .all(row.id);

  const related = db
    .prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.is_visible = 1 AND p.id != ? AND (p.category_id = ? OR p.brand = ?)
      ORDER BY (CASE WHEN p.category_id = ? THEN 0 ELSE 1 END), p.view_count DESC
      LIMIT 4
    `)
    .all(row.id, row.category_id, row.brand, row.category_id)
    .map(formatProduct);

  res.json({ product, reviews, related });
});

// Batch lookup for wishlist / recently viewed products
router.get('/products-by-ids', (req, res) => {
  const rawIds = String(req.query.ids || '')
    .split(',')
    .map((s) => Number.parseInt(s.trim(), 10))
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 24);

  if (!rawIds.length) {
    return res.json({ products: [] });
  }
  const placeholders = rawIds.map(() => '?').join(',');
  const rows = db
    .prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.is_visible = 1 AND p.id IN (${placeholders})
    `)
    .all(...rawIds);

  const map = new Map(rows.map((r) => [r.id, formatProduct(r)]));
  res.json({ products: rawIds.map((id) => map.get(id)).filter(Boolean) });
});

// Submit Customer Product Review
router.post('/products/:id/reviews', (req, res) => {
  const productId = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(productId)) {
    return res.status(400).json({ error: 'Invalid product ID.' });
  }
  const exists = db.prepare('SELECT id FROM products WHERE id = ? AND is_visible = 1').get(productId);
  if (!exists) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid review data.' });
  }
  const { author_name, rating, comment } = parsed.data;
  const info = db
    .prepare('INSERT INTO reviews (product_id, author_name, rating, comment) VALUES (?, ?, ?, ?)')
    .run(productId, author_name, rating, comment);
  recalculateProductRating(productId);
  const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(info.lastInsertRowid);
  const stats = db.prepare('SELECT rating_avg, review_count FROM products WHERE id = ?').get(productId);
  res.status(201).json({
    review,
    rating_avg: Number(stats.rating_avg),
    review_count: Number(stats.review_count),
  });
});

// Create WhatsApp Order Enquiry (always saved as 'pending' — NOT confirmed until sent & verified)
router.post('/orders/enquiry', (req, res) => {
  const parsed = createOrderEnquirySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid order details.' });
  }
  const { customer_name, phone, address, instructions, items } = parsed.data;
  const settings = getSettings();

  const resolvedItems = [];
  for (const reqItem of items) {
    const pRow = db
      .prepare('SELECT id, name, price, discount_price, stock, images_json, is_visible FROM products WHERE id = ?')
      .get(reqItem.product_id);
    if (!pRow || !pRow.is_visible) {
      return res.status(400).json({ error: `One of the products in your cart is no longer available.` });
    }
    const price = Number(pRow.price);
    const unitPrice =
      pRow.discount_price && Number(pRow.discount_price) > 0 && Number(pRow.discount_price) < price
        ? Number(pRow.discount_price)
        : price;
    let images = [];
    try {
      images = JSON.parse(pRow.images_json || '[]');
    } catch {
      images = [];
    }
    resolvedItems.push({
      product_id: pRow.id,
      product_name: pRow.name,
      product_image: images[0] || '',
      selected_color: reqItem.selected_color || '',
      unit_price: unitPrice,
      quantity: reqItem.quantity,
      line_total: unitPrice * reqItem.quantity,
    });
  }

  const subtotal = resolvedItems.reduce((sum, i) => sum + i.line_total, 0);
  const deliveryCharge =
    settings.free_delivery_threshold > 0 && subtotal >= settings.free_delivery_threshold
      ? 0
      : Number(settings.delivery_charge || 0);
  const total = subtotal + deliveryCharge;
  const orderRef = generateOrderRef();

  const whatsappMessage = buildWhatsAppOrderMessage({
    orderRef,
    customer: { name: customer_name, phone, address, instructions },
    items: resolvedItems,
    subtotal,
    deliveryCharge,
    total,
  });

  const cleanWa = String(settings.whatsapp_number || '918590455472').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(whatsappMessage)}`;

  const orderInfo = db
    .prepare(`
      INSERT INTO orders (
        order_ref, customer_name, phone, address, instructions,
        source, status, subtotal, delivery_charge, total, admin_notes, whatsapp_message
      ) VALUES (?, ?, ?, ?, ?, 'whatsapp', 'pending', ?, ?, ?, 'Pending WhatsApp confirmation from customer.', ?)
    `)
    .run(orderRef, customer_name, phone, address, instructions || '', subtotal, deliveryCharge, total, whatsappMessage);

  const orderId = Number(orderInfo.lastInsertRowid);
  const insertItem = db.prepare(`
    INSERT INTO order_items (
      order_id, product_id, product_name, product_image, selected_color, unit_price, quantity, line_total
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const item of resolvedItems) {
    insertItem.run(
      orderId,
      item.product_id,
      item.product_name,
      item.product_image,
      item.selected_color,
      item.unit_price,
      item.quantity,
      item.line_total
    );
  }

  res.status(201).json({
    order_ref: orderRef,
    status: 'pending',
    subtotal,
    delivery_charge: deliveryCharge,
    total,
    whatsapp_number: cleanWa,
    whatsapp_message: whatsappMessage,
    whatsapp_url: whatsappUrl,
  });
});

// Contact Enquiry Submission
router.post('/contact', (req, res) => {
  const parsed = contactMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please check the form fields.' });
  }
  const { name, email, phone, subject, message } = parsed.data;
  const info = db
    .prepare('INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, phone || '', subject, message);
  res.status(201).json({ id: Number(info.lastInsertRowid), message: 'Thank you! We received your enquiry and will respond shortly.' });
});

// Newsletter Subscribe
router.post('/newsletter', (req, res) => {
  const parsed = newsletterSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Enter a valid email address.' });
  }
  const email = parsed.data.email.toLowerCase();
  const existing = db.prepare('SELECT id FROM newsletter_subscribers WHERE email = ?').get(email);
  if (existing) {
    return res.json({ alreadySubscribed: true, message: 'You are already part of the VIVAAN family!' });
  }
  db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run(email);
  res.status(201).json({ message: 'Welcome to VIVAAN! You will receive our newest drops and festival offers.' });
});

export default router;

import { Router } from 'express';
import {
  db,
  formatProduct,
  formatCategory,
  formatBanner,
  formatOrderWithItems,
  getSettings,
  generateOrderRef,
  buildWhatsAppOrderMessage,
} from '../db.js';
import { requireAuth, requireRole, hashPassword } from '../auth.js';
import {
  categorySchema,
  productSchema,
  adminCreateOrderSchema,
  updateOrderStatusSchema,
  bannerSchema,
  settingsSchema,
  createUserSchema,
  slugify,
} from '../validation.js';
import { upload } from '../upload.js';

const router = Router();

// All admin routes require valid authentication token
router.use(requireAuth);

// --- Dashboard Overview ---
router.get('/dashboard', (_req, res) => {
  const totalProducts = Number(db.prepare('SELECT COUNT(*) AS c FROM products').get().c);
  const visibleProducts = Number(db.prepare('SELECT COUNT(*) AS c FROM products WHERE is_visible = 1').get().c);
  const totalCategories = Number(db.prepare('SELECT COUNT(*) AS c FROM categories').get().c);
  const totalOrders = Number(db.prepare('SELECT COUNT(*) AS c FROM orders').get().c);
  const pendingOrders = Number(db.prepare("SELECT COUNT(*) AS c FROM orders WHERE status = 'pending'").get().c);
  const completedOrders = Number(db.prepare("SELECT COUNT(*) AS c FROM orders WHERE status = 'delivered'").get().c);
  const totalSales = Number(
    db
      .prepare("SELECT COALESCE(SUM(total), 0) AS s FROM orders WHERE status IN ('confirmed', 'processing', 'shipped', 'delivered')")
      .get().s
  );
  const newMessages = Number(db.prepare("SELECT COUNT(*) AS c FROM contact_messages WHERE status = 'new'").get().c);
  const subscribers = Number(db.prepare('SELECT COUNT(*) AS c FROM newsletter_subscribers').get().c);

  const lowStockProducts = db
    .prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.stock <= 5
      ORDER BY p.stock ASC, p.name ASC
      LIMIT 8
    `)
    .all()
    .map(formatProduct);

  const recentOrders = db
    .prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 6')
    .all()
    .map(formatOrderWithItems);

  const statusBreakdown = db
    .prepare('SELECT status, COUNT(*) AS count FROM orders GROUP BY status')
    .all();

  res.json({
    stats: {
      totalProducts,
      visibleProducts,
      totalCategories,
      totalOrders,
      pendingOrders,
      completedOrders,
      totalSales,
      newMessages,
      subscribers,
    },
    lowStockProducts,
    recentOrders,
    statusBreakdown,
  });
});

// --- Multi-Image Upload ---
router.post('/upload', (req, res) => {
  upload.array('images', 8)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Image upload failed.' });
    }
    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({ error: 'Please select at least one image file.' });
    }
    const urls = files.map((file) => `/uploads/${file.filename}`);
    res.status(201).json({ urls });
  });
});

// --- Products CRUD ---
router.get('/products', (req, res) => {
  const { search = '', category_id = '', visibility = '' } = req.query;
  const where = [];
  const params = [];
  if (String(search).trim()) {
    const q = `%${String(search).trim()}%`;
    where.push('(p.name LIKE ? OR p.sku LIKE ? OR p.brand LIKE ?)');
    params.push(q, q, q);
  }
  if (category_id && /^\d+$/.test(String(category_id))) {
    where.push('p.category_id = ?');
    params.push(Number(category_id));
  }
  if (visibility === 'visible') where.push('p.is_visible = 1');
  if (visibility === 'hidden') where.push('p.is_visible = 0');
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const rows = db
    .prepare(`
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ${whereSql}
      ORDER BY p.id DESC
    `)
    .all(...params);
  res.json({ products: rows.map(formatProduct) });
});

router.post('/products', (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data.' });
  }
  const d = parsed.data;
  const cat = db.prepare('SELECT id FROM categories WHERE id = ?').get(d.category_id);
  if (!cat) {
    return res.status(400).json({ error: 'Selected category does not exist.' });
  }
  if (d.discount_price && d.discount_price >= d.price) {
    return res.status(400).json({ error: 'Discount price must be less than regular price.' });
  }
  let slug = d.slug ? slugify(d.slug) : slugify(d.name);
  const existingSlug = db.prepare('SELECT id FROM products WHERE slug = ?').get(slug);
  if (existingSlug) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;

  const info = db
    .prepare(`
      INSERT INTO products (
        name, slug, sku, category_id, brand, price, discount_price,
        description, short_description, features_json, specifications_json,
        age_group, colors_json, images_json, stock,
        is_featured, is_trending, is_bestseller, is_new_arrival, is_visible
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      d.name,
      slug,
      d.sku || '',
      d.category_id,
      d.brand,
      d.price,
      d.discount_price && d.discount_price > 0 ? d.discount_price : null,
      d.description,
      d.short_description || d.description.slice(0, 140),
      JSON.stringify(d.features),
      JSON.stringify(d.specifications),
      d.age_group,
      JSON.stringify(d.colors),
      JSON.stringify(d.images),
      d.stock,
      d.is_featured ? 1 : 0,
      d.is_trending ? 1 : 0,
      d.is_bestseller ? 1 : 0,
      d.is_new_arrival ? 1 : 0,
      d.is_visible ? 1 : 0
    );

  const row = db
    .prepare('SELECT p.*, c.name AS category_name, c.slug AS category_slug FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?')
    .get(info.lastInsertRowid);
  res.status(201).json({ product: formatProduct(row) });
});

router.put('/products/:id', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });

  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data.' });
  }
  const d = parsed.data;
  if (d.discount_price && d.discount_price >= d.price) {
    return res.status(400).json({ error: 'Discount price must be less than regular price.' });
  }

  let slug = d.slug ? slugify(d.slug) : existing.slug;
  const conflict = db.prepare('SELECT id FROM products WHERE slug = ? AND id != ?').get(slug, id);
  if (conflict) slug = `${slug}-${id}`;

  db.prepare(`
    UPDATE products SET
      name = ?, slug = ?, sku = ?, category_id = ?, brand = ?, price = ?, discount_price = ?,
      description = ?, short_description = ?, features_json = ?, specifications_json = ?,
      age_group = ?, colors_json = ?, images_json = ?, stock = ?,
      is_featured = ?, is_trending = ?, is_bestseller = ?, is_new_arrival = ?, is_visible = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    d.name,
    slug,
    d.sku || '',
    d.category_id,
    d.brand,
    d.price,
    d.discount_price && d.discount_price > 0 ? d.discount_price : null,
    d.description,
    d.short_description || d.description.slice(0, 140),
    JSON.stringify(d.features),
    JSON.stringify(d.specifications),
    d.age_group,
    JSON.stringify(d.colors),
    JSON.stringify(d.images),
    d.stock,
    d.is_featured ? 1 : 0,
    d.is_trending ? 1 : 0,
    d.is_bestseller ? 1 : 0,
    d.is_new_arrival ? 1 : 0,
    d.is_visible ? 1 : 0,
    id
  );

  const row = db
    .prepare('SELECT p.*, c.name AS category_name, c.slug AS category_slug FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?')
    .get(id);
  res.json({ product: formatProduct(row) });
});

router.patch('/products/:id/flags', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });

  const allowed = ['is_featured', 'is_trending', 'is_bestseller', 'is_new_arrival', 'is_visible', 'stock'];
  const updates = [];
  const params = [];
  for (const key of allowed) {
    if (key in req.body) {
      updates.push(`${key} = ?`);
      params.push(key === 'stock' ? Math.max(0, Number.parseInt(req.body[key], 10) || 0) : req.body[key] ? 1 : 0);
    }
  }
  if (!updates.length) return res.status(400).json({ error: 'No valid fields to update.' });
  db.prepare(`UPDATE products SET ${updates.join(', ')}, updated_at = datetime('now') WHERE id = ?`).run(...params, id);

  const row = db
    .prepare('SELECT p.*, c.name AS category_name, c.slug AS category_slug FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?')
    .get(id);
  res.json({ product: formatProduct(row) });
});

router.delete('/products/:id', requireRole('admin', 'staff'), (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);
  if (info.changes === 0) return res.status(404).json({ error: 'Product not found.' });
  res.json({ deleted: true });
});

// --- Categories CRUD ---
router.get('/categories', (_req, res) => {
  const categories = db
    .prepare(`
      SELECT c.*, COUNT(p.id) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id
      ORDER BY c.sort_order ASC, c.name ASC
    `)
    .all()
    .map(formatCategory);
  res.json({ categories });
});

router.post('/categories', (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category data.' });
  }
  const d = parsed.data;
  let slug = d.slug ? slugify(d.slug) : slugify(d.name);
  if (db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug)) {
    slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  }
  const info = db
    .prepare('INSERT INTO categories (name, slug, description, image, accent_color, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(d.name, slug, d.description, d.image, d.accent_color, d.is_visible ? 1 : 0, d.sort_order);
  const row = db.prepare('SELECT *, 0 AS product_count FROM categories WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ category: formatCategory(row) });
});

router.put('/categories/:id', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Category not found.' });

  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category data.' });
  }
  const d = parsed.data;
  let slug = d.slug ? slugify(d.slug) : existing.slug;
  if (db.prepare('SELECT id FROM categories WHERE slug = ? AND id != ?').get(slug, id)) {
    slug = `${slug}-${id}`;
  }
  db.prepare('UPDATE categories SET name = ?, slug = ?, description = ?, image = ?, accent_color = ?, is_visible = ?, sort_order = ? WHERE id = ?').run(
    d.name,
    slug,
    d.description,
    d.image,
    d.accent_color,
    d.is_visible ? 1 : 0,
    d.sort_order,
    id
  );
  const row = db
    .prepare('SELECT c.*, COUNT(p.id) AS product_count FROM categories c LEFT JOIN products p ON p.category_id = c.id WHERE c.id = ? GROUP BY c.id')
    .get(id);
  res.json({ category: formatCategory(row) });
});

router.delete('/categories/:id', requireRole('admin'), (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const count = Number(db.prepare('SELECT COUNT(*) AS c FROM products WHERE category_id = ?').get(id).c);
  if (count > 0) {
    return res.status(409).json({ error: `Cannot delete category with ${count} assigned product(s). Move or delete those products first.` });
  }
  const info = db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  if (info.changes === 0) return res.status(404).json({ error: 'Category not found.' });
  res.json({ deleted: true });
});

// --- Orders Management ---
router.get('/orders', (req, res) => {
  const { search = '', status = '' } = req.query;
  const where = [];
  const params = [];
  if (String(search).trim()) {
    const q = `%${String(search).trim()}%`;
    where.push('(order_ref LIKE ? OR customer_name LIKE ? OR phone LIKE ?)');
    params.push(q, q, q);
  }
  if (String(status).trim() && String(status) !== 'all') {
    where.push('status = ?');
    params.push(String(status).trim());
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM orders ${whereSql} ORDER BY id DESC`).all(...params);
  res.json({ orders: rows.map(formatOrderWithItems) });
});

router.post('/orders', (req, res) => {
  const parsed = adminCreateOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid order data.' });
  }
  const d = parsed.data;
  const settings = getSettings();
  const resolvedItems = [];
  for (const item of d.items) {
    const pRow = db.prepare('SELECT id, name, price, discount_price, images_json FROM products WHERE id = ?').get(item.product_id);
    if (!pRow) return res.status(400).json({ error: 'Selected product not found.' });
    const price = Number(pRow.price);
    const unitPrice = pRow.discount_price && Number(pRow.discount_price) > 0 && Number(pRow.discount_price) < price ? Number(pRow.discount_price) : price;
    let images = [];
    try { images = JSON.parse(pRow.images_json || '[]'); } catch { images = []; }
    resolvedItems.push({
      product_id: pRow.id,
      product_name: pRow.name,
      product_image: images[0] || '',
      selected_color: item.selected_color || '',
      unit_price: unitPrice,
      quantity: item.quantity,
      line_total: unitPrice * item.quantity,
    });
  }
  const subtotal = resolvedItems.reduce((s, i) => s + i.line_total, 0);
  const deliveryCharge = d.delivery_charge !== undefined ? d.delivery_charge : subtotal >= settings.free_delivery_threshold ? 0 : settings.delivery_charge;
  const total = subtotal + deliveryCharge;
  const orderRef = generateOrderRef();
  const whatsappMessage = buildWhatsAppOrderMessage({
    orderRef,
    customer: { name: d.customer_name, phone: d.phone, address: d.address, instructions: d.instructions },
    items: resolvedItems,
    subtotal,
    deliveryCharge,
    total,
  });

  const info = db
    .prepare(`
      INSERT INTO orders (
        order_ref, customer_name, phone, address, instructions,
        source, status, subtotal, delivery_charge, total, admin_notes, whatsapp_message
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(orderRef, d.customer_name, d.phone, d.address, d.instructions || '', d.source, d.status, subtotal, deliveryCharge, total, d.admin_notes || '', whatsappMessage);

  const orderId = Number(info.lastInsertRowid);
  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, product_name, product_image, selected_color, unit_price, quantity, line_total)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const ri of resolvedItems) {
    insertItem.run(orderId, ri.product_id, ri.product_name, ri.product_image, ri.selected_color, ri.unit_price, ri.quantity, ri.line_total);
  }
  const created = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  res.status(201).json({ order: formatOrderWithItems(created) });
});

router.patch('/orders/:id', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Order not found.' });

  const parsed = updateOrderStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid status.' });
  }
  const notes = parsed.data.admin_notes !== undefined ? parsed.data.admin_notes : existing.admin_notes;
  db.prepare("UPDATE orders SET status = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?").run(
    parsed.data.status,
    notes,
    id
  );
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  res.json({ order: formatOrderWithItems(updated) });
});

router.delete('/orders/:id', requireRole('admin'), (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const info = db.prepare('DELETE FROM orders WHERE id = ?').run(id);
  if (info.changes === 0) return res.status(404).json({ error: 'Order not found.' });
  res.json({ deleted: true });
});

// --- Homepage Banners Management ---
router.get('/banners', (_req, res) => {
  const banners = db
    .prepare('SELECT * FROM banners ORDER BY type ASC, sort_order ASC, id ASC')
    .all()
    .map(formatBanner);
  res.json({ banners });
});

router.post('/banners', (req, res) => {
  const parsed = bannerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid banner data.' });
  }
  const d = parsed.data;
  const info = db
    .prepare(`
      INSERT INTO banners (type, title, subtitle, badge_text, cta_text, cta_link, image, bg_color, is_active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(d.type, d.title, d.subtitle, d.badge_text, d.cta_text, d.cta_link, d.image, d.bg_color, d.is_active ? 1 : 0, d.sort_order);
  const row = db.prepare('SELECT * FROM banners WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ banner: formatBanner(row) });
});

router.put('/banners/:id', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const existing = db.prepare('SELECT * FROM banners WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Banner not found.' });
  const parsed = bannerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid banner data.' });
  }
  const d = parsed.data;
  db.prepare(`
    UPDATE banners SET type = ?, title = ?, subtitle = ?, badge_text = ?, cta_text = ?, cta_link = ?, image = ?, bg_color = ?, is_active = ?, sort_order = ?
    WHERE id = ?
  `).run(d.type, d.title, d.subtitle, d.badge_text, d.cta_text, d.cta_link, d.image, d.bg_color, d.is_active ? 1 : 0, d.sort_order, id);
  const row = db.prepare('SELECT * FROM banners WHERE id = ?').get(id);
  res.json({ banner: formatBanner(row) });
});

router.delete('/banners/:id', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const info = db.prepare('DELETE FROM banners WHERE id = ?').run(id);
  if (info.changes === 0) return res.status(404).json({ error: 'Banner not found.' });
  res.json({ deleted: true });
});

// --- Store Settings ---
router.get('/settings', (_req, res) => {
  res.json({ settings: getSettings() });
});

router.put('/settings', requireRole('admin'), (req, res) => {
  const parsed = settingsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid settings.' });
  }
  const d = parsed.data;
  const cleanWa = d.whatsapp_number.replace(/\D/g, '');
  if (cleanWa.length < 8) {
    return res.status(400).json({ error: 'WhatsApp number must include at least 8 digits.' });
  }
  db.prepare(`
    UPDATE settings SET
      store_name = ?, tagline = ?, logo_url = ?, whatsapp_number = ?, contact_phone = ?,
      email = ?, address = ?, maps_embed_url = ?, maps_link = ?, opening_hours = ?,
      instagram_url = ?, facebook_url = ?, delivery_info = ?, delivery_charge = ?,
      free_delivery_threshold = ?, announcement_text = ?,
      homepage_promo_title = ?, homepage_promo_subtitle = ?
    WHERE id = 1
  `).run(
    d.store_name,
    d.tagline,
    d.logo_url,
    cleanWa,
    d.contact_phone,
    d.email,
    d.address,
    d.maps_embed_url,
    d.maps_link,
    d.opening_hours,
    d.instagram_url,
    d.facebook_url,
    d.delivery_info,
    d.delivery_charge,
    d.free_delivery_threshold,
    d.announcement_text,
    d.homepage_promo_title,
    d.homepage_promo_subtitle
  );
  res.json({ settings: getSettings() });
});

// --- Contact Messages & Newsletter ---
router.get('/messages', (_req, res) => {
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC').all();
  const subscribers = db.prepare('SELECT * FROM newsletter_subscribers ORDER BY id DESC').all();
  res.json({ messages, subscribers });
});

router.patch('/messages/:id', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const { status } = req.body;
  if (!['new', 'read', 'replied'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  db.prepare('UPDATE contact_messages SET status = ? WHERE id = ?').run(status, id);
  const row = db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(id);
  res.json({ message: row });
});

router.delete('/messages/:id', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  db.prepare('DELETE FROM contact_messages WHERE id = ?').run(id);
  res.json({ deleted: true });
});

// --- Staff / Admin Users Management (Admin Only) ---
router.get('/users', requireRole('admin'), (_req, res) => {
  const users = db
    .prepare('SELECT id, name, email, role, is_active, created_at FROM users ORDER BY id ASC')
    .all()
    .map((u) => ({ ...u, is_active: Boolean(u.is_active) }));
  res.json({ users });
});

router.post('/users', requireRole('admin'), (req, res) => {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid user details.' });
  }
  const email = parsed.data.email.toLowerCase();
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const info = db
    .prepare('INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)')
    .run(parsed.data.name, email, hashPassword(parsed.data.password), parsed.data.role);
  const user = db.prepare('SELECT id, name, email, role, is_active, created_at FROM users WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ user: { ...user, is_active: Boolean(user.is_active) } });
});

router.patch('/users/:id/toggle', requireRole('admin'), (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (id === req.user.id) {
    return res.status(400).json({ error: 'You cannot deactivate your own account.' });
  }
  const user = db.prepare('SELECT is_active FROM users WHERE id = ?').get(id);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  const next = user.is_active ? 0 : 1;
  db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(next, id);
  res.json({ is_active: Boolean(next) });
});

export default router;

import {
  STATIC_BANNERS,
  STATIC_CATEGORIES,
  STATIC_ORDERS,
  STATIC_PRODUCTS,
  STATIC_REVIEWS,
  STATIC_SETTINGS,
  STATIC_TESTIMONIALS,
} from '../data/catalog';
import type {
  Banner,
  Category,
  ContactMessage,
  NewsletterSubscriber,
  Order,
  Product,
  Review,
  StoreSettings,
} from '../types';

const KEYS = {
  settings: 'vivaan_static_settings',
  categories: 'vivaan_static_categories',
  products: 'vivaan_static_products',
  banners: 'vivaan_static_banners',
  reviews: 'vivaan_static_reviews',
  orders: 'vivaan_static_orders',
  messages: 'vivaan_static_messages',
  subscribers: 'vivaan_static_subscribers',
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function resolveAssetPath(p: string): string {
  if (!p || !p.startsWith('/products/')) return p;
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}${p}`;
}

function computeProduct(p: Product, cats: Category[]): Product {
  const cat = cats.find((c) => c.id === p.category_id);
  const price = Number(p.price);
  const discountPrice =
    p.discount_price && Number(p.discount_price) > 0 && Number(p.discount_price) < price
      ? Number(p.discount_price)
      : null;
  const discountPercent = discountPrice ? Math.round(((price - discountPrice) / price) * 100) : 0;
  return {
    ...p,
    images: (p.images || []).map(resolveAssetPath),
    category_name: cat?.name || p.category_name,
    category_slug: cat?.slug || p.category_slug,
    price,
    discount_price: discountPrice,
    effective_price: discountPrice ?? price,
    discount_percent: discountPercent,
  };
}

function getCategoriesWithCounts(): Category[] {
  const cats = load<Category[]>(KEYS.categories, STATIC_CATEGORIES);
  const prods = load<Product[]>(KEYS.products, STATIC_PRODUCTS);
  return cats
    .map((c) => ({
      ...c,
      image: resolveAssetPath(c.image),
      product_count: prods.filter((p) => p.category_id === c.id && p.is_visible).length,
    }))
    .sort((a, b) => a.sort_order - b.sort_order);
}

function parseBody(body: BodyInit | null | undefined): Record<string, any> {
  if (!body || typeof body !== 'string') return {};
  try {
    return JSON.parse(body);
  } catch {
    return {};
  }
}

function buildWaMessage(params: {
  orderRef: string;
  customer_name: string;
  phone: string;
  address: string;
  instructions: string;
  items: { product_name: string; selected_color: string; quantity: number; unit_price: number; line_total: number }[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
}) {
  const lines = [
    '*NEW ORDER ENQUIRY – VIVAAN*',
    `Order Ref: *${params.orderRef}*`,
    '',
    '*Customer Details*',
    `Name: ${params.customer_name}`,
    `Phone: ${params.phone}`,
    `Address: ${params.address}`,
  ];
  if (params.instructions?.trim()) lines.push(`Delivery Note: ${params.instructions.trim()}`);
  lines.push('', `*Ordered Toys (${params.items.reduce((s, i) => s + i.quantity, 0)} items)*`);
  params.items.forEach((item, idx) => {
    const col = item.selected_color ? ` [${item.selected_color}]` : '';
    lines.push(
      `${idx + 1}. ${item.product_name}${col}`,
      `   Qty: ${item.quantity} × ₹${item.unit_price.toLocaleString('en-IN')} = ₹${item.line_total.toLocaleString('en-IN')}`
    );
  });
  lines.push(
    '',
    `Subtotal: ₹${params.subtotal.toLocaleString('en-IN')}`,
    `Delivery: ${params.deliveryCharge === 0 ? 'FREE' : `₹${params.deliveryCharge.toLocaleString('en-IN')}`}`,
    `*Grand Total: ₹${params.total.toLocaleString('en-IN')}*`,
    '',
    '_Please confirm availability and delivery timeline. Thank you!_'
  );
  return lines.join('\n');
}

export async function handleStaticApi(path: string, options: RequestInit = {}): Promise<any> {
  const method = (options.method || 'GET').toUpperCase();
  const [pathname, rawQs = ''] = path.split('?');
  const qs = new URLSearchParams(rawQs);
  const body = parseBody(options.body);

  const settings = load<StoreSettings>(KEYS.settings, STATIC_SETTINGS);
  const categories = getCategoriesWithCounts();
  const products = load<Product[]>(KEYS.products, STATIC_PRODUCTS).map((p) =>
    computeProduct(p, categories)
  );
  const banners = load<Banner[]>(KEYS.banners, STATIC_BANNERS).map((b) => ({
    ...b,
    image: resolveAssetPath(b.image),
  }));
  const reviews = load<Review[]>(KEYS.reviews, STATIC_REVIEWS);
  const orders = load<Order[]>(KEYS.orders, STATIC_ORDERS).map((o) => ({
    ...o,
    items: (o.items || []).map((it) => ({
      ...it,
      product_image: resolveAssetPath(it.product_image),
    })),
  }));

  // Public endpoints
  if (pathname === '/api/settings' && method === 'GET') {
    return { settings };
  }

  if (pathname === '/api/categories' && method === 'GET') {
    return { categories: categories.filter((c) => c.is_visible) };
  }

  if (pathname === '/api/homepage' && method === 'GET') {
    const visible = products.filter((p) => p.is_visible);
    return {
      settings,
      heroBanners: banners.filter((b) => b.is_active && b.type === 'hero').sort((a, b) => a.sort_order - b.sort_order),
      promoBanners: banners.filter((b) => b.is_active && b.type === 'promo').sort((a, b) => a.sort_order - b.sort_order),
      categories: categories.filter((c) => c.is_visible),
      featured: visible.filter((p) => p.is_featured),
      bestsellers: visible.filter((p) => p.is_bestseller),
      newArrivals: visible.filter((p) => p.is_new_arrival),
      trending: visible.filter((p) => p.is_trending),
      deals: [...visible].filter((p) => p.discount_percent > 0).sort((a, b) => b.discount_percent - a.discount_percent),
      testimonials: STATIC_TESTIMONIALS,
    };
  }

  if (pathname === '/api/filters' && method === 'GET') {
    const visible = products.filter((p) => p.is_visible);
    return {
      brands: Array.from(new Set(visible.map((p) => p.brand))).sort(),
      ageGroups: Array.from(new Set(visible.map((p) => p.age_group))).sort(),
      minPrice: Math.min(...visible.map((p) => p.effective_price), 0),
      maxPrice: Math.max(...visible.map((p) => p.price), 25000),
    };
  }

  if (pathname === '/api/products' && method === 'GET') {
    let list = products.filter((p) => p.is_visible);
    const search = (qs.get('search') || '').trim().toLowerCase();
    const category = qs.get('category') || '';
    const brand = (qs.get('brand') || '').toLowerCase();
    const age = (qs.get('age') || '').toLowerCase();
    const maxPrice = qs.get('maxPrice');
    const minPrice = qs.get('minPrice');
    if (search) {
      list = list.filter((p) =>
        `${p.name} ${p.brand} ${p.sku} ${p.short_description} ${p.category_name}`
          .toLowerCase()
          .includes(search)
      );
    }
    if (category) list = list.filter((p) => p.category_slug === category);
    if (brand) list = list.filter((p) => p.brand.toLowerCase() === brand);
    if (age) list = list.filter((p) => p.age_group.toLowerCase() === age);
    if (minPrice) list = list.filter((p) => p.effective_price >= Number(minPrice));
    if (maxPrice) list = list.filter((p) => p.effective_price <= Number(maxPrice));
    if (qs.get('inStock') === 'true') list = list.filter((p) => p.stock > 0);
    if (qs.get('featured') === 'true') list = list.filter((p) => p.is_featured);
    if (qs.get('trending') === 'true') list = list.filter((p) => p.is_trending);
    if (qs.get('bestseller') === 'true') list = list.filter((p) => p.is_bestseller);
    if (qs.get('newArrival') === 'true') list = list.filter((p) => p.is_new_arrival);

    const sort = qs.get('sort') || 'popular';
    if (sort === 'price_asc') list.sort((a, b) => a.effective_price - b.effective_price);
    else if (sort === 'price_desc') list.sort((a, b) => b.effective_price - a.effective_price);
    else if (sort === 'newest') list.sort((a, b) => b.id - a.id);
    else if (sort === 'discount') list.sort((a, b) => b.discount_percent - a.discount_percent);
    else list.sort((a, b) => b.view_count - a.view_count);

    const page = Math.max(1, Number(qs.get('page') || 1));
    const limit = Math.max(1, Number(qs.get('limit') || 12));
    const start = (page - 1) * limit;
    return {
      products: list.slice(start, start + limit),
      pagination: { page, limit, total: list.length, totalPages: Math.max(1, Math.ceil(list.length / limit)) },
    };
  }

  if (pathname === '/api/products-by-ids' && method === 'GET') {
    const ids = (qs.get('ids') || '').split(',').map((s) => Number(s)).filter(Boolean);
    return { products: ids.map((id) => products.find((p) => p.id === id && p.is_visible)).filter(Boolean) };
  }

  const prodDetailMatch = pathname.match(/^\/api\/products\/([^/]+)$/);
  if (prodDetailMatch && method === 'GET') {
    const idOrSlug = prodDetailMatch[1];
    const product = products.find(
      (p) => (String(p.id) === idOrSlug || p.slug === idOrSlug) && p.is_visible
    );
    if (!product) throw new Error('Product not found');
    const prodReviews = reviews.filter((r) => r.product_id === product.id);
    const related = products
      .filter((p) => p.is_visible && p.id !== product.id && (p.category_id === product.category_id || p.brand === product.brand))
      .slice(0, 4);
    return { product, reviews: prodReviews, related };
  }

  const reviewPostMatch = pathname.match(/^\/api\/products\/(\d+)\/reviews$/);
  if (reviewPostMatch && method === 'POST') {
    const pid = Number(reviewPostMatch[1]);
    const rev: Review = {
      id: Date.now(),
      product_id: pid,
      author_name: String(body.author_name || 'Parent'),
      rating: Number(body.rating || 5),
      comment: String(body.comment || ''),
      created_at: new Date().toISOString(),
    };
    const nextReviews = [rev, ...reviews];
    save(KEYS.reviews, nextReviews);
    const pRevs = nextReviews.filter((r) => r.product_id === pid);
    const avg = Number((pRevs.reduce((s, r) => s + r.rating, 0) / pRevs.length).toFixed(1));
    const nextProds = products.map((p) =>
      p.id === pid ? { ...p, rating_avg: avg, review_count: pRevs.length } : p
    );
    save(KEYS.products, nextProds);
    return { review: rev, rating_avg: avg, review_count: pRevs.length };
  }

  if (pathname === '/api/orders/enquiry' && method === 'POST') {
    const reqItems = Array.isArray(body.items) ? body.items : [];
    const resolvedItems = reqItems
      .map((it: any) => {
        const p = products.find((x) => x.id === Number(it.product_id));
        if (!p) return null;
        return {
          product_id: p.id,
          product_name: p.name,
          product_image: p.images[0] || '',
          selected_color: it.selected_color || '',
          unit_price: p.effective_price,
          quantity: Number(it.quantity || 1),
          line_total: p.effective_price * Number(it.quantity || 1),
        };
      })
      .filter(Boolean) as any[];
    const subtotal = resolvedItems.reduce((s, i) => s + i.line_total, 0);
    const deliveryCharge =
      settings.free_delivery_threshold > 0 && subtotal >= settings.free_delivery_threshold
        ? 0
        : Number(settings.delivery_charge || 0);
    const total = subtotal + deliveryCharge;
    const orderRef = `VIV-${new Date().getFullYear()}-${String(orders.length + 1).padStart(4, '0')}-${Math.floor(100 + Math.random() * 900)}`;
    const whatsappMessage = buildWaMessage({
      orderRef,
      customer_name: body.customer_name || '',
      phone: body.phone || '',
      address: body.address || '',
      instructions: body.instructions || '',
      items: resolvedItems,
      subtotal,
      deliveryCharge,
      total,
    });
    const cleanWa = String(settings.whatsapp_number || '918590455472').replace(/\D/g, '');
    const order: Order = {
      id: Date.now(),
      order_ref: orderRef,
      customer_name: body.customer_name || '',
      phone: body.phone || '',
      address: body.address || '',
      instructions: body.instructions || '',
      source: 'whatsapp',
      status: 'pending',
      subtotal,
      delivery_charge: deliveryCharge,
      total,
      admin_notes: 'Pending WhatsApp confirmation.',
      whatsapp_message: whatsappMessage,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      items: resolvedItems.map((i, idx) => ({ ...i, id: idx + 1, order_id: 0 })),
    };
    save(KEYS.orders, [order, ...orders]);
    return {
      order_ref: orderRef,
      status: 'pending',
      subtotal,
      delivery_charge: deliveryCharge,
      total,
      whatsapp_number: cleanWa,
      whatsapp_message: whatsappMessage,
      whatsapp_url: `https://wa.me/${cleanWa}?text=${encodeURIComponent(whatsappMessage)}`,
    };
  }

  if (pathname === '/api/contact' && method === 'POST') {
    const msgs = load<ContactMessage[]>(KEYS.messages, []);
    const msg: ContactMessage = {
      id: Date.now(),
      name: body.name || '',
      email: body.email || '',
      phone: body.phone || '',
      subject: body.subject || '',
      message: body.message || '',
      status: 'new',
      created_at: new Date().toISOString(),
    };
    save(KEYS.messages, [msg, ...msgs]);
    return { id: msg.id, message: 'Thank you! We received your enquiry and will respond shortly.' };
  }

  if (pathname === '/api/newsletter' && method === 'POST') {
    const subs = load<NewsletterSubscriber[]>(KEYS.subscribers, []);
    const email = String(body.email || '').toLowerCase();
    if (!subs.some((s) => s.email === email)) {
      save(KEYS.subscribers, [{ id: Date.now(), email, created_at: new Date().toISOString() }, ...subs]);
    }
    return { message: 'Welcome to VIVAAN! You will receive our newest drops and festival offers.' };
  }

  // Browser-mode admin login (explicitly documented for static hosting)
  if (pathname === '/api/auth/login' && method === 'POST') {
    const email = String(body.email || '').toLowerCase();
    const pass = String(body.password || '');
    if (email === 'admin@vivaan.in' && pass === 'VivaanAdmin@2026') {
      return { token: 'static-admin-session', user: { id: 1, name: 'VIVAAN Admin', email, role: 'admin' } };
    }
    if (email === 'staff@vivaan.in' && pass === 'VivaanStaff@2026') {
      return { token: 'static-staff-session', user: { id: 2, name: 'Store Manager', email, role: 'staff' } };
    }
    throw new Error('Invalid email or password.');
  }
  if (pathname === '/api/auth/me') {
    return { user: { id: 1, name: 'VIVAAN Admin', email: 'admin@vivaan.in', role: 'admin' } };
  }

  // Admin endpoints (stored in browser localStorage on static hosting)
  if (pathname === '/api/admin/dashboard') {
    const msgs = load<ContactMessage[]>(KEYS.messages, []);
    const subs = load<NewsletterSubscriber[]>(KEYS.subscribers, []);
    const breakdown: Record<string, number> = {};
    orders.forEach((o) => { breakdown[o.status] = (breakdown[o.status] || 0) + 1; });
    return {
      stats: {
        totalProducts: products.length,
        visibleProducts: products.filter((p) => p.is_visible).length,
        totalCategories: categories.length,
        totalOrders: orders.length,
        pendingOrders: orders.filter((o) => o.status === 'pending').length,
        completedOrders: orders.filter((o) => o.status === 'delivered').length,
        totalSales: orders.filter((o) => ['confirmed', 'processing', 'shipped', 'delivered'].includes(o.status)).reduce((s, o) => s + o.total, 0),
        newMessages: msgs.filter((m) => m.status === 'new').length,
        subscribers: subs.length,
      },
      lowStockProducts: products.filter((p) => p.stock <= 5),
      recentOrders: orders.slice(0, 6),
      statusBreakdown: Object.entries(breakdown).map(([status, count]) => ({ status, count })),
    };
  }
  if (pathname === '/api/admin/products' && method === 'GET') {
    const q = (qs.get('search') || '').toLowerCase();
    return { products: q ? products.filter((p) => `${p.name} ${p.sku} ${p.brand}`.toLowerCase().includes(q)) : products };
  }
  if (pathname === '/api/admin/products' && method === 'POST') {
    const slug = String(body.name || 'toy').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36).slice(-3);
    const created = computeProduct({ ...body, id: Date.now(), slug, rating_avg: 0, review_count: 0, view_count: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() } as Product, categories);
    save(KEYS.products, [created, ...products]);
    return { product: created };
  }
  const prodEdit = pathname.match(/^\/api\/admin\/products\/(\d+)(\/flags)?$/);
  if (prodEdit) {
    const id = Number(prodEdit[1]);
    if (method === 'DELETE') {
      save(KEYS.products, products.filter((p) => p.id !== id));
      return { deleted: true };
    }
    const updatedList = products.map((p) => (p.id === id ? computeProduct({ ...p, ...body }, categories) : p));
    save(KEYS.products, updatedList);
    return { product: updatedList.find((p) => p.id === id) };
  }
  if (pathname === '/api/admin/categories' && method === 'GET') return { categories };
  if (pathname === '/api/admin/categories' && method === 'POST') {
    const slug = String(body.name || 'cat').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const created: Category = { id: Date.now(), name: body.name, slug, description: body.description || '', image: body.image || '/products/mj136n-fm-rubico-jeep.jpeg', accent_color: body.accent_color || '#FFF3EB', is_visible: body.is_visible !== false, sort_order: Number(body.sort_order || 0), product_count: 0 };
    save(KEYS.categories, [...categories, created]);
    return { category: created };
  }
  if (pathname === '/api/admin/orders' && method === 'GET') return { orders };
  const orderPatch = pathname.match(/^\/api\/admin\/orders\/(\d+)$/);
  if (orderPatch && method === 'PATCH') {
    const id = Number(orderPatch[1]);
    const next = orders.map((o) => (o.id === id ? { ...o, status: body.status || o.status, admin_notes: body.admin_notes ?? o.admin_notes } : o));
    save(KEYS.orders, next);
    return { order: next.find((o) => o.id === id) };
  }
  if (pathname === '/api/admin/banners' && method === 'GET') return { banners };
  if (pathname === '/api/admin/settings' && method === 'GET') return { settings };
  if (pathname === '/api/admin/settings' && method === 'PUT') {
    const next = { ...settings, ...body };
    save(KEYS.settings, next);
    return { settings: next };
  }
  if (pathname === '/api/admin/messages') {
    return { messages: load(KEYS.messages, []), subscribers: load(KEYS.subscribers, []) };
  }
  if (pathname === '/api/admin/users') {
    return { users: [{ id: 1, name: 'VIVAAN Admin', email: 'admin@vivaan.in', role: 'admin', is_active: true }] };
  }

  return {};
}

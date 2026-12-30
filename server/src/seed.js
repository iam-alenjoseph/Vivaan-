import { config } from './config.js';
import { db, initSchema, recalculateProductRating, buildWhatsAppOrderMessage } from './db.js';
import { hashPassword } from './auth.js';

export function seedDatabase({ force = false } = {}) {
  initSchema();

  // Always ensure settings row exists
  const existingSettings = db.prepare('SELECT id FROM settings WHERE id = 1').get();
  if (!existingSettings) {
    db.prepare(`
      INSERT INTO settings (
        id, store_name, tagline, whatsapp_number, contact_phone, email,
        address, maps_embed_url, maps_link, opening_hours,
        instagram_url, facebook_url, delivery_info, delivery_charge,
        free_delivery_threshold, announcement_text, homepage_promo_title, homepage_promo_subtitle
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'VIVAAN',
      'Premium Electric Ride-On 4×4 Jeeps & Kids Vehicles',
      config.defaultWhatsAppNumber,
      '+91 85904 55472',
      'hello@vivaantoys.in',
      'VIVAAN Toy Store, MG Road, Kochi, Kerala 682016, India',
      'https://www.google.com/maps?q=MG+Road,+Kochi,+Kerala,+India&output=embed',
      'https://maps.google.com/?q=MG+Road,+Kochi,+Kerala,+India',
      'Monday – Sunday: 10:00 AM – 8:30 PM',
      'https://instagram.com/vivaantoys',
      'https://facebook.com/vivaantoys',
      'Pan-India safe delivery in 3–7 business days. All 4×4 electric ride-on jeeps ship in protective reinforced cartons with video assembly support via WhatsApp.',
      0,
      2999,
      'Free Delivery on all 4×4 Ride-On Jeeps  •  Order directly on WhatsApp: +91 85904 55472  •  100% Genuine Baybee, Playland & Littlepup',
      'Mega 4×4 Ride-On Carnival — Up to 26% Off!',
      'Discover our real in-stock collection of 12V dual-battery electric jeeps & excavators featuring 4-motor power, parental 2.4G remote control, LED windshields & swing mode.'
    );
  }

  // Ensure default admin & staff accounts exist
  const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get(config.seedAdminEmail);
  if (!adminExists) {
    db.prepare(
      'INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)'
    ).run('VIVAAN Admin', config.seedAdminEmail, hashPassword(config.seedAdminPassword), 'admin');
  }
  const staffExists = db.prepare('SELECT id FROM users WHERE email = ?').get(config.seedStaffEmail);
  if (!staffExists) {
    db.prepare(
      'INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)'
    ).run('Store Manager', config.seedStaffEmail, hashPassword(config.seedStaffPassword), 'staff');
  }

  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (productCount > 0 && !force) {
    return;
  }

  if (force) {
    db.exec('DELETE FROM order_items; DELETE FROM orders; DELETE FROM reviews; DELETE FROM products; DELETE FROM categories; DELETE FROM banners; DELETE FROM testimonials;');
  }

  // Clean categories strictly matching ONLY the 14 uploaded ride-on & vehicle products!
  // (Admins can add/edit/delete any additional categories at any time from the Admin Dashboard.)
  const categoriesData = [
    {
      name: 'Big Size 4×4 Jeeps',
      slug: 'big-size-4x4-jeeps',
      description: 'Extra-large 12V 4-motor SUVs & UTV buggies built for ages 2–12 years.',
      image: '/products/mj136n-fm-rubico-jeep.jpeg',
      accent_color: '#FFEDE5',
      sort_order: 1,
    },
    {
      name: 'Remote Control Toys',
      slug: 'remote-control-toys',
      description: '2.4GHz wireless parental remote ride-ons with dual child/parent drive.',
      image: '/products/mj204-fm-utv-rxp-jeep.jpeg',
      accent_color: '#E0F2FE',
      sort_order: 2,
    },
    {
      name: 'Police & Rescue Jeeps',
      slug: 'police-rescue-jeeps',
      description: 'Glowing LED windshield patrol jeeps with roof sirens & matte painted finishes.',
      image: '/products/mj178p-fm-painted-police-jeep.jpeg',
      accent_color: '#EEF2FF',
      sort_order: 3,
    },
    {
      name: 'Cars & Vehicles',
      slug: 'cars-and-vehicles',
      description: 'Classic G-style & rugged off-road 4×4 electric jeeps with swing mode.',
      image: '/products/mj180-fm-classic-jeep.jpeg',
      accent_color: '#FEF9C3',
      sort_order: 4,
    },
    {
      name: 'Electronic Toys',
      slug: 'electronic-toys',
      description: 'Double-battery ride-ons with USB/AUX/Bluetooth music & projector LED lights.',
      image: '/products/mj197-fm-zenvor-jeep.jpeg',
      accent_color: '#CCFBF1',
      sort_order: 5,
    },
    {
      name: 'Construction Trucks',
      slug: 'construction-trucks',
      description: 'Battery-operated JCB excavator trucks with interactive scooping arms.',
      image: '/products/et-601-excavator-truck.jpeg',
      accent_color: '#FEF3C7',
      sort_order: 6,
    },
  ];

  const insertCat = db.prepare(`
    INSERT INTO categories (name, slug, description, image, accent_color, is_visible, sort_order)
    VALUES (?, ?, ?, ?, ?, 1, ?)
  `);
  const catIds = {};
  for (const c of categoriesData) {
    const info = insertCat.run(c.name, c.slug, c.description, c.image, c.accent_color, c.sort_order);
    catIds[c.slug] = Number(info.lastInsertRowid);
  }

  // STRICTLY ONLY the 14 real uploaded product images from /product image / — NO extra fake products!
  const productsData = [
    {
      name: 'MJ136N-FM Rubico Big Size 4×4 Jeep',
      slug: 'mj136n-fm-rubico-big-size-4x4-jeep',
      sku: 'MJ136N-FM',
      category_id: catIds['big-size-4x4-jeeps'],
      brand: 'Baybee',
      price: 21999,
      discount_price: 16499,
      short_description: 'Big Size 12V 12AH 4-motor Rubico 4×4 Jeep with swing mode, bright LED headlights & all-terrain tyres.',
      description:
        'Meet the ultimate backyard explorer! The Baybee MJ136N-FM Rubico Big Size 4×4 Jeep packs four high-torque drive motors and a heavy-duty 12V 12AH rechargeable battery for longer adventures. Featuring comfortable dual-rider seating, relaxing swing mode, durable anti-slip all-terrain tyres, and blazing LED light bars, it turns every driveway and park visit into an unforgettable ride.',
      features: [
        '4 powerful drive motors with 12V 12AH big battery',
        'Built-in gentle Swing Mode for indoor entertainment',
        'Bright front LED headlights & overhead spot bar',
        'Durable anti-slip all-terrain tyres for multi-surface grip',
        'Includes 12V charger & wireless parental remote control',
      ],
      specifications: {
        'Model Code': 'MJ136N-FM',
        Battery: '12V 12AH Rechargeable',
        Motors: '4 Motor 4×4 Drive',
        Dimensions: '150 × 95 × 90 cm',
        'Swing Mode': 'Yes',
        Charger: '12V 1000mA Included',
        'Available Colors': 'Red, Orange, Black',
      },
      age_group: '3-10 Years',
      colors: ['Orange', 'Red', 'Black'],
      images: ['/products/mj136n-fm-rubico-jeep.jpeg'],
      stock: 8,
      is_featured: 1,
      is_trending: 1,
      is_bestseller: 1,
      is_new_arrival: 0,
    },
    {
      name: 'MJ137N-FM Rampage Big Size 4×4 Jeep',
      slug: 'mj137n-fm-rampage-big-size-4x4-jeep',
      sku: 'MJ137N-FM',
      category_id: catIds['big-size-4x4-jeeps'],
      brand: 'Baybee',
      price: 20999,
      discount_price: 15899,
      short_description: 'Dual-speed 4×4 Rampage Jeep with 2.4GHz wireless remote, 12V 9AH big battery & swing mode.',
      description:
        'Built for fearless young drivers aged 3 to 10 years, the Baybee Rampage MJ137N-FM delivers rugged Interceptor styling with dual-speed control (High/Low). Parents stay comfortably in command using the 2.4G wireless remote controller while kids enjoy thrilling LED illumination, chunky trail tyres, and smooth swing action.',
      features: [
        'Dual Speed High/Low mode powered by 4 motors',
        '2.4GHz wireless parental remote control',
        '12V 9AH big battery with 12V charger included',
        'Swing mode & bright multi-LED front lamps',
        'Extra-wide body (160 cm) for comfortable sibling rides',
      ],
      specifications: {
        'Model Code': 'MJ137N-FM',
        Battery: '12V 9AH Rechargeable',
        Motors: '4 Motor Drive',
        Dimensions: '160 × 95 × 80 cm',
        'Remote Control': '2.4G Wireless Dual Speed',
        'Swing Mode': 'Yes',
        'Available Colors': 'Red, Black, Orange',
      },
      age_group: '3-10 Years',
      colors: ['Red', 'Black', 'Orange'],
      images: ['/products/mj137n-fm-rampage-jeep.jpeg'],
      stock: 6,
      is_featured: 1,
      is_trending: 1,
      is_bestseller: 1,
      is_new_arrival: 1,
    },
    {
      name: 'MJ204-FM Big Size UTV RXP 4×4 Jeep',
      slug: 'mj204-fm-big-size-utv-rxp-4x4-jeep',
      sku: 'MJ204-FM',
      category_id: catIds['big-size-4x4-jeeps'],
      brand: 'Baybee',
      price: 24999,
      discount_price: 18999,
      short_description: 'Show-stopping 2–12 yrs Big Size UTV RXP buggy with RGB windshield lights, fog lamps & 4 big motors.',
      description:
        'The flagship beast of the VIVAAN garage! The Baybee MJ204-FM UTV RXP combines sporty off-road buggy geometry with 4 extra-large motors, a massive 12V battery, dazzling RGB LED & front shield lights, fog lamps, easy-open side doors, and a 2.4GHz parental remote. Built roomy enough for growing explorers up to 12 years.',
      features: [
        'Extra-large UTV RXP frame rated for ages 2–12 years',
        '4 big drive motors with 12V high-capacity battery',
        'RGB front shield LEDs & bright fog lamp lighting',
        'Easy entry/exit side doors & swing mode',
        '2.4G wireless parental remote control included',
      ],
      specifications: {
        'Model Code': 'MJ204-FM',
        Battery: '12V Big Battery',
        Motors: '4 Big Motors',
        Dimensions: '132 × 91 × 96 cm',
        Lighting: 'RGB Shield + Fog Lamps',
        'Swing Mode': 'Yes',
        'Available Colors': 'Red, Orange, F-Green',
      },
      age_group: '2-12 Years',
      colors: ['F-Green', 'Red', 'Orange'],
      images: ['/products/mj204-fm-utv-rxp-jeep.jpeg'],
      stock: 4,
      is_featured: 1,
      is_trending: 1,
      is_bestseller: 1,
      is_new_arrival: 1,
    },
    {
      name: 'ET-601 Electric JCB Excavator Truck',
      slug: 'et-601-electric-jcb-excavator-truck',
      sku: 'ET-601',
      category_id: catIds['construction-trucks'],
      brand: 'Elvish',
      price: 9499,
      discount_price: 6999,
      short_description: 'Ride-on JCB construction excavator with working manual digger arm, 6V battery & remote control.',
      description:
        'Little builders will love scooping, digging, and driving with the ET-601 Electric Excavator Truck! Powered by a 6V battery and double motors, it features a smooth manual-movement digger arm and bucket, stable wide tyres for indoor or sand-pit play, and an easy parental remote control.',
      features: [
        'Interactive manual digger arm & scooping bucket',
        '6V rechargeable battery with double motor drive',
        'Includes child-safe parental remote control',
        'Wide anti-slip wheels safe for tiles & outdoor play',
        'Ergonomic seat with sturdy steering control',
      ],
      specifications: {
        'Model Code': 'ET-601',
        Battery: '6V Rechargeable',
        Motors: 'Double Motor',
        Dimensions: '87 × 46 × 69 cm',
        'Arm Control': 'Manual Movement',
        'Remote Control': 'Included',
        'Available Colors': 'Red, Golden Yellow',
      },
      age_group: '2-5 Years',
      colors: ['Golden Yellow', 'Red'],
      images: ['/products/et-601-excavator-truck.jpeg'],
      stock: 11,
      is_featured: 1,
      is_trending: 1,
      is_bestseller: 1,
      is_new_arrival: 1,
    },
    {
      name: 'MJ175-FM Offroad 4×4 Jeep',
      slug: 'mj175-fm-offroad-4x4-jeep',
      sku: 'MJ175-FM',
      category_id: catIds['cars-and-vehicles'],
      brand: 'Baybee',
      price: 14999,
      discount_price: 11499,
      short_description: 'Dazzling LED front-glass 4×4 jeep with double battery, 4 motors, big wheels & swing mode.',
      description:
        'Turn evening playtime into a light show! The Baybee MJ175-FM Offroad Jeep features a brilliant illuminated LED windshield, double 12V battery power (4.5AH×2), 4×45W motors, big rugged tyres, and gentle swing mode for effortless fun indoors and outdoors.',
      features: [
        'Illuminated LED front glass & realistic headlamps',
        'Double battery (12V 4.5AH×2) for extended playtime',
        '4×45W motors with 3–4 km/h safe cruising speed',
        'Swing mode & oversized rugged tyres',
        '2.4GHz remote control support',
      ],
      specifications: {
        'Model Code': 'MJ175-FM',
        Battery: '12V 4.5AH × 2 (Double)',
        Motors: '4 × 45W (12V)',
        Dimensions: '105 × 70 × 70 cm',
        'Max Load': '25 kg',
        Speed: '3–4 km/h',
        'Available Colors': 'Red, Blue, Black',
      },
      age_group: '2-6 Years',
      colors: ['Red', 'Blue', 'Black'],
      images: ['/products/mj175-fm-offroad-jeep.jpeg'],
      stock: 9,
      is_featured: 0,
      is_trending: 1,
      is_bestseller: 0,
      is_new_arrival: 0,
    },
    {
      name: 'MJ176-FM Offroad 4×4 Multimedia Jeep',
      slug: 'mj176-fm-offroad-4x4-multimedia-jeep',
      sku: 'MJ176-FM',
      category_id: catIds['electronic-toys'],
      brand: 'Baybee',
      price: 15499,
      discount_price: 11999,
      short_description: 'Feature-packed 4×4 ride-on with USB/AUX/Bluetooth music console, opening doors & remote drive.',
      description:
        'Play their favourite rhymes while they cruise! The Baybee MJ176-FM pairs double-battery 4-motor performance with a built-in multimedia dashboard supporting USB, AUX, and Bluetooth audio. Dual control lets kids steer with the foot accelerator or parents guide via the 2.4G remote.',
      features: [
        'Built-in USB, AUX & Bluetooth music system with stories',
        'Realistic opening doors & responsive foot accelerator',
        'Double battery (12V 4.5AH×2) + 4×45W motors',
        'Swing mode & 2.4GHz wireless parental remote',
        'Big rugged off-road wheels',
      ],
      specifications: {
        'Model Code': 'MJ176-FM',
        Battery: '12V 4.5AH × 2',
        Motors: '4 × 45W',
        Dimensions: '105 × 70 × 70 cm',
        'Max Load': '25 kg',
        Multimedia: 'USB / AUX / Bluetooth',
        'Available Colors': 'Red, Black, Blue, Grey',
      },
      age_group: '2-6 Years',
      colors: ['Red', 'Black', 'Blue', 'Grey'],
      images: ['/products/mj176-fm-offroad-jeep.jpeg'],
      stock: 7,
      is_featured: 1,
      is_trending: 0,
      is_bestseller: 1,
      is_new_arrival: 0,
    },
    {
      name: 'MJ177-FM Offroad 4×4 Swing Jeep',
      slug: 'mj177-fm-offroad-4x4-swing-jeep',
      sku: 'MJ177-FM',
      category_id: catIds['electronic-toys'],
      brand: 'Baybee',
      price: 15299,
      discount_price: 11799,
      short_description: 'Sleek 4×4 jeep featuring lighted windshield, forward/reverse gear, multimedia console & swing mode.',
      description:
        'Combining bold off-road presence with parent-friendly safety, the Baybee MJ177-FM gives little drivers forward & reverse gears, Bluetooth storytelling console, bright windshield lights, and a fun swing mode powered by a dependable 12V double-battery setup.',
      features: [
        'Front & reverse gear switch with on/off dashboard',
        'USB, AUX & Bluetooth multimedia panel',
        'Front glass with LED light bar & big wheels',
        'Smooth Swing Mode + 2.4GHz parental drive',
        'Double 12V 4.5AH battery with 1000mA charger',
      ],
      specifications: {
        'Model Code': 'MJ177-FM',
        Battery: '12V 4.5AH × 2',
        Motors: '4 Motor Drive',
        Dimensions: '105 × 70 × 70 cm',
        'Max Load': '25 kg',
        Speed: '3–4 km/h',
        'Available Colors': 'Red, Ash, Blue',
      },
      age_group: '2-6 Years',
      colors: ['Red', 'Ash', 'Blue'],
      images: ['/products/mj177-fm-offroad-jeep.jpeg'],
      stock: 5,
      is_featured: 0,
      is_trending: 0,
      is_bestseller: 0,
      is_new_arrival: 1,
    },
    {
      name: 'MJ178P-FM Painted 4×4 Police Jeep',
      slug: 'mj178p-fm-painted-4x4-police-jeep',
      sku: 'MJ178P-FM',
      category_id: catIds['police-rescue-jeeps'],
      brand: 'Baybee',
      price: 17999,
      discount_price: 13999,
      short_description: 'Premium glossy painted Police Jeep with rainbow LED grille, roof sirens, 30kg load & 4 motors.',
      description:
        'Stand out on every block with a real automotive-grade painted finish! The Baybee MJ178P-FM Police Jeep boasts dual roof siren lights, glowing rainbow LED grille & windshield light array, Bluetooth music panel, swing mode, and a sturdy 30 kg max load capacity.',
      features: [
        'Glossy painted exterior finish for premium look',
        'Police roof beacons & illuminated LED windshield',
        'Stronger 30 kg maximum load frame',
        '4×45W motors & double 12V 4.5AH batteries',
        'USB/AUX/Bluetooth music & swing mode',
      ],
      specifications: {
        'Model Code': 'MJ178P-FM',
        Finish: 'Automotive Painted',
        Battery: '12V 4.5AH × 2',
        Motors: '4 × 45W',
        Dimensions: '110 × 70 × 70 cm',
        'Max Load': '30 kg',
        'Available Colors': 'Black, Blue, Red',
      },
      age_group: '2-6 Years',
      colors: ['Blue', 'Black', 'Red'],
      images: ['/products/mj178p-fm-painted-police-jeep.jpeg'],
      stock: 3,
      is_featured: 1,
      is_trending: 1,
      is_bestseller: 1,
      is_new_arrival: 1,
    },
    {
      name: 'MJ178-FM 4×4 Police Jeep',
      slug: 'mj178-fm-4x4-police-jeep',
      sku: 'MJ178-FM',
      category_id: catIds['police-rescue-jeeps'],
      brand: 'Baybee',
      price: 16499,
      discount_price: 12799,
      short_description: 'Child-friendly Police patrol 4×4 jeep with entry doors, bright LED matrix & 30kg capacity.',
      description:
        'Little officers can patrol the backyard in style with the Baybee MJ178-FM Police Jeep. Equipped with easy-access side entry doors, dramatic blue-and-white LED windshield lights, rugged all-terrain tyres, swing mode, and a sturdy 110 cm chassis rated up to 30 kg.',
      features: [
        'Easy-open child-friendly side entry doors',
        'Glowing LED matrix windshield & roof light bar',
        '4×45W motors with double battery endurance',
        '30 kg load capacity with durable tyres',
        'Swing mode & parental remote control',
      ],
      specifications: {
        'Model Code': 'MJ178-FM',
        Battery: '12V 4.5AH × 2',
        Motors: '4 × 45W',
        Dimensions: '110 × 70 × 70 cm',
        'Max Load': '30 kg',
        Speed: '3–4 km/h',
        'Available Colors': 'F-Green, Orange, Desert, Red, Black',
      },
      age_group: '2-6 Years',
      colors: ['F-Green', 'Orange', 'Desert', 'Red', 'Black'],
      images: ['/products/mj178-fm-police-jeep.jpeg'],
      stock: 6,
      is_featured: 0,
      is_trending: 0,
      is_bestseller: 0,
      is_new_arrival: 0,
    },
    {
      name: 'MJ180-FM Classic 4×4 Jeep',
      slug: 'mj180-fm-classic-4x4-jeep',
      sku: 'MJ180-FM',
      category_id: catIds['cars-and-vehicles'],
      brand: 'Baybee',
      price: 15999,
      discount_price: 12299,
      short_description: 'Iconic boxy G-style 4×4 ride-on with gripped tyres, lighted windshield, swing mode & parental remote.',
      description:
        'Sleek city luxury meets rugged kid play! The Baybee MJ180-FM sports iconic G-wagon inspired lines, wear-resistant gripped wheels that glide over grass, gravel, or pavement, a bright LED windshield, swing mode, and dual parental/child control.',
      features: [
        'Iconic boxy SUV silhouette in bold modern colors',
        'Gripped wear-resistant wheels for grass & gravel',
        'Windshield with light & dual 12V batteries',
        '4×45W motors + smooth swing mode',
        '2.4G wireless parental drive controller',
      ],
      specifications: {
        'Model Code': 'MJ180-FM',
        Battery: '12V 4.5AH × 2',
        Motors: '4 × 45W',
        Dimensions: '110 × 60 × 70 cm',
        'Max Load': '25 kg',
        Speed: '3–4 km/h',
        'Available Colors': 'Black, Red, Blue, Orange, F-Green',
      },
      age_group: '2-6 Years',
      colors: ['F-Green', 'Black', 'Red', 'Blue', 'Orange'],
      images: ['/products/mj180-fm-classic-jeep.jpeg'],
      stock: 10,
      is_featured: 0,
      is_trending: 1,
      is_bestseller: 0,
      is_new_arrival: 0,
    },
    {
      name: 'MJ197-FM Zenvor 4×4 Jeep',
      slug: 'mj197-fm-zenvor-4x4-jeep',
      sku: 'MJ197-FM',
      category_id: catIds['electronic-toys'],
      brand: 'Baybee',
      price: 14499,
      discount_price: 10999,
      short_description: 'Star-studded windshield & underbody projector lights on a compact 4-motor double-battery Zenvor Jeep.',
      description:
        'Made to sparkle indoors and out, the Baybee MJ197-FM Zenvor Jeep pairs colorful star-LED windshield lights with cool underbody projector lights. Perfectly sized for little riders aged 2–6, with realistic opening doors, gripped wheels, double battery, and relaxing swing mode.',
      features: [
        'Colorful star-LED windshield + underbody projector light',
        '4 motors with double battery & gripped wheels',
        'Compact 95 cm frame ideal for indoor & outdoor rides',
        'Realistic side doors & comfortable swing mode',
        '6 vibrant color choices available',
      ],
      specifications: {
        'Model Code': 'MJ197-FM',
        Motors: '4 Motor Drive',
        Battery: 'Double Battery (12V)',
        Dimensions: '95 × 55 × 65 cm',
        Lighting: 'Front Glass LED + Projector Light',
        'Swing Mode': 'Yes',
        'Available Colors': 'Black, Orange, F-Green, Yellow, C-Blue, Red',
      },
      age_group: '2-6 Years',
      colors: ['Black', 'Orange', 'F-Green', 'Yellow', 'C-Blue', 'Red'],
      images: ['/products/mj197-fm-zenvor-jeep.jpeg'],
      stock: 8,
      is_featured: 1,
      is_trending: 1,
      is_bestseller: 1,
      is_new_arrival: 1,
    },
    {
      name: 'MJ203-FM PDRD 4×4 Jeep',
      slug: 'mj203-fm-pdrd-4x4-jeep',
      sku: 'MJ203-FM',
      category_id: catIds['remote-control-toys'],
      brand: 'Baybee',
      price: 14299,
      discount_price: 10799,
      short_description: 'Vibrant PDRD 4×4 jeep in 7 fun colors (including Pink!) with projector lights & 2.4G remote.',
      description:
        'Designed in 7 joyful shades including Pink, Cyan Blue & Yellow, the Baybee MJ203-FM PDRD Jeep lights up every evening stroll with star-pattern windshield lights and blue ground projector rays. Complete with 4 motors, double battery, 12V charger, gripped wheels, and easy 2.4G remote control.',
      features: [
        'Eye-catching underbody projector light & shield LEDs',
        'Available in 7 playful colors including pastel Pink',
        '4 motors, double battery & 12V charger included',
        'Easy 2.4G wireless parental remote control',
        'Compact 90 cm footprint with gripped tyres',
      ],
      specifications: {
        'Model Code': 'MJ203-FM',
        Motors: '4 Motor Drive',
        Battery: 'Double Battery + 12V Charger',
        Dimensions: '90 × 54 × 65 cm',
        'Remote Control': '2.4G Wireless',
        'Swing Mode': 'Yes',
        'Available Colors': 'Red, Pink, Black, Yellow, Cyan Blue, F-Green, Orange',
      },
      age_group: '2-6 Years',
      colors: ['Pink', 'Red', 'Black', 'Yellow', 'Cyan Blue', 'F-Green', 'Orange'],
      images: ['/products/mj203-fm-pdrd-jeep.jpeg'],
      stock: 12,
      is_featured: 1,
      is_trending: 1,
      is_bestseller: 1,
      is_new_arrival: 1,
    },
    {
      name: 'PL3333 MP Matte Painted 4×4 Thar Jeep',
      slug: 'pl3333-mp-matte-painted-4x4-thar-jeep',
      sku: 'PL3333-MP',
      category_id: catIds['police-rescue-jeeps'],
      brand: 'Playland',
      price: 18499,
      discount_price: 14299,
      short_description: 'Stealthy matte-painted 4×4 Thar jeep with kaleidoscope ground projector light & dual roof beacons.',
      description:
        'Crafted with a rich tactile matte paint finish, the Playland PL3333 MP Thar Jeep brings authentic adventure style to your child’s driveway. Features dazzling multi-color ground projector lighting, illuminated front glass, dual roof police beacons, 4 motors, and double battery power.',
      features: [
        'Premium matte-painted body in Mat Blue or Mat Green',
        'Kaleidoscope multi-color underbody projector light',
        '4 drive motors & double battery performance',
        'Front glass with LED accents & roof beacons',
        'Chunky off-road tyres & durable chassis',
      ],
      specifications: {
        'Model Code': 'PL3333 MP',
        Finish: 'Matte Painted',
        Motors: '4 Motor Drive',
        Battery: 'Double Battery',
        Dimensions: '100 × 69 × 68 cm',
        Lighting: 'Projector + Front Glass LED',
        'Available Colors': 'Mat Blue, Mat Green',
      },
      age_group: '2-6 Years',
      colors: ['Mat Green', 'Mat Blue'],
      images: ['/products/pl3333-mp-matte-thar-jeep.jpeg'],
      stock: 4,
      is_featured: 1,
      is_trending: 0,
      is_bestseller: 0,
      is_new_arrival: 1,
    },
    {
      name: 'R-2188 Dual Control 4×4 Jeep',
      slug: 'r-2188-dual-control-4x4-jeep',
      sku: 'R-2188',
      category_id: catIds['remote-control-toys'],
      brand: 'Littlepup',
      price: 17499,
      discount_price: 13499,
      short_description: 'Sporty wide-body 120 cm 4×4 jeep with Dual Control (parent remote + child steering) & swing mode.',
      description:
        'Built for sporty duo adventures! The Littlepup R-2188 features an aggressive red-and-black trail body, 12V battery, 4 motors, relaxing swing mode, and effortless dual control—letting parents steer remotely while younger riders learn, or handing over the wheel to independent drivers.',
      features: [
        'Dual Control: 2.4G parental remote + child steering',
        'Sporty 120 cm wide frame great for ages 3–8',
        '12V battery with 4-motor 4×4 traction',
        'Integrated swing mode & oversized red-ring wheels',
        'Protective front bull bar & roll cage design',
      ],
      specifications: {
        'Model Code': 'R-2188',
        Battery: '12V Rechargeable',
        Motors: '4 Motor Drive',
        Dimensions: '120 × 80 × 70 cm',
        Control: 'Dual (Remote + Child)',
        'Swing Mode': 'Yes',
        'Available Colors': 'Red, Grey Red, Grey Green, Grey Yellow',
      },
      age_group: '3-8 Years',
      colors: ['Red', 'Grey Red', 'Grey Green', 'Grey Yellow'],
      images: ['/products/r-2188-offroad-jeep.jpeg'],
      stock: 2,
      is_featured: 0,
      is_trending: 1,
      is_bestseller: 1,
      is_new_arrival: 0,
    },
  ];

  const insertProd = db.prepare(`
    INSERT INTO products (
      name, slug, sku, category_id, brand, price, discount_price,
      description, short_description, features_json, specifications_json,
      age_group, colors_json, images_json, stock,
      is_featured, is_trending, is_bestseller, is_new_arrival, is_visible, view_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);

  const productIdBySlug = {};
  for (let i = 0; i < productsData.length; i++) {
    const p = productsData[i];
    const info = insertProd.run(
      p.name,
      p.slug,
      p.sku,
      p.category_id,
      p.brand,
      p.price,
      p.discount_price,
      p.description,
      p.short_description,
      JSON.stringify(p.features),
      JSON.stringify(p.specifications),
      p.age_group,
      JSON.stringify(p.colors),
      JSON.stringify(p.images),
      p.stock,
      p.is_featured,
      p.is_trending,
      p.is_bestseller,
      p.is_new_arrival,
      Math.floor(140 + Math.random() * 480)
    );
    productIdBySlug[p.slug] = Number(info.lastInsertRowid);
  }

  // Authentic customer reviews strictly on the 14 uploaded products
  const insertReview = db.prepare(`
    INSERT INTO reviews (product_id, author_name, rating, comment) VALUES (?, ?, ?, ?)
  `);
  const reviewsSeed = [
    ['mj136n-fm-rubico-big-size-4x4-jeep', 'Ananya Nair', 5, 'Huge hit at my son’s 5th birthday! The 12V 12AH battery easily lasts over an hour and the orange color looks super sharp in person.'],
    ['mj136n-fm-rubico-big-size-4x4-jeep', 'Rohan Kulkarni', 5, 'Packaging was rock solid and VIVAAN guided assembly step-by-step on WhatsApp. Both kids fit comfortably together.'],
    ['mj137n-fm-rampage-big-size-4x4-jeep', 'Meera Krishnan', 5, 'Dual speed remote gives me full peace of mind near our driveway. Swing mode is a lifesaver indoors!'],
    ['mj204-fm-big-size-utv-rxp-4x4-jeep', 'Sandeep Verma', 5, 'Unbelievable road presence — the RGB windshield lights and big motors handle our garden lawn effortlessly.'],
    ['et-601-electric-jcb-excavator-truck', 'Priya Menon', 5, 'My 3-year-old spends an hour every evening scooping toys with the JCB arm. Totally worth it!'],
    ['mj178p-fm-painted-4x4-police-jeep', 'Arjun Das', 5, 'Glossy painted blue finish looks like a real mini SUV. Everyone in our apartment stops to ask where we bought it!'],
    ['mj203-fm-pdrd-4x4-projector-jeep', 'Divya Shetty', 5, 'Ordered the Pink MJ203 for our daughter and she squealed with joy when the projector lights turned on.'],
    ['pl3333-mp-matte-painted-4x4-thar-jeep', 'Nikhil Mathew', 5, 'Matte olive green Thar looks awesome! Ground projector is super bright at dusk.'],
    ['r-2188-dual-control-4x4-jeep', 'Karthik Pillai', 5, 'Dual control makes it so easy to teach our little one safely before letting him drive solo.'],
    ['mj197-fm-zenvor-4x4-jeep', 'Sneha Thomas', 5, 'Compact enough for our living room yet powerful outside. Kids love the star LED windshield!'],
    ['mj176-fm-offroad-4x4-multimedia-jeep', 'Aswin Raj', 5, 'Bluetooth music panel works brilliantly and the swing mode keeps my toddler giggling!'],
  ];
  for (const [slug, author, rating, comment] of reviewsSeed) {
    const pid = productIdBySlug[slug];
    if (pid) insertReview.run(pid, author, rating, comment);
  }
  for (const pid of Object.values(productIdBySlug)) {
    recalculateProductRating(pid);
  }

  // Hero & Promo Banners strictly showcasing the real uploaded 4x4 Ride-On product catalog!
  const insertBanner = db.prepare(`
    INSERT INTO banners (type, title, subtitle, badge_text, cta_text, cta_link, image, bg_color, is_active, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);
  insertBanner.run(
    'hero',
    'Big Adventures Start on Four Wheels',
    'Shop our real in-stock lineup of Baybee, Playland & Littlepup 12V 4×4 electric ride-on jeeps with parental remote control & swing mode.',
    'BIG SIZE 4×4 COLLECTION',
    'Explore 4×4 Jeeps',
    '/shop?category=big-size-4x4-jeeps',
    '/products/mj136n-fm-rubico-jeep.jpeg',
    'linear-gradient(135deg, #FFF5EB 0%, #FFE4D6 55%, #E0F2FE 100%)',
    1
  );
  insertBanner.run(
    'hero',
    'Light Up Every Evening Ride',
    'Glowing LED windshields, dazzling underbody projector rays, police roof beacons & Bluetooth music built right into our 4-motor jeeps.',
    'PROJECTOR & LED SERIES',
    'Shop Police & LED Jeeps',
    '/shop?category=police-rescue-jeeps',
    '/products/mj178p-fm-painted-police-jeep.jpeg',
    'linear-gradient(135deg, #EEF2FF 0%, #E0F2FE 55%, #F0FDFA 100%)',
    2
  );
  insertBanner.run(
    'hero',
    'Built Huge for Ages 2 to 12',
    'Meet the MJ204-FM UTV RXP with RGB shield lighting, fog lamps, easy entry doors & 2.4GHz wireless remote — order directly via WhatsApp.',
    'FLAGSHIP UTV RXP',
    'View MJ204-FM',
    '/product/mj204-fm-big-size-utv-rxp-4x4-jeep',
    '/products/mj204-fm-utv-rxp-jeep.jpeg',
    'linear-gradient(135deg, #ECFDF5 0%, #FEF9C3 60%, #FFF7ED 100%)',
    3
  );
  insertBanner.run(
    'hero',
    'Dig, Scoop & Drive Around',
    'Surprise your little builder with the ET-601 Electric JCB Excavator Truck featuring manual digger arm movement & remote control.',
    'TODDLER FAVOURITE',
    'Shop ET-601 Truck',
    '/product/et-601-electric-jcb-excavator-truck',
    '/products/et-601-excavator-truck.jpeg',
    'linear-gradient(135deg, #FFFBEB 0%, #E0F2FE 60%, #FFF5EB 100%)',
    4
  );

  insertBanner.run(
    'promo',
    'Order in 30 Seconds on WhatsApp',
    'Pick your model & color, send your cart straight to +91 85904 55472, and get instant availability & real video confirmation.',
    'FAST & PERSONAL',
    'Browse All 14 Models',
    '/shop',
    '/products/mj176-fm-offroad-jeep.jpeg',
    '#FFF4EC',
    1
  );
  insertBanner.run(
    'promo',
    'Up to 26% Off Projector 4×4 Jeeps',
    'Parental 2.4G remote control, double battery endurance & glowing LED windshields on MJ197-FM, MJ203-FM & PL3333 MP.',
    'LIMITED STOCK',
    'Shop Deals',
    '/shop?sort=discount',
    '/products/mj203-fm-pdrd-jeep.jpeg',
    '#EEF2FF',
    2
  );

  // Seed Testimonials referencing real uploaded models
  const insertTest = db.prepare(`
    INSERT INTO testimonials (customer_name, location, rating, quote, tag, is_active)
    VALUES (?, ?, ?, ?, ?, 1)
  `);
  insertTest.run(
    'Ananya & Karthik Nair',
    'Kochi',
    5,
    'Ordered the Baybee MJ136N-FM Rubico 4×4 directly on WhatsApp and the team shared real photos & delivery time within minutes. Absolutely worth every rupee!',
    'Bought MJ136N-FM Rubico'
  );
  insertTest.run(
    'Dr. Meera Krishnan',
    'Bengaluru',
    5,
    'The Rampage MJ137N-FM arrived in a reinforced box with zero scratches. Dual-speed remote control works like a charm around our compound.',
    'Bought MJ137N-FM Rampage'
  );
  insertTest.run(
    'Sandeep Verma',
    'Mumbai',
    5,
    'Our son refuses to get out of his UTV RXP jeep! Incredible lighting, strong 4-motor climb, and completely transparent pricing on WhatsApp.',
    'Bought MJ204-FM UTV'
  );
  insertTest.run(
    'Fathima Rasheed',
    'Trivandrum',
    5,
    'Loved confirming Pink color availability on WhatsApp before ordering. The MJ203-FM projector jeep stole the whole birthday party!',
    'Bought MJ203-FM PDRD'
  );

  // Seed realistic sample orders using ONLY the 14 real uploaded products
  const sampleOrders = [
    {
      order_ref: 'VIV-2026-0001-412',
      customer_name: 'Ananya Nair',
      phone: '+91 98470 11223',
      address: '14 Palm Grove Villas, Panampilly Nagar, Kochi, Kerala 682036',
      instructions: 'Please call before delivery after 5 PM.',
      source: 'whatsapp',
      status: 'delivered',
      items: [
        { slug: 'mj136n-fm-rubico-big-size-4x4-jeep', color: 'Orange', qty: 1, unit_price: 16499 },
      ],
      delivery_charge: 0,
      admin_notes: 'Confirmed over WhatsApp & dispatched via BlueDart Surface.',
    },
    {
      order_ref: 'VIV-2026-0002-789',
      customer_name: 'Sandeep Verma',
      phone: '+91 98201 44556',
      address: 'Flat 902, Sea Breeze Residency, Bandra West, Mumbai 400050',
      instructions: 'Gift ribbon if possible.',
      source: 'whatsapp',
      status: 'shipped',
      items: [
        { slug: 'mj204-fm-big-size-utv-rxp-4x4-jeep', color: 'F-Green', qty: 1, unit_price: 18999 },
      ],
      delivery_charge: 0,
      admin_notes: 'Tracking shared on WhatsApp.',
    },
    {
      order_ref: 'VIV-2026-0003-204',
      customer_name: 'Divya Shetty',
      phone: '+91 99002 77881',
      address: '28 Indiranagar 100ft Rd, Bengaluru 560038',
      instructions: 'Birthday on Saturday!',
      source: 'whatsapp',
      status: 'processing',
      items: [
        { slug: 'mj203-fm-pdrd-4x4-jeep', color: 'Pink', qty: 1, unit_price: 10799 },
      ],
      delivery_charge: 0,
      admin_notes: 'Quality check & battery pre-charge complete.',
    },
    {
      order_ref: 'VIV-2026-0004-556',
      customer_name: 'Rohan Menon',
      phone: '+91 94471 33445',
      address: 'House 7, Rose Lane, Edappally, Kochi 682024',
      instructions: '',
      source: 'whatsapp',
      status: 'pending',
      items: [
        { slug: 'et-601-electric-jcb-excavator-truck', color: 'Golden Yellow', qty: 1, unit_price: 6999 },
      ],
      delivery_charge: 0,
      admin_notes: 'Awaiting customer confirmation reply on WhatsApp.',
    },
    {
      order_ref: 'VIV-2026-0005-918',
      customer_name: 'Arjun Das',
      phone: '+91 97401 66778',
      address: '42 Jubilee Hills Rd 10, Hyderabad 500033',
      instructions: 'Call 15 mins prior.',
      source: 'manual',
      status: 'confirmed',
      items: [
        { slug: 'mj178p-fm-painted-4x4-police-jeep', color: 'Blue', qty: 1, unit_price: 13999 },
      ],
      delivery_charge: 0,
      admin_notes: 'Phone order logged manually.',
    },
  ];

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_ref, customer_name, phone, address, instructions,
      source, status, subtotal, delivery_charge, total, admin_notes, whatsapp_message
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertItem = db.prepare(`
    INSERT INTO order_items (
      order_id, product_id, product_name, product_image, selected_color, unit_price, quantity, line_total
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const ord of sampleOrders) {
    const resolvedItems = ord.items.map((it) => {
      const pRow = db.prepare('SELECT id, name, images_json FROM products WHERE slug = ?').get(it.slug);
      const imgs = pRow ? JSON.parse(pRow.images_json) : [];
      return {
        product_id: pRow?.id || null,
        product_name: pRow?.name || it.slug,
        product_image: imgs[0] || '',
        selected_color: it.color,
        unit_price: it.unit_price,
        quantity: it.qty,
        line_total: it.unit_price * it.qty,
      };
    });
    const subtotal = resolvedItems.reduce((s, i) => s + i.line_total, 0);
    const total = subtotal + ord.delivery_charge;
    const waMsg = buildWhatsAppOrderMessage({
      orderRef: ord.order_ref,
      customer: {
        name: ord.customer_name,
        phone: ord.phone,
        address: ord.address,
        instructions: ord.instructions,
      },
      items: resolvedItems,
      subtotal,
      deliveryCharge: ord.delivery_charge,
      total,
    });
    const res = insertOrder.run(
      ord.order_ref,
      ord.customer_name,
      ord.phone,
      ord.address,
      ord.instructions,
      ord.source,
      ord.status,
      subtotal,
      ord.delivery_charge,
      total,
      ord.admin_notes,
      waMsg
    );
    const orderId = Number(res.lastInsertRowid);
    for (const ri of resolvedItems) {
      insertItem.run(
        orderId,
        ri.product_id,
        ri.product_name,
        ri.product_image,
        ri.selected_color,
        ri.unit_price,
        ri.quantity,
        ri.line_total
      );
    }
  }
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  const force = process.argv.includes('--force');
  seedDatabase({ force });
  console.log('✓ VIVAAN database seeded strictly with the 14 uploaded image products.');
}

/* Shakti Gems & Jewels: shared data layer for the storefront and the admin panel (localStorage prefix "sg1_").
   DEMO DATA: names, descriptions and PRICES are sample values. Photographs come from the shop's own Instagram.
   Purity, weight and diamond grade stay null until the shop confirms them for each piece. */
(function () {
  const PFX = 'sg1_';
  const read = (k, d) => { try { const v = localStorage.getItem(PFX + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch (e) {} };

  /* ---------- categories & collections ---------- */
  const CATS = [
    { k: 'earrings', n: 'Earrings', img: 10, blurb: 'Studs, balis, drops and chandeliers, from everyday to wedding day.' },
    { k: 'rings', n: 'Rings', img: 21, blurb: 'Solitaires, bands and cocktail rings set with diamonds and coloured stones.' },
    { k: 'bangles', n: 'Bangles', img: 53, blurb: 'Diamond and gold bangles, worn single or stacked.' },
    { k: 'bracelets', n: 'Bracelets', img: 50, blurb: 'Tennis lines, cuffs and light everyday bracelets.' },
    { k: 'necklaces', n: 'Necklaces', img: 25, blurb: 'Fine lines, chokers and statement necklaces.' },
    { k: 'sets', n: 'Jewellery Sets', img: 68, blurb: 'Necklaces with matching earrings for weddings and festivals.' },
    { k: 'pendants', n: 'Pendants', img: 59, blurb: 'Hearts, stones and temple pendants.' },
    { k: 'chains', n: 'Gold Chains', img: 8, blurb: 'Light gold chains for every day, on their own or with a pendant.' },
    { k: 'men', n: "Men's Jewellery", img: 30, blurb: 'Rings and bracelets for men.' },
    { k: 'coins', n: 'Coins & Bars', img: 77, blurb: 'Gold and silver coins and bars for gifting and festive buying.' }
  ];
  const COLLECTIONS = [
    { slug: 'all', n: 'All Jewellery', blurb: 'Every piece in the Shakti Gems & Jewels collection.', img: 25 },
    { slug: 'new-arrivals', n: 'New Arrivals', blurb: 'The newest pieces at the store.', img: 76 },
    { slug: 'bestsellers', n: 'Bestsellers', blurb: 'The pieces customers ask to see first.', img: 50 },
    { slug: 'earrings', n: 'Earrings', cat: 'earrings', img: 10 },
    { slug: 'rings', n: 'Rings', cat: 'rings', img: 21 },
    { slug: 'bangles', n: 'Bangles', cat: 'bangles', img: 53 },
    { slug: 'bracelets', n: 'Bracelets', cat: 'bracelets', img: 50 },
    { slug: 'necklaces', n: 'Necklaces', cat: 'necklaces', img: 25 },
    { slug: 'jewellery-sets', n: 'Jewellery Sets', cat: 'sets', img: 68 },
    { slug: 'pendants', n: 'Pendants', cat: 'pendants', img: 59 },
    { slug: 'chains', n: 'Gold Chains', cat: 'chains', img: 8 },
    { slug: 'coins', n: 'Coins & Bars', cat: 'coins', img: 77 },
    { slug: 'mens-jewellery', n: "Men's Jewellery", gender: 'men', img: 30, blurb: 'Rings and bracelets for men.' }
  ];
  /* top menu: [parent slug, name, image, filter, [[child slug, name, image, filter], ...]] in the shop's own order */
  const dia = c => p => p.cat === c && p.finish === 'Diamond';
  const gold = c => p => p.cat === c && p.finish === 'Plain gold';
  const man = s => p => p.cat === 'men' && p.sub === s;
  const MENU = [
    ['diamond', 'Diamond Collection', 25, null, [
      ['diamond-rings', 'Rings', 21, dia('rings')],
      ['diamond-bracelets', 'Bracelets', 50, dia('bracelets')],
      ['diamond-bangles', 'Bangles', 53, dia('bangles')],
      ['diamond-earrings', 'Earrings', 10, p => p.cat === 'earrings' && p.finish === 'Diamond' && p.sub !== 'Bali'],
      ['diamond-bali', 'Bali', 7, p => p.sub === 'Bali' && p.finish === 'Diamond'],
      ['diamond-sets', 'Diamond Sets', 68, p => p.cat === 'sets'],
      ['pendant-sets', 'Pendant Sets', 59, dia('pendants')],
      ['mangalsutra', 'Mangalsutra', 46, p => p.sub === 'Mangalsutra'],
      ['nose-pin', 'Nose Pin', 12, p => p.sub === 'Nose Pin']]],
    ['gold-italian', 'Gold Italian Collection', 8, null, [
      ['italian-chains', 'Chains', 8, p => p.cat === 'chains'],
      ['italian-bracelets', 'Bracelets', 3, gold('bracelets')],
      ['italian-earrings', 'Earrings', 10, gold('earrings')],
      ['italian-rings', 'Rings', 21, gold('rings')],
      ['gold-sets', 'Gold Sets', 68, gold('sets')]]],
    ['mens-collection', "Men's Collection", 30, null, [
      ['mens-bracelets', 'Bracelets', 78, man('Bracelet')],
      ['mens-rings', 'Rings', 30, man('Ring')]]],
    ['gold-silver-bars', 'Gold and Silver Bars', 77, null, [
      ['gold-coins', 'Gold Coins', 77, p => p.cat === 'coins' && p.colour !== 'Silver'],
      ['silver-coins', 'Silver Coins', 11, p => p.cat === 'coins' && p.colour === 'Silver']]],
    ['gemstones', 'Gemstones', 5, p => p.finish === 'Gemstone', []]
  ];
  MENU.forEach(([slug, n, img, f, kids]) => {
    kids.forEach(([s, kn, ki, kf]) => COLLECTIONS.push({ slug: s, n: kn, img: ki, f: kf, parent: n, blurb: n + '.' }));
    COLLECTIONS.push({ slug, n, img, f: f || (p => kids.some(k => k[3](p))), blurb: 'From Shakti Gems & Jewels.' });
  });
  CATS.forEach(c => { const col = COLLECTIONS.find(x => x.cat === c.k); if (col) col.blurb = c.blurb; });

  const RING_SIZES = ['10', '12', '14', '16', '18'];
  const CHAIN_SIZES = ['16 in', '18 in', '20 in'];
  const BRACE_SIZES = ['Small', 'Medium', 'Large'];
  const BANGLE_SIZES = ['2.4', '2.6', '2.8'];

  /* P(name, cat, sub, price, imgs, gender, style, finish, colour, flags, desc, sizes)  flags: b bestseller, n new, f featured, g giftable
     PRICES ARE SAMPLES. Metal purity, weight and diamond grades are left empty until the shop confirms them piece by piece. */
  let _id = 0;
  const P = (name, cat, sub, price, imgs, gender, style, finish, colour, flags, desc, sizes) => ({
    id: ++_id, slug: name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), sku: 'SG-' + String(_id).padStart(3, '0'),
    name, desc, cat, sub, price, compareAtPrice: null, imgs, video: null,
    material: null, purity: null, weight: null, dimensions: null, sizes: sizes || null, variants: null,
    stock: null, gender, style, finish, colour, tags: [cat, sub.toLowerCase(), style.toLowerCase(), finish.toLowerCase(), gender === 'men' ? 'men' : 'women'],
    featured: flags.includes('f'), bestseller: flags.includes('b'), newArrival: flags.includes('n'), giftable: flags.includes('g'),
    published: true, createdAt: 0, demo: true
  });
  const PRODUCTS0 = [
    P("Flower Diamond Studs", "earrings", "Stud", 28500, [12], "women", "Everyday", "Diamond", "Rose gold", "bfg", "Five-petal studs set with diamonds. Small enough for office, bright enough for dinner."),
    P("Heart Drop Balis", "earrings", "Bali", 34000, [1], "women", "Everyday", "Diamond", "Rose gold", "ng", "Slim diamond hoops with a heart drop."),
    P("Slim Diamond Balis", "earrings", "Bali", 22000, [7], "women", "Minimal", "Diamond", "Rose gold", "bg", "Fine everyday balis with a small heart."),
    P("Ruby Heart Drop Set", "earrings", "Drop", 68000, [10], "women", "Statement", "Gemstone", "Ruby", "fg", "Ruby hearts around a diamond centre, with a matching pendant on a fine chain."),
    P("Emerald Cascade Chandeliers", "earrings", "Chandelier", 145000, [13], "women", "Statement", "Gemstone", "Emerald", "n", "Emerald tops with falling rows of diamonds."),
    P("Sapphire Waterfall Drops", "earrings", "Chandelier", 225000, [56], "women", "Statement", "Gemstone", "Sapphire", "f", "Long blue stone and diamond drops for the evening."),
    P("Grand Oval Cocktail Tops", "earrings", "Stud", 98000, [69], "women", "Statement", "Gemstone", "Sapphire", "", "Large oval tops with a diamond star centre and blue stone surround."),
    P("Solitaire Pavé Ring", "rings", "Solitaire", 185000, [58], "women", "Minimal", "Diamond", "White gold", "bfg", "A radiant-cut centre stone on a pavé band.", RING_SIZES),
    P("Three Solitaire Styles Ring", "rings", "Solitaire", 120000, [81], "women", "Minimal", "Diamond", "White gold", "n", "Choose round, emerald cut or oval. A classic engagement ring.", RING_SIZES),
    P("Heart Solitaire Ring", "rings", "Solitaire", 210000, [61], "women", "Statement", "Diamond", "White gold", "g", "A heart-shaped centre stone, set high.", RING_SIZES),
    P("Eternity Solitaire Band", "rings", "Band", 165000, [62], "women", "Statement", "Diamond", "White gold", "", "A large centre stone on a full band of stones.", RING_SIZES),
    P("Petal Diamond Ring", "rings", "Everyday", 26000, [6], "women", "Everyday", "Diamond", "Rose gold", "bg", "A small diamond flower on a slim band.", RING_SIZES),
    P("Ruby Crown Ring", "rings", "Cocktail", 74000, [21], "women", "Statement", "Gemstone", "Ruby", "f", "A fan of diamonds over a ruby-set V band.", RING_SIZES),
    P("Ruby Pavé Statement Band", "rings", "Cocktail", 115000, [76], "women", "Statement", "Gemstone", "Ruby", "n", "A wide ruby band with a square diamond centre.", RING_SIZES),
    P("Emerald Band Ring", "rings", "Cocktail", 92000, [18], "women", "Statement", "Gemstone", "Emerald", "n", "A broad emerald band with a pear diamond.", RING_SIZES),
    P("Tri-Stone Stack Band", "rings", "Band", 58000, [64], "women", "Everyday", "Gemstone", "Multicolour", "g", "Diamond, ruby and emerald rows in one band.", RING_SIZES),
    P("Cluster Cocktail Ring", "rings", "Cocktail", 88000, [22], "women", "Statement", "Diamond", "Yellow gold", "", "A four-point cluster ring with a matching smaller one.", RING_SIZES),
    P("Blush Heart Ring", "rings", "Everyday", 48000, [71], "women", "Everyday", "Diamond", "Rose gold", "g", "A heart of diamonds in rose gold.", RING_SIZES),
    P("Baguette Eternity Band", "rings", "Band", 168000, [54], "women", "Statement", "Diamond", "White gold", "", "Baguette and round diamonds around the finger.", RING_SIZES),
    P("Wide Floral Band", "rings", "Cocktail", 96000, [37], "women", "Statement", "Diamond", "Rose gold", "b", "A wide openwork band of diamond flowers.", RING_SIZES),
    P("Ruby Marquise Band", "rings", "Cocktail", 105000, [41], "women", "Statement", "Gemstone", "Ruby", "", "Marquise diamonds between pear rubies.", RING_SIZES),
    P("Diamond Bangle Trio", "bangles", "Bangle", 385000, [53], "women", "Traditional", "Diamond", "Yellow gold", "bf", "Three openwork diamond bangles, worn together or one at a time.", BANGLE_SIZES),
    P("Rose Line Bangle Set", "bangles", "Bangle", 195000, [141], "women", "Statement", "Diamond", "Rose gold", "g", "Four slim lines of diamonds as a stacked set.", BANGLE_SIZES),
    P("Ruby Halo Kada", "bangles", "Kada", 240000, [5], "women", "Statement", "Gemstone", "Ruby", "f", "A ruby-paved kada with diamond halos.", BANGLE_SIZES),
    P("Italian Three-Tone Bangle", "bangles", "Bangle", 96000, [80], "women", "Everyday", "Plain gold", "Multicolour", "n", "Light three-tone Italian work for daily wear.", BANGLE_SIZES),
    P("Greek Key Kada", "bangles", "Kada", 62000, [82], "unisex", "Everyday", "Plain gold", "Rose gold", "n", "A light kada with a Greek key pattern.", BANGLE_SIZES),
    P("Diamond Tennis Bracelet", "bracelets", "Tennis", 175000, [50], "women", "Minimal", "Diamond", "White gold", "bfg", "A single line of stones that moves with the wrist.", BRACE_SIZES),
    P("Mixed Cut Tennis Set", "bracelets", "Tennis", 260000, [38], "women", "Statement", "Diamond", "Rose gold", "", "Round and baguette tennis lines, stacked.", BRACE_SIZES),
    P("Three-Row Evening Bracelet", "bracelets", "Tennis", 310000, [57], "women", "Statement", "Diamond", "White gold", "f", "A wide, flexible band of stones.", BRACE_SIZES),
    P("Leaf and Line Bracelets", "bracelets", "Tennis", 145000, [42], "women", "Statement", "Diamond", "Yellow gold", "g", "Baguette, leaf and chevron bracelets. Priced per piece.", BRACE_SIZES),
    P("Black Bead Chain Bracelet", "bracelets", "Chain", 18500, [3], "women", "Minimal", "Plain gold", "Rose gold", "bg", "Fine chains with tiny black beads. A gift that gets worn.", BRACE_SIZES),
    P("Twin Charm Cuff", "bracelets", "Cuff", 42000, [36], "women", "Minimal", "Diamond", "Rose gold", "ng", "A slim open cuff with two diamond charms.", BRACE_SIZES),
    P("Wave Diamond Cuff", "bracelets", "Cuff", 135000, [40], "women", "Statement", "Diamond", "Rose gold", "", "A crossover cuff set with diamonds.", BRACE_SIZES),
    P("Panther Head Cuff", "bracelets", "Cuff", 88000, [72], "unisex", "Statement", "Diamond", "White gold", "", "An open cuff with two panther heads.", BRACE_SIZES),
    P("Marquise Solitaire Necklace", "necklaces", "Fine", 38000, [46], "women", "Minimal", "Diamond", "White gold", "bg", "One marquise drop on a fine chain."),
    P("Blossom Charm Necklace", "necklaces", "Fine", 78000, [79], "women", "Everyday", "Plain gold", "Multicolour", "ng", "Little gold blossoms spaced along the chain."),
    P("Italian Bead Necklace", "necklaces", "Fine", 52000, [35], "women", "Everyday", "Plain gold", "White gold", "", "A fine Italian bead line."),
    P("Double Row Diamond Necklace", "necklaces", "Statement", 420000, [19], "women", "Statement", "Diamond", "Rose gold", "", "Two rows of diamonds with matching drops."),
    P("Emerald Accent Layered Necklace", "necklaces", "Statement", 365000, [23], "women", "Statement", "Gemstone", "Emerald", "f", "Three diamond lines held by emerald clasps, with drops."),
    P("Teardrop Fringe Choker", "necklaces", "Choker", 580000, [25], "women", "Statement", "Diamond", "Rose gold", "bf", "A choker of falling diamond teardrops with earrings."),
    P("Ruby Ribbon Necklace Set", "sets", "Diamond set", 495000, [2, 14], "women", "Statement", "Gemstone", "Ruby", "bf", "Rubies and diamond leaves crossing at the neck, with earrings."),
    P("Emerald Bridal Set", "sets", "Diamond set", 640000, [66], "women", "Traditional", "Gemstone", "Emerald", "f", "A lattice necklace with emerald drops and long earrings."),
    P("Emerald Crest Set", "sets", "Diamond set", 540000, [27], "women", "Traditional", "Gemstone", "Emerald", "", "A V-shaped necklace with an emerald centre and earrings."),
    P("Five Row Rani Set", "sets", "Diamond set", 720000, [68], "women", "Traditional", "Diamond", "Rose gold", "g", "Five graduated rows with ruby-topped earrings."),
    P("Heart Link Diamond Set", "sets", "Diamond set", 285000, [47], "women", "Traditional", "Diamond", "Yellow gold", "n", "Heart links ending in pear drops, with earrings."),
    P("Polki Choker Set", "sets", "Polki", 310000, [9], "women", "Traditional", "Gemstone", "Emerald", "bg", "A gold hasli-style choker with a polki fan and green centre."),
    P("Temple Lakshmi Haar", "sets", "Temple", 265000, [33], "women", "Traditional", "Antique", "Yellow gold", "f", "An antique Lakshmi pendant on pearl and green bead strands, with earrings."),
    P("Emerald Bead Rani Haar", "sets", "Polki", 350000, [32], "women", "Traditional", "Gemstone", "Emerald", "", "Long emerald bead strands with a diamond pendant and earrings."),
    P("Emerald Drop Necklace Set", "sets", "Diamond set", 455000, [31], "women", "Statement", "Gemstone", "Emerald", "", "A fringe necklace with a square emerald and earrings."),
    P("Festive Polki Fringe Set", "sets", "Polki", 390000, [48], "women", "Traditional", "Gemstone", "Emerald", "n", "A wide festive necklace with pearl drops and chandeliers."),
    P("Rose Choker", "necklaces", "Choker", 395000, [70], "women", "Statement", "Diamond", "Rose gold", "", "A high choker with baguette and oval drops."),
    P("Ruby Heart Pendant", "pendants", "Heart", 86000, [59], "women", "Statement", "Gemstone", "Ruby", "bfg", "Square rubies inside a diamond heart."),
    P("Love You Heart Pendant", "pendants", "Heart", 24000, [4], "women", "Everyday", "Plain gold", "Rose gold", "ng", "A light gold heart on a fine chain."),
    P("Lightweight Gold Rope Chain", "chains", "Fine", 46000, [8], "women", "Everyday", "Plain gold", "Yellow gold", "bg", "A light chain for daily wear.", CHAIN_SIZES),
    P("Gold Mesh Chain", "chains", "Mesh", 98000, [24], "unisex", "Statement", "Plain gold", "Yellow gold", "n", "A dense mesh chain with a rich shine.", CHAIN_SIZES),
    P("Men's Diamond Signet Ring", "men", "Ring", 125000, [30], "men", "Statement", "Diamond", "Yellow gold", "bfg", "A studded gold shank with a square diamond face.", RING_SIZES),
    P("Men's Curb Bracelet", "men", "Bracelet", 138000, [78], "men", "Everyday", "Plain gold", "Yellow gold", "g", "A solid flat-link gold bracelet.", BRACE_SIZES),
    P("Gold Bar 100 g", "coins", "Gold bar", 760000, [77], "unisex", "Traditional", "Plain gold", "Yellow gold", "", "A 100 g gold bar. Price follows the daily gold rate; this figure is a sample."),
    P("Silver Lakshmi Ganesh Coin 20 g", "coins", "Silver coin", 2600, [11], "unisex", "Traditional", "Antique", "Silver", "bg", "A silver coin with colour Lakshmi Ganesh artwork, in a capsule.")
  ];
  const STOCK_PLAN = { 6: 2, 11: 1, 24: 2, 43: 1, 59: 3 };    // a few low or sold-out pieces to show the states
  PRODUCTS0.forEach((p, i) => {
    p.stock = p.id in STOCK_PLAN ? STOCK_PLAN[p.id] : 6 + ((p.id * 7) % 19);
    p.createdAt = Date.now() - ((p.newArrival ? 3 : 20) + (p.id * 3) % 60) * 864e5;
  });

  /* ---------- settings, coupons ---------- */
  const SETTINGS0 = {
    name: 'Shakti Gems & Jewels', tagline: 'Trusted name since 1937.',
    email: 'shaktigemsjewels@yahoo.in', phone: '98182 82299', address: 'Shop No. 10, Ground Floor, JMD Kohinoor Gallery, Masjid Moth, Greater Kailash-II, New Delhi 110048', gst: '07AIWPM4165G1ZS', instagram: 'shaktigemsnjewelss',
    contactNote: 'Visit our store: Shop No. 10, Ground Floor, JMD Kohinoor Gallery, Masjid Moth, Greater Kailash-II, New Delhi 110048.',
    ship: { standard: 250, freeAbove: 50000, express: 500, note: 'Demo delivery rates, to be confirmed by the shop.' },
    giftWrap: [
      { id: 'standard', name: 'Standard packaging', fee: 0, note: 'Shakti jewellery box' },
      { id: 'signature', name: 'Signature gift wrap', fee: 299, note: 'Teal box, gold ribbon and card (demo fee)' }
    ],
    giftMsgMax: 200,
    gold: { r24: 12000, r22: 11000, sample: true, at: null },
    announcements: ['Trusted name since 1937 · South Delhi', 'Demo site: prices and delivery rates are sample values.'],
    benefits: [
      { t: 'Since 1937', d: 'A South Delhi jeweller trusted across generations.' },
      { t: 'Natural and certified', d: 'Designer diamond jewellery with natural diamonds.' },
      { t: 'Govt. approved', d: 'Govt. approved jewellers.' },
      { t: 'Custom crafted', d: 'Bring an idea and we make it for you.' }
    ],
    payments: { upi: true, card: true, netbanking: true },
    adminUser: 'admin@shakti.demo', adminPass: 'demo123'
  };
  const COUPONS0 = [
    { code: 'WELCOME1000', type: 'flat', value: 1000, min: 25000, active: true, note: 'Rs 1,000 off orders from Rs 25,000 (demo)' },
    { code: 'FESTIVE5', type: 'percent', value: 5, min: 100000, active: true, note: '5% off orders from Rs 1,00,000 (demo)' }
  ];
  const STATUSES = ['New', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

  /* ---------- demo orders (seeded, stable) ---------- */
  function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
  const FIRST = ['Aanya', 'Ishita', 'Meera', 'Tanya', 'Riya', 'Simran', 'Kritika', 'Naina', 'Prisha', 'Avni', 'Sara', 'Diya', 'Kiara', 'Mahi', 'Rohan', 'Kabir', 'Arjun', 'Vihaan', 'Dev', 'Ira'];
  const LAST = ['Kapoor', 'Malhotra', 'Sethi', 'Arora', 'Chawla', 'Bedi', 'Anand', 'Khanna', 'Bansal', 'Gupta', 'Mehra', 'Oberoi', 'Sood', 'Luthra', 'Verma', 'Sharma', 'Rao', 'Nair'];
  const CITY = [['New Delhi', 'Delhi', '110017'], ['Gurugram', 'Haryana', '122001'], ['Mumbai', 'Maharashtra', '400050'], ['Bengaluru', 'Karnataka', '560034'], ['Jaipur', 'Rajasthan', '302001'], ['Pune', 'Maharashtra', '411001'], ['Hyderabad', 'Telangana', '500034'], ['Chandigarh', 'Chandigarh', '160017']];
  function seedOrders(products) {
    const r = rng(20261221), now = Date.now(), D = 864e5, out = [];
    let n = 1001;
    for (let i = 0; i < 44; i++) {
      const age = Math.floor(Math.pow(r(), 1.1) * 30), ts = now - age * D - Math.floor(r() * D * .8);
      const nm = FIRST[Math.floor(r() * FIRST.length)] + ' ' + LAST[Math.floor(r() * LAST.length)], c = CITY[Math.floor(r() * CITY.length)];
      const items = [], k = 1 + (r() < .25 ? 1 : 0);
      for (let j = 0; j < k; j++) {
        const p = products[Math.floor(r() * products.length)];
        if (items.some(x => x.pid === p.id)) continue;
        items.push({ pid: p.id, name: p.name, size: p.sizes ? p.sizes[Math.floor(r() * p.sizes.length)] : null, qty: 1, price: p.price, img: p.imgs[0] });
      }
      const sub = items.reduce((a, b) => a + b.price * b.qty, 0);
      const isGift = r() < .3;
      const ship = sub >= 50000 ? 0 : 250, wrapFee = 0, disc = r() < .15 && sub >= 25000 ? 1000 : 0;
      const age2 = (now - ts) / D;
      const status = age2 > 9 ? (r() < .06 ? 'Cancelled' : 'Delivered') : age2 > 5 ? 'Shipped' : age2 > 2 ? (r() < .5 ? 'Packed' : 'Confirmed') : 'New';
      const o = {
        id: 'SG-' + (n++), ts, status, customer: { name: nm, phone: '98' + String(10000000 + Math.floor(r() * 89999999)), email: nm.split(' ')[0].toLowerCase() + '@example.com' },
        ship: { name: nm, phone: '', line1: (10 + Math.floor(r() * 80)) + ', Sample Street', line2: '', city: c[0], state: c[1], pin: c[2], country: 'India' },
        items, sub, disc, coupon: disc ? 'WELCOME1000' : '', shipMethod: 'Standard', shipFee: ship, wrapFee, total: sub - disc + ship + wrapFee,
        payment: { method: ['UPI', 'Card', 'Netbanking'][Math.floor(r() * 3)], status: 'Demo payment' }, gift: isGift, demo: true
      };
      out.push(o);
    }
    return out.sort((a, b) => b.ts - a.ts);
  }

  /* ---------- state ---------- */
  const SEED_V = 'sg2';
  if (read('seeded', '') !== SEED_V) {
    write('products', PRODUCTS0); write('coupons', COUPONS0); write('settings', SETTINGS0);
    write('orders', seedOrders(PRODUCTS0)); write('seeded', SEED_V);
  }
  const GK = {
    CATS, COLLECTIONS, MENU, STATUSES, RING_SIZES,
    products: () => read('products', PRODUCTS0),
    saveProducts: v => write('products', v),
    product: slug => GK.products().find(p => p.slug === slug),
    productById: id => GK.products().find(p => p.id === +id),
    settings: () => { const s = Object.assign({}, SETTINGS0, read('settings', {})); s.announcements = s.announcements.filter(a => !/gift wrap/i.test(a)); if (s.address === 'GK-2, South Delhi') s.address = SETTINGS0.address; if (/to be confirmed before launch/.test(s.contactNote)) s.contactNote = SETTINGS0.contactNote; if (/098101|29211955/.test(s.phone || '')) s.phone = ''; ['email', 'phone', 'gst'].forEach(k => { if (!s[k]) s[k] = SETTINGS0[k]; }); return s; },
    saveSettings: v => write('settings', v),
    coupons: () => read('coupons', COUPONS0), saveCoupons: v => write('coupons', v),
    orders: () => read('orders', []), saveOrders: v => write('orders', v),
    reset: () => { Object.keys(localStorage).filter(k => k.startsWith(PFX)).forEach(k => localStorage.removeItem(k)); location.reload(); },
    img: (i, t) => typeof i === 'string' ? i : 'img/' + (t ? 't' : 'p') + '/' + i + '.jpg',
    money: n => '₹' + new Intl.NumberFormat('en-IN').format(Math.round(n)),
    /* cart / wishlist / recent / user */
    cart: () => read('cart', []), saveCart: v => write('cart', v),
    wish: () => read('wish', []), saveWish: v => write('wish', v),
    recent: () => read('recent', []), saveRecent: v => write('recent', v),
    searches: () => read('searches', []), saveSearches: v => write('searches', v),
    user: () => read('user', null), saveUser: v => write('user', v),
    accounts: () => read('accounts', []), saveAccounts: v => write('accounts', v),
    addresses: () => read('addresses', []), saveAddresses: v => write('addresses', v),
    draft: () => read('draft', {}), saveDraft: v => write('draft', v),
    lines() {
      const ps = GK.products();
      return GK.cart().map(c => { const p = ps.find(x => x.id === c.pid); return p ? { key: c.pid + '|' + (c.size || ''), p, size: c.size || null, qty: c.qty } : null; }).filter(Boolean);
    },
    totals(opt) {
      opt = opt || {}; const s = GK.settings(), ls = GK.lines();
      const sub = ls.reduce((a, l) => a + l.p.price * l.qty, 0);
      let disc = 0, cp = null;
      if (opt.coupon) { cp = GK.coupons().find(c => c.active && c.code === opt.coupon.toUpperCase()); if (cp && sub >= cp.min) disc = cp.type === 'percent' ? Math.round(sub * cp.value / 100) : cp.value; else cp = null; }
      const method = opt.shipMethod || 'standard';
      const shipFee = !ls.length ? 0 : method === 'express' ? s.ship.express : (sub - disc >= s.ship.freeAbove ? 0 : s.ship.standard);
      const wrapFee = opt.wrapFee || 0;
      return { sub, disc, coupon: cp ? cp.code : '', shipFee, wrapFee, total: sub - disc + shipFee + wrapFee, count: ls.reduce((a, l) => a + l.qty, 0) };
    },
    nextOrderId() { const os = GK.orders(); return 'SG-' + (Math.max(1000, ...os.map(o => +String(o.id).replace('SG-', '') || 0)) + 1); }
  };
  window.GK = GK;
})();

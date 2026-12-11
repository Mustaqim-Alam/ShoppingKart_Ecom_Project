// Fills the database with demo data: products, customers, orders, reviews and coupons.
//
//   npm run seed           add demo data (replaces earlier demo data)
//   npm run seed -- --clear remove demo data only
//
// Only demo records are touched: products whose photo is under uploads/seed/,
// users whose _id starts with "seed-", orders and reviews of those users and
// the coupon codes listed below. Real users, products and orders are left alone.
// Restart the API afterwards: it caches lists in memory.
import { config } from "dotenv";
import { mkdirSync, writeFileSync } from "fs";
import mongoose from "mongoose";
import { Coupon } from "../Models/coupon.js";
import { Order } from "../Models/order.js";
import { Product } from "../Models/product.js";
import { Review } from "../Models/review.js";
import { User } from "../Models/user.js";

config();

const SEED_DIR = "uploads/seed";
const USER_PREFIX = "seed-";

// Small deterministic random generator, so every run gives the same data
let state = 42;
const rand = () => {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
};
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const pick = <T>(list: T[]) => list[int(0, list.length - 1)];

const now = new Date();
const daysAgo = (days: number) => {
  const d = new Date(now);
  d.setDate(d.getDate() - days);
  d.setHours(int(8, 21), int(0, 59), 0, 0);
  return d;
};

const productList: [string, string, number][] = [
  ["Wireless Earbuds Pro", "electronics", 2499],
  ["Bluetooth Speaker Mini", "electronics", 1799],
  ["Smart Fitness Band", "electronics", 2999],
  ["Mechanical Keyboard", "electronics", 4499],
  ["USB-C Fast Charger", "electronics", 899],
  ["Noise Cancelling Headphones", "electronics", 7999],
  ["Ultrabook Laptop 14", "laptop", 58999],
  ["Gaming Laptop 15", "laptop", 84999],
  ["Laptop Stand Aluminium", "laptop", 1299],
  ["Smartphone X 128GB", "mobile", 21999],
  ["Smartphone Lite 64GB", "mobile", 11999],
  ["Phone Case Clear", "mobile", 399],
  ["Cotton Crew T-Shirt", "fashion", 599],
  ["Denim Jacket", "fashion", 2299],
  ["Running Shoes", "footwear", 3499],
  ["Leather Sneakers", "footwear", 4199],
  ["Canvas Backpack", "accessories", 1499],
  ["Analog Wrist Watch", "accessories", 2799],
  ["Polarised Sunglasses", "accessories", 1199],
  ["Ceramic Coffee Mug", "home", 349],
  ["Desk Lamp LED", "home", 1099],
  ["Non-stick Frying Pan", "kitchen", 999],
  ["Stainless Water Bottle", "kitchen", 649],
  ["Yoga Mat", "sports", 899],
  ["The Pragmatic Programmer", "books", 899],
];

const descriptions: Record<string, string> = {
  "Wireless Earbuds Pro": "True wireless earbuds with active noise cancelling, 8 hours of playback and a pocket charging case that adds another 24. IPX4 sweat resistant.",
  "Bluetooth Speaker Mini": "A palm-sized speaker with surprisingly full sound, 12-hour battery and a splash-proof body. Pair two for stereo.",
  "Smart Fitness Band": "Tracks steps, heart rate, sleep and 14 workout modes, with a bright AMOLED screen and up to 10 days on a charge.",
  "Mechanical Keyboard": "Tenkeyless mechanical keyboard with hot-swappable tactile switches, white backlight and a detachable USB-C cable.",
  "USB-C Fast Charger": "30 W USB-C power adapter that fast-charges phones, tablets and small laptops. Compact, with foldable pins.",
  "Noise Cancelling Headphones": "Over-ear headphones with adaptive noise cancelling, 30-hour battery, soft memory-foam cushions and a travel case.",
  "Ultrabook Laptop 14": "A 1.2 kg 14-inch laptop with a sharp 2.2K display, 16 GB RAM, 512 GB SSD and all-day battery life.",
  "Gaming Laptop 15": "15.6-inch 144 Hz gaming laptop with a dedicated graphics card, 16 GB RAM, 1 TB SSD and a per-key RGB keyboard.",
  "Laptop Stand Aluminium": "Adjustable aluminium stand that lifts your screen to eye level and keeps your laptop cool. Folds flat for travel.",
  "Smartphone X 128GB": "6.5-inch AMOLED phone with a 50 MP main camera, 128 GB storage and a 5000 mAh battery with fast charging.",
  "Smartphone Lite 64GB": "A dependable everyday phone with a 6.1-inch display, dual cameras, 64 GB storage and a two-day battery.",
  "Phone Case Clear": "Slim, crystal-clear case with raised edges to protect the screen and camera, and grippy shock-absorbing corners.",
  "Cotton Crew T-Shirt": "Soft 100% cotton crew-neck tee in a relaxed regular fit. Pre-shrunk, so it keeps its shape wash after wash.",
  "Denim Jacket": "Classic mid-wash denim jacket with button-flap chest pockets. Sturdy, slightly stretchy and made to fade nicely.",
  "Running Shoes": "Lightweight running shoes with a breathable mesh upper and a cushioned, responsive sole for daily miles.",
  "Leather Sneakers": "Minimal white sneakers in full-grain leather with a padded collar and a durable rubber cupsole.",
  "Canvas Backpack": "Water-resistant canvas backpack with a padded 15-inch laptop sleeve, two side pockets and a hidden back pocket.",
  "Analog Wrist Watch": "A clean analog watch with a stainless-steel case, scratch-resistant glass and a genuine leather strap.",
  "Polarised Sunglasses": "Polarised lenses that cut glare, with full UV400 protection and a lightweight frame for all-day wear.",
  "Ceramic Coffee Mug": "A 350 ml stoneware mug with a matte glaze. Microwave and dishwasher safe.",
  "Desk Lamp LED": "Dimmable LED desk lamp with three colour temperatures, a flexible neck and a USB port to charge your phone.",
  "Non-stick Frying Pan": "24 cm non-stick pan with an induction-ready base and a cool-touch handle. Cooks evenly with little oil.",
  "Stainless Water Bottle": "Double-walled 750 ml bottle that keeps drinks cold for 24 hours or hot for 12. Leak-proof lid.",
  "Yoga Mat": "6 mm cushioned yoga mat with a non-slip texture on both sides and a carry strap.",
  "The Pragmatic Programmer": "The classic guide to the craft of software development, from writing flexible code to working in a team.",
};

const reviewComments: Record<number, string[]> = {
  5: ["Excellent quality, exactly as described.", "Love it! Worth every rupee.", "Fast delivery and the product is great.", "Better than I expected. Highly recommend.", "Using it daily, no complaints at all."],
  4: ["Very good overall, small things could be better.", "Good value for money.", "Happy with it. Packaging could be better.", "Works well, would buy again."],
  3: ["It's okay for the price.", "Decent, but not as good as the photos.", "Average. Does the job."],
  2: ["Quality is lower than I hoped.", "Not great, expected more."],
};

const colours = ["#4f46e5", "#0891b2", "#059669", "#d97706", "#dc2626", "#7c3aed", "#db2777"];

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// A simple placeholder picture with the product name on it
const writePhoto = (file: string, name: string, colour: string) => {
  const words = name.split(" ");
  const lines = [words.slice(0, 2).join(" "), words.slice(2).join(" ")].filter(Boolean);
  const text = lines
    .map((l, i) => `<text x="200" y="${190 + i * 40}" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="bold" fill="#fff">${escapeXml(l)}</text>`)
    .join("");
  writeFileSync(
    `${SEED_DIR}/${file}`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" rx="24" fill="${colour}"/>${text}</svg>`
  );
};

const firstNames = ["Aarav", "Priya", "Rohan", "Sneha", "Arjun", "Ananya", "Vikram", "Meera", "Kabir", "Isha", "Rahul", "Neha", "Aditya", "Pooja", "Karan", "Divya", "Sameer", "Riya"];
const lastNames = ["Sharma", "Verma", "Khan", "Iyer", "Patel", "Reddy", "Das", "Singh", "Gupta", "Nair"];
const cities: [string, string, number][] = [
  ["Mumbai", "Maharashtra", 400001],
  ["Delhi", "Delhi", 110001],
  ["Bengaluru", "Karnataka", 560001],
  ["Hyderabad", "Telangana", 500001],
  ["Chennai", "Tamil Nadu", 600001],
  ["Kolkata", "West Bengal", 700001],
  ["Pune", "Maharashtra", 411001],
  ["Jaipur", "Rajasthan", 302001],
];

const coupons = [
  { code: "WELCOME100", amount: 100 },
  { code: "FESTIVE250", amount: 250 },
  { code: "SAVE500", amount: 500 },
];

const clearSeed = async () => {
  const seedUsers = { _id: { $regex: `^${USER_PREFIX}` } };
  const [orders, , users, products, coupon] = await Promise.all([
    Order.deleteMany({ user: { $regex: `^${USER_PREFIX}` } }),
    Review.deleteMany({ user: { $regex: `^${USER_PREFIX}` } }),
    User.deleteMany(seedUsers),
    Product.deleteMany({ photo: { $regex: `^${SEED_DIR}/` } }),
    Coupon.deleteMany({ code: { $in: coupons.map((c) => c.code) } }),
  ]);
  console.log(
    `Removed demo data: ${products.deletedCount} products, ${users.deletedCount} users, ${orders.deletedCount} orders, ${coupon.deletedCount} coupons`
  );
};

// Validate with the Mongoose model, then insert through the driver so the
// createdAt dates spread over the past year are kept (Mongoose would
// otherwise set them all to now).
const insertWithDates = async (model: mongoose.Model<any>, docs: object[]) => {
  const validated = await Promise.all(
    docs.map(async (d) => {
      const doc = new model(d);
      await doc.validate();
      return doc.toObject();
    })
  );
  await model.collection.insertMany(validated);
  return validated;
};

const seed = async () => {
  mkdirSync(SEED_DIR, { recursive: true });

  // Products, added over the past 6 months; a few out of stock
  const productDocs = productList.map(([name, category, price], i) => {
    const file = `product-${i + 1}.svg`;
    writePhoto(file, name, colours[i % colours.length]);
    const createdAt = daysAgo(int(0, 180));
    return {
      name,
      description: descriptions[name] ?? "",
      category,
      price,
      stock: i % 8 === 3 ? 0 : int(5, 80),
      photo: `${SEED_DIR}/${file}`,
      photos: [`${SEED_DIR}/${file}`],
      createdAt,
      updatedAt: createdAt,
    };
  });
  const products = await insertWithDates(Product, productDocs);

  // Customers, joined over the past year
  const userDocs = Array.from({ length: 18 }, (_, i) => {
    const first = firstNames[i % firstNames.length];
    const last = pick(lastNames);
    const createdAt = daysAgo(int(0, 365));
    return {
      _id: `${USER_PREFIX}${i + 1}`,
      name: `${first} ${last}`,
      email: `${first}.${last}.${i + 1}@example.com`.toLowerCase(),
      photo: `https://api.dicebear.com/9.x/initials/svg?seed=${first}%20${last}`,
      role: "user",
      gender: i % 2 === 0 ? "male" : "female",
      dob: new Date(int(1970, 2006), int(0, 11), int(1, 28)),
      createdAt,
      updatedAt: createdAt,
    };
  });
  const users = await insertWithDates(User, userDocs);

  // Orders over the past year, more of them in recent months
  const orderDocs = Array.from({ length: 70 }, () => {
    const user = pick(users);
    const age = Math.floor(Math.pow(rand(), 1.6) * 360);
    const createdAt = daysAgo(age);

    const items = Array.from({ length: int(1, 3) }, () => pick(products));
    const orderItems = [...new Map(items.map((p) => [String(p._id), p])).values()].map((p) => ({
      name: p.name,
      photo: p.photo,
      price: p.price,
      quantity: int(1, 3),
      productId: p._id,
    }));

    const subTotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const tax = Math.round(subTotal * 0.18);
    const shippingCharge = subTotal > 1000 ? 0 : 200;
    const discount = rand() < 0.3 ? pick(coupons).amount : 0;
    const total = Math.max(subTotal + tax + shippingCharge - discount, 0);

    // Old orders are delivered; recent ones are still on their way
    const status = age > 20 ? "Delivered" : age > 5 ? pick(["Shipped", "Delivered"]) : pick(["Processing", "Shipped"]);
    const [city, state, pincode] = pick(cities);
    const paymentMethod = rand() < 0.45 ? "card" : "cod";

    return {
      paymentMethod,
      // Cash is collected on delivery; card orders are paid up front
      paymentStatus: paymentMethod === "card" || status === "Delivered" ? "paid" : "pending",
      shippingInfo: { address: `${int(1, 250)}, ${pick(["MG Road", "Park Street", "Lake View", "Station Road", "Hill Colony"])}`, city, state, country: "India", pincode },
      status,
      user: user._id,
      subTotal,
      tax,
      shippingCharge,
      discount,
      total,
      orderItems,
      createdAt,
      updatedAt: createdAt,
    };
  });
  const orders = await insertWithDates(Order, orderDocs);

  // Verified reviews: about 60% of delivered items get one, a few days after the order
  const reviewed = new Map<string, object>();
  for (const order of orders as any[]) {
    if (order.status !== "Delivered") continue;
    for (const item of order.orderItems) {
      const key = `${order.user}-${item.productId}`;
      if (reviewed.has(key) || rand() > 0.6) continue;
      const roll = rand();
      const rating = roll < 0.5 ? 5 : roll < 0.8 ? 4 : roll < 0.95 ? 3 : 2;
      const createdAt = new Date(order.createdAt.getTime() + int(3, 15) * 86400000);
      reviewed.set(key, {
        product: item.productId,
        user: order.user,
        rating,
        comment: pick(reviewComments[rating]),
        verified: true,
        createdAt: createdAt > now ? now : createdAt,
        updatedAt: createdAt > now ? now : createdAt,
      });
    }
  }
  const reviews = await insertWithDates(Review, [...reviewed.values()]);

  // Average rating and count on each product
  for (const product of products as any[]) {
    const own = (reviews as any[]).filter((r) => String(r.product) === String(product._id));
    const avg = own.length ? own.reduce((s, r) => s + r.rating, 0) / own.length : 0;
    await Product.collection.updateOne(
      { _id: product._id },
      { $set: { ratings: Math.round(avg * 10) / 10, numOfReviews: own.length } }
    );
  }

  await Coupon.insertMany(coupons);

  console.log(
    `Added demo data: ${products.length} products, ${users.length} users, ${orders.length} orders, ${reviews.length} reviews, ${coupons.length} coupons`
  );
};

const main = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set in Server/.env");

  await mongoose.connect(uri, { dbName: "ECommerce_MERN" });
  await clearSeed();
  if (!process.argv.includes("--clear")) await seed();
  await mongoose.disconnect();
  console.log("Done. Restart the API so it drops its cached lists.");
};

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});

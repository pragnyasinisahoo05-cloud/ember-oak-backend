/**
 * Seed script — creates admin user + default menu items in MongoDB.
 * Run once: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const MenuItem = require('./models/MenuItem');
const connectDB = require('./config/db');

const DEFAULT_MENU = [
  { name: 'Single Origin Espresso', category: 'Coffee', description: 'Washed Ethiopian Yirgacheffe, citrus & floral notes.', price: 180, featured: true },
  { name: 'Flat White',             category: 'Coffee', description: 'Double ristretto with silky microfoam. A Melbourne classic.', price: 220 },
  { name: 'Cold Brew Tonic',        category: 'Coffee', description: '18-hour cold brew over tonic water & ice. Bright & effervescent.', price: 260 },
  { name: 'Spiced Chai Latte',      category: 'Coffee', description: 'House-made masala chai with oat milk & cinnamon.', price: 200 },
  { name: 'Avocado Toast',          category: 'Food',   description: 'Sourdough, smashed avo, chilli flakes, microgreens & lemon zest.', price: 320, featured: true },
  { name: 'Shakshuka',              category: 'Food',   description: 'Poached eggs in spiced tomato & pepper sauce, served with bread.', price: 380 },
  { name: 'Oak Club Sandwich',      category: 'Food',   description: 'Triple decker with grilled chicken, cheddar, aioli & roasted peppers.', price: 420 },
  { name: 'Seasonal Salad',         category: 'Food',   description: 'Market greens, candied walnuts, goat cheese & honey mustard dressing.', price: 340 },
  { name: 'Butter Croissant',       category: 'Pastries', description: 'Laminated dough, 72-hour ferment. Shatteringly crisp.', price: 160, featured: true },
  { name: 'Cardamom Morning Bun',   category: 'Pastries', description: 'Rolled in cardamom sugar, light brioche dough with orange zest.', price: 180 },
  { name: 'Almond Financier',       category: 'Pastries', description: 'Brown butter & almond meal. Crisp edges, moist center.', price: 150 },
  { name: 'Watermelon Cooler',      category: 'Drinks', description: 'Fresh watermelon, mint, lime & sparkling water.', price: 200 },
  { name: 'Hibiscus Iced Tea',      category: 'Drinks', description: 'Hibiscus flower, honey, lemon & fresh thyme.', price: 180 },
  { name: 'Matcha Lemonade',        category: 'Drinks', description: 'Ceremonial grade matcha, fresh lemon, agave syrup.', price: 240 },
];

(async () => {
  await connectDB();

  // Admin user
  const existing = await User.findOne({ email: 'admin@emberandoak.in' });
  if (existing) {
    console.log('✅ Admin user already exists.');
  } else {
    await User.create({ name: 'Admin', email: 'admin@emberandoak.in', password: 'Admin@1234', role: 'admin' });
    console.log('✅ Admin user created.');
    console.log('   Email:    admin@emberandoak.in');
    console.log('   Password: Admin@1234  ← Change this!');
  }

  // Menu items
  const count = await MenuItem.countDocuments();
  if (count > 0) {
    console.log(`✅ Menu already has ${count} items. Skipping menu seed.`);
  } else {
    await MenuItem.insertMany(DEFAULT_MENU);
    console.log(`✅ Seeded ${DEFAULT_MENU.length} menu items.`);
  }

  await mongoose.disconnect();
  process.exit(0);
})();

const express = require('express');
const { body, validationResult } = require('express-validator');
const MenuItem = require('../models/MenuItem');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// ── GET /api/menu ──────────────────────────────────────
// Public — returns all available items (or all items for admin via ?all=true)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.all === 'true' ? {} : { available: true };
    const items = await MenuItem.find(filter).sort({ category: 1, sortOrder: 1, createdAt: 1 });
    res.json({ items });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ── GET /api/menu/:id ─────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found.' });
    res.json({ item });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ── POST /api/menu ────────────────────────────────────
// Admin only: create a new menu item
router.post(
  '/',
  protect,
  adminOnly,
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('category').notEmpty().withMessage('Category is required.'),
    body('price').isNumeric({ min: 0 }).withMessage('Price must be a number.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

    try {
      const item = await MenuItem.create(req.body);
      res.status(201).json({ message: 'Menu item created.', item });
    } catch (err) {
      res.status(500).json({ message: 'Server error: ' + err.message });
    }
  }
);

// ── PUT /api/menu/:id ─────────────────────────────────
// Admin only: update a menu item
router.put(
  '/:id',
  protect,
  adminOnly,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty.'),
    body('price').optional().isNumeric({ min: 0 }).withMessage('Price must be a number.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

    try {
      const item = await MenuItem.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
      if (!item) return res.status(404).json({ message: 'Item not found.' });
      res.json({ message: 'Menu item updated.', item });
    } catch (err) {
      res.status(500).json({ message: 'Server error: ' + err.message });
    }
  }
);

// ── PATCH /api/menu/:id/toggle ────────────────────────
// Admin only: toggle available on/off quickly
router.patch('/:id/toggle', protect, adminOnly, async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found.' });
    item.available = !item.available;
    await item.save();
    res.json({ message: `Item marked ${item.available ? 'available' : 'unavailable'}.`, item });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ── DELETE /api/menu/:id ──────────────────────────────
// Admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found.' });
    res.json({ message: 'Menu item deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

module.exports = router;

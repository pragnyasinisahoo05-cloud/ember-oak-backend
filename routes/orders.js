const express = require('express');
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// ── POST /api/orders ───────────────────────────────────
router.post(
  '/',
  optionalAuth,
  [
    body('items').isArray({ min: 1 }).withMessage('At least one item required.'),
    body('items.*.name').notEmpty().withMessage('Item name required.'),
    body('items.*.qty').isInt({ min: 1 }).withMessage('Item qty must be >= 1.'),
    body('items.*.price').isNumeric().withMessage('Item price must be a number.'),
    body('total').isNumeric().withMessage('Order total required.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

    try {
      const order = await Order.create({
        ...req.body,
        user: req.user ? req.user._id : null,
        userName: req.user ? req.user.name : 'Guest',
      });
      res.status(201).json({ message: 'Order placed!', order });
    } catch (err) {
      res.status(500).json({ message: 'Server error: ' + err.message });
    }
  }
);

// ── GET /api/orders ────────────────────────────────────
// Customer: their own orders. Admin: all orders.
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ── PATCH /api/orders/:id/status ──────────────────────
// Admin only: update order status
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.json({ message: 'Status updated.', order });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ── DELETE /api/orders/:id ─────────────────────────────
// Admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: 'Order deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

module.exports = router;

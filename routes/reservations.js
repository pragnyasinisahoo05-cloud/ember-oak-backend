const express = require('express');
const { body, validationResult } = require('express-validator');
const Reservation = require('../models/Reservation');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// ── POST /api/reservations ─────────────────────────────
// Anyone can book (guest or logged-in user)
router.post(
  '/',
  optionalAuth,
  [
    body('firstName').trim().notEmpty().withMessage('First name required.'),
    body('lastName').trim().notEmpty().withMessage('Last name required.'),
    body('email').isEmail().withMessage('Valid email required.'),
    body('date').notEmpty().withMessage('Date required.'),
    body('time').notEmpty().withMessage('Time required.'),
    body('guests').notEmpty().withMessage('Guest count required.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

    try {
      const reservation = await Reservation.create({
        ...req.body,
        user: req.user ? req.user._id : null,
      });
      res.status(201).json({ message: 'Reservation confirmed!', reservation });
    } catch (err) {
      res.status(500).json({ message: 'Server error: ' + err.message });
    }
  }
);

// ── GET /api/reservations ──────────────────────────────
// Customer: sees only their own. Admin: sees all.
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
    const reservations = await Reservation.find(filter).sort({ createdAt: -1 });
    res.json({ reservations });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ── PATCH /api/reservations/:id/status ────────────────
// Admin only: update reservation status
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!reservation) return res.status(404).json({ message: 'Reservation not found.' });
    res.json({ message: 'Status updated.', reservation });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ── DELETE /api/reservations/:id ──────────────────────
// Admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Reservation.findByIdAndDelete(req.params.id);
    res.json({ message: 'Reservation deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

module.exports = router;

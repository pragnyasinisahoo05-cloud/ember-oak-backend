const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuItemId: { type: Number, required: true },
  name:       { type: String, required: true },
  price:      { type: Number, required: true },
  qty:        { type: Number, required: true, min: 1 },
  subtotal:   { type: Number, required: true },
});

const orderSchema = new mongoose.Schema(
  {
    user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    userName:    { type: String, default: 'Guest' },
    items:       { type: [orderItemSchema], required: true },
    tableNo:     { type: String, default: '' },
    notes:       { type: String, default: '' },
    total:       { type: Number, required: true },
    status:      { type: String, enum: ['new', 'preparing', 'ready', 'delivered', 'cancelled'], default: 'new' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);

// routes/registrations.js
const express      = require('express');
const router       = express.Router();
const Registration = require('../models/Registration');

// ── POST /api/registrations ── Save after payment ──────────
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, college, eventId, eventName, date, time, location, amount, paymentMethod, transactionId } = req.body;

    if (!name || !email || !eventName) {
      return res.status(400).json({ success: false, message: 'Name, email and event name are required.' });
    }

    const registrationId = 'EV-' + new Date().getFullYear() + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();
    const seatNo = 'A-' + Math.floor(Math.random() * 290 + 10);

    const reg = new Registration({
      registrationId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone || '',
      college: college || '',
      eventId: eventId || '',
      eventName: eventName.trim(),
      date: date || '',
      time: time || '',
      location: location || '',
      amount: Number(amount) || 0,
      paymentStatus: 'Paid',
      paymentMethod: paymentMethod || 'Card',
      transactionId: transactionId || ('TXN' + Date.now()),
      seatNo,
    });

    await reg.save();
    console.log(`✅ SAVED → ${registrationId} | ${name} | ${email} | ${eventName}`);

    res.status(201).json({ success: true, registrationId: reg.registrationId, seatNo: reg.seatNo, transactionId: reg.transactionId });
  } catch (err) {
    console.error('❌ Save error:', err.message);
    if (err.code === 11000) return res.status(409).json({ success: false, message: 'Duplicate, please retry.' });
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ── GET /api/registrations ── All records for admin spreadsheet ──
router.get('/', async (req, res) => {
  try {
    const regs = await Registration.find().sort({ registeredAt: -1 });
    res.json(regs);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ── GET /api/registrations/:id ── Single record ──
router.get('/:id', async (req, res) => {
  try {
    const reg = await Registration.findOne({ registrationId: req.params.id });
    if (!reg) return res.status(404).json({ message: 'Not found' });
    res.json(reg);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ── PUT /api/registrations/:id ── Edit (admin) ──
router.put('/:id', async (req, res) => {
  try {
    const updated = await Registration.findOneAndUpdate({ registrationId: req.params.id }, { $set: req.body }, { new: true });
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ message: 'Update failed' });
  }
});

// ── DELETE /api/registrations/:id ── Delete (admin) ──
router.delete('/:id', async (req, res) => {
  try {
    await Registration.findOneAndDelete({ registrationId: req.params.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Delete failed' });
  }
});

module.exports = router;
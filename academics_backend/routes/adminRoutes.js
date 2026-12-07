// Backend: routes/adminRoutes.js (ya server.js mein add kar le)
import express from 'express';
import mongoose from 'mongoose';

const router = express.Router();

// Simple Admin Password Middleware
const verifyAdmin = (req, res, next) => {
  const adminKey = req.headers['x-admin-key'];
  const expectedKey = process.env.ADMIN_PASSWORD || 'RaptorAdmin@2027';
  if (adminKey !== expectedKey) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  next();
};

// POST /api/admin/login -> Password verify karne ke liye
router.post('/login', (req, res) => {
  const { password } = req.body;
  const expectedKey = process.env.ADMIN_PASSWORD || 'RaptorAdmin@2027';
  if (password === expectedKey) {
    return res.json({ success: true, token: expectedKey });
  }
  return res.status(401).json({ success: false, message: 'Wrong admin password' });
});

// GET /api/admin/leads -> Chaaro collections ka data ek saath laane ke liye
router.get('/leads', verifyAdmin, async (req, res) => {
  try {
    const db = mongoose.connection.db;

    const [chatleads, contacts, counsellings, institutionapplications] = await Promise.all([
      db.collection('chatleads').find({}).sort({ createdAt: -1, _id: -1 }).toArray(),
      db.collection('contacts').find({}).sort({ createdAt: -1, _id: -1 }).toArray(),
      db.collection('counsellings').find({}).sort({ createdAt: -1, _id: -1 }).toArray(),
      db.collection('institutionapplications').find({}).sort({ createdAt: -1, _id: -1 }).toArray(),
    ]);

    res.json({
      success: true,
      data: {
        chatleads,
        contacts,
        counsellings,
        institutionapplications,
      },
    });
  } catch (err) {
    console.error('Admin Fetch Error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch leads' });
  }
});

// DELETE /api/admin/leads/:collection/:id -> Duplicate / test entry delete karne ke liye
router.delete('/leads/:collection/:id', verifyAdmin, async (req, res) => {
  try {
    const allowed = ['chatleads', 'contacts', 'counsellings', 'institutionapplications'];
    const { collection, id } = req.params;
    if (!allowed.includes(collection)) {
      return res.status(400).json({ success: false, message: 'Invalid collection' });
    }

    const db = mongoose.connection.db;
    await db.collection(collection).deleteOne({ _id: new mongoose.Types.ObjectId(id) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Delete failed' });
  }
});

export default router;
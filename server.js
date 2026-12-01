require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const crypto = require('crypto');
const app = express();
app.use(express.json());
app.use(cors());

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'authgovt1';
const adminTokens = new Set();

function requireAdmin(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  if (!adminTokens.has(token)) {
    return res.status(401).json({ message: 'Admin Login Required.' });
  }
  next();
}

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected');
    addSampleTickets();
  })
  .catch((err) => console.error('MongoDB connection failed:', err));

const BarFillOut = mongoose.model(
  'BarFillOut',
  new mongoose.Schema({
    barangayLocation: { type: String, required: true },
    issueAndConcern: { type: String, required: true },
    placeOfResidence: { type: String, required: true },
    roadNumber: { type: Number, required: true, min: 1 },
    nameOfResident: { type: String, default: '' },
    category: {
      type: String,
      enumeration: ['Infrastructure', 'Sanitation', 'Peace and Order', 'Health', 'Utilities', 'Noise', 'Other'],
      default: 'Other',
    },
    status: {type: String, enumeration: ['Pending', 'In Progress', 'Resolved', 'Rejected'], default: 'Pending' },
    createdAt: {type: Date, default: Date.now},
  }),
);

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD){
    return res.status(401).json({message: 'Invalid Credentials.'});
  }
  const token = crypto.randomUUID();
  adminTokens.add(token);
  res.json({token});
});

app.get('/api/barangay', requireAdmin, async (req, res) => {
  try {
    const items = await BarFillOut.find().sort({ _id: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/barangay/:id', requireAdmin, async (req, res) =>{
  try{
    const item = await BarFillOut.findById(req.params.id);
    if (!item) return res.status(404).json({message: '404 Not Found.'});
    res.json(item);
  } catch (err){
    res.status(400).json({message: err.message});
  }
});

app.post('/api/barangay', requireAdmin, async (req, res) => {
  try {
    const created = await BarFillOut.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.put('/api/barangay/:id', requireAdmin, async (req, res) => {
  try {
    const updated = await BarFillOut.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: '404 Not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.delete('/api/barangay/:id', requireAdmin, async (req, res) => {
  try {
    await BarFillOut.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.listen(5000, () => {
  console.log('Server is running on port 5000');
});

app.post('/api/barangay', async (req, res) => {
  try {
    const { barangayLocation, issueAndConcern, placeOfResidence, roadNumber, nameOfResident, category } = req.body;
    const created = await BarFillOut.create({
      barangayLocation,
      issueAndConcern,
      placeOfResidence,
      roadNumber,
      nameOfResident,
      category,
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

async function addSampleTickets() {
  if ((await BarFillOut.countDocuments()) > 0) return;

  const day = 24 * 60 * 60 * 1000;
  const samples = [
    { daysAgo: 21, barangayLocation: 'Barangay Name', category: 'Category', status: 'Pending', roadNumber: 1423, placeOfResidence: 'Street', nameOfResident: 'Resident Name', issueAndConcern: 'N/A' },
  ];

  await BarFillOut.insertMany(
    samples.map(({ daysAgo, ...ticket }) => ({ ...ticket, createdAt: new Date(Date.now() - daysAgo * day) })),
  );
  console.log('Sample tickets added');
}

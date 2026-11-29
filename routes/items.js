const router = require('express').Router();
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { requireAuth } = require('../middleware/auth');

const EDITABLE = ['type', 'name', 'category', 'description', 'location', 'date', 'image'];
const pick = (body = {}) =>
  Object.fromEntries(EDITABLE.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
// Treat user search text as plain text, not as a regular expression
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const text = (v) => (typeof v === 'string' ? v.trim().slice(0, 80) : '');
const canManage = (item, user) => user.role === 'admin' || item.owner.equals(user._id);

router.get('/categories', (req, res) => res.json(Item.CATEGORIES));

// Search, filter and sort by date (additional feature)
router.get('/', async (req, res) => {
  const filter = {};
  const q = text(req.query.q);
  const location = text(req.query.location);
  if (q) {
    const re = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: re }, { description: re }];
  }
  if (location) filter.location = new RegExp(escapeRegex(location), 'i');
  if (text(req.query.category)) filter.category = text(req.query.category);
  if (text(req.query.type)) filter.type = text(req.query.type);

  const direction = req.query.sort === 'oldest' ? 1 : -1;
  const items = await Item.find(filter)
    .sort({ date: direction, createdAt: direction })
    .limit(100)
    .populate('owner', 'name');
  res.json(items);
});

router.get('/mine', requireAuth, async (req, res) => {
  res.json(await Item.find({ owner: req.user._id }).sort({ createdAt: -1 }));
});

router.get('/:id', async (req, res) => {
  const item = await Item.findById(req.params.id).populate('owner', 'name');
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
});

router.post('/', requireAuth, async (req, res) => {
  const item = await Item.create({ ...pick(req.body), owner: req.user._id });
  res.status(201).json(item);
});

router.put('/:id', requireAuth, async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  if (!canManage(item, req.user)) return res.status(403).json({ error: 'You cannot edit this item' });
  item.set(pick(req.body));
  // Only an admin can change status directly
  if (req.user.role === 'admin' && req.body?.status !== undefined) {
    const approved = await Claim.exists({ item: item._id, status: 'approved' });
    if (req.body.status === 'open' && approved) {
      return res.status(409).json({ error: 'Reject the approved claim to reopen this item' });
    }
    item.status = req.body.status;
  }
  await item.save();
  res.json(item);
});

router.delete('/:id', requireAuth, async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  if (!canManage(item, req.user)) return res.status(403).json({ error: 'You cannot delete this item' });
  await Claim.deleteMany({ item: item._id });
  await item.deleteOne();
  res.json({ message: 'Item deleted' });
});

module.exports = router;

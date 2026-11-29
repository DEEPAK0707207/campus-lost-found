const router = require('express').Router();
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

// Submit a claim
router.post('/', async (req, res) => {
  const { itemId, message } = req.body || {};
  if (typeof itemId !== 'string') return res.status(400).json({ error: 'itemId is required' });
  const item = await Item.findById(itemId);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  if (item.owner.equals(req.user._id)) {
    return res.status(400).json({ error: 'You cannot claim your own listing' });
  }
  if (item.status !== 'open') return res.status(409).json({ error: 'Item is no longer open for claims' });
  const claim = await Claim.create({ item: item._id, claimant: req.user._id, message });
  res.status(201).json(claim);
});

// Claims made by me
router.get('/mine', async (req, res) => {
  const claims = await Claim.find({ claimant: req.user._id })
    .populate('item', 'name type status').sort({ createdAt: -1 });
  res.json(claims);
});

// Claims other people made on my listings
router.get('/received', async (req, res) => {
  const ids = await Item.find({ owner: req.user._id }).distinct('_id');
  const claims = await Claim.find({ item: { $in: ids } })
    .populate('item', 'name type status')
    .populate('claimant', 'name email').sort({ createdAt: -1 });
  res.json(claims);
});

// Approve or reject: allowed for the listing owner or an admin
router.patch('/:id', async (req, res) => {
  const { status } = req.body || {};
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Status must be approved or rejected' });
  }
  const claim = await Claim.findById(req.params.id);
  if (!claim) return res.status(404).json({ error: 'Claim not found' });
  const item = await Item.findById(claim.item);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  const isAdmin = req.user.role === 'admin';
  if (!isAdmin && !item.owner.equals(req.user._id)) {
    return res.status(403).json({ error: 'You cannot review this claim' });
  }
  // Owners decide pending claims only; an admin can also revoke an approval
  const revoking = isAdmin && claim.status === 'approved' && status === 'rejected';
  if (claim.status !== 'pending' && !revoking) {
    return res.status(409).json({ error: 'Claim has already been reviewed' });
  }
  if (revoking && item.status === 'returned') {
    return res.status(409).json({ error: 'Item has already been returned' });
  }

  if (status === 'approved') {
    // One atomic update, so two claims cannot both be approved
    const updated = await Item.findOneAndUpdate(
      { _id: item._id, status: 'open' }, { status: 'claimed' });
    if (!updated) return res.status(409).json({ error: 'Item is no longer open' });
    await Claim.updateMany(
      { item: item._id, _id: { $ne: claim._id }, status: 'pending' }, { status: 'rejected' });
  }
  if (revoking) await Item.updateOne({ _id: item._id }, { status: 'open' });

  claim.status = status;
  await claim.save();
  res.json(claim);
});

module.exports = router;

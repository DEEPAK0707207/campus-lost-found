const router = require('express').Router();
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const User = require('../models/User');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.use(requireAuth, requireAdmin);

router.get('/stats', async (req, res) => {
  const [users, items, lost, found, open, claimed, returned, claims, pendingClaims] =
    await Promise.all([
      User.countDocuments(), Item.countDocuments(),
      Item.countDocuments({ type: 'lost' }), Item.countDocuments({ type: 'found' }),
      Item.countDocuments({ status: 'open' }), Item.countDocuments({ status: 'claimed' }),
      Item.countDocuments({ status: 'returned' }),
      Claim.countDocuments(), Claim.countDocuments({ status: 'pending' })
    ]);
  res.json({ users, items, lost, found, open, claimed, returned, claims, pendingClaims });
});

router.get('/claims', async (req, res) => {
  const claims = await Claim.find()
    .populate('item', 'name type status')
    .populate('claimant', 'name email').sort({ createdAt: -1 });
  res.json(claims);
});

module.exports = router;

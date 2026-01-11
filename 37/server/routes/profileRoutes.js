const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const uploadAvatar = require('../middleware/uploadAvatar');
const path = require('path');
const fs = require('fs');

router.post('/avatar', verifyToken, uploadAvatar.single('avatar'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'PNG/JPEG talab qilinadi' });
  return res.status(201).json({ url: `/uploads/avatars/${req.userId}.png` });
});

router.get('/avatar', verifyToken, (_req, res) => {
  const filePath = path.join(__dirname, '..', 'uploads', 'avatars', `${_req.userId}.png`);
  if (fs.existsSync(filePath)) return res.json({ url: `/uploads/avatars/${_req.userId}.png` });
  return res.json({ url: null });
});

module.exports = router;


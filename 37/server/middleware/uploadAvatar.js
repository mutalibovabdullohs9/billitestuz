const multer = require('multer');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'uploads', 'avatars');
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, dir),
  filename: (req, file, cb) => cb(null, `${req.userId}.png`)
});

const fileFilter = (_req, file, cb) => {
  if (file.mimetype === 'image/png' || file.mimetype === 'image/jpeg') cb(null, true);
  else cb(null, false);
};

module.exports = multer({ storage, fileFilter });


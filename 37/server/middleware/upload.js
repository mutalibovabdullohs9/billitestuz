const multer = require('multer');
const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    cb(null, 'logo.png');
  }
});

const fileFilter = (_req, file, cb) => {
  if (file.mimetype === 'image/png') cb(null, true);
  else cb(null, false);
};

module.exports = multer({ storage, fileFilter });


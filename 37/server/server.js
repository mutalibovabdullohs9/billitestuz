const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { sequelize } = require('./models');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

// Routes placeholder
app.get('/', (req, res) => {
  res.send('Online Test Platform API');
});

const authRoutes = require('./routes/authRoutes');
const testRoutes = require('./routes/testRoutes');
const attemptRoutes = require('./routes/attemptRoutes');
const adminRoutes = require('./routes/adminRoutes');
const profileRoutes = require('./routes/profileRoutes');
const { User } = require('./models');
const bcrypt = require('bcryptjs');

app.use('/api/auth', authRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/attempts', attemptRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/profile', profileRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

sequelize.query('PRAGMA foreign_keys = ON')
  .then(() => sequelize.sync())
  .then(async () => {
    console.log('Database synced');
    const admin = await User.findOne({ where: { role: 'admin' } });
    if (!admin) {
      await User.create({
        username: 'admin',
        password: bcrypt.hashSync('admin123', 8),
        role: 'admin'
      });
    }
    const student = await User.findOne({ where: { username: 'student' } });
    if (!student) {
      await User.create({
        username: 'student',
        password: bcrypt.hashSync('student123', 8),
        role: 'student',
        className: '10-A',
        performanceCategory: 'average'
      });
    }
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to sync database:', err);
  });

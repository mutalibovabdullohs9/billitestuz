const { User } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const secretKey = process.env.JWT_SECRET || 'secret_key';

const genCreds = (firstName, lastName) => {
  const base = `${(firstName || 'user').toLowerCase()}.${(lastName || 'account').toLowerCase()}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  const username = `${base}${rand}`;
  const passwordPlain = Math.random().toString(36).slice(-8);
  return { username, passwordPlain };
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ where: { username } });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const passwordIsValid = bcrypt.compareSync(password, user.password);

    if (!passwordIsValid) {
      return res.status(401).json({ message: 'Invalid Password' });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, secretKey, {
      expiresIn: 86400 // 24 hours
    });

    res.status(200).json({
      id: user.id,
      username: user.username,
      role: user.role,
      accessToken: token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.register = async (req, res) => {
  // Only admin can register/create users usually, but for now we might expose it or protect it
  // The requirement says "Admin can create users".
  try {
    const { firstName, lastName, role, className } = req.body;

    let username, passwordPlain;
    for (let i = 0; i < 5; i++) {
      const creds = genCreds(firstName, lastName);
      const existingUser = await User.findOne({ where: { username: creds.username } });
      if (!existingUser) {
        username = creds.username;
        passwordPlain = creds.passwordPlain;
        break;
      }
    }
    if (!username) return res.status(500).json({ message: 'Username generation failed' });

    const hashedPassword = bcrypt.hashSync(passwordPlain, 8);

    const user = await User.create({
      username,
      password: hashedPassword,
      role: role || 'student',
      firstName: firstName || null,
      lastName: lastName || null,
      className: className || null
    });

    res.status(201).json({ id: user.id, username, passwordPlain });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] }
        });
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        await User.destroy({ where: { id } });
        res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

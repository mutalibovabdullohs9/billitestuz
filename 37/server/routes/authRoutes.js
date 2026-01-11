const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyAdmin, verifyToken } = require('../middleware/auth');

router.post('/login', authController.login);
router.post('/register', [verifyAdmin], authController.register); // Only admin can create users
router.get('/users', [verifyAdmin], authController.getUsers);
router.delete('/users/:id', [verifyAdmin], authController.deleteUser);

module.exports = router;

const express = require('express');
const router = express.Router();
const attemptController = require('../controllers/attemptController');
const { verifyAdmin, verifyToken } = require('../middleware/auth');

// Student Routes
router.post('/start', [verifyToken], attemptController.startAttempt);
router.post('/submit', [verifyToken], attemptController.submitAttempt);
router.get('/history', [verifyToken], attemptController.getAttemptHistory);

// Admin Routes
router.get('/all', [verifyAdmin], attemptController.getAdminResults);
router.get('/stats', [verifyAdmin], attemptController.getAdminStats);
router.get('/stats/:userId', [verifyAdmin], attemptController.getAdminStatsByUser);

module.exports = router;

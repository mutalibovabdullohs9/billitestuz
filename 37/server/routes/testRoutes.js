const express = require('express');
const router = express.Router();
const testController = require('../controllers/testController');
const { verifyAdmin, verifyToken } = require('../middleware/auth');

// Admin Routes
router.post('/', [verifyAdmin], testController.createTest);
router.get('/', [verifyAdmin], testController.getAllTests);
router.get('/:id', [verifyAdmin], testController.getTestById);
router.put('/:id', [verifyAdmin], testController.updateTest);
router.delete('/:id', [verifyAdmin], testController.deleteTest);

router.post('/question', [verifyAdmin], testController.addQuestion);
router.delete('/question/:id', [verifyAdmin], testController.deleteQuestion);

router.post('/assign', [verifyAdmin], testController.assignTest);

// Student Routes
router.get('/student/available', [verifyToken], testController.getStudentTests);

module.exports = router;

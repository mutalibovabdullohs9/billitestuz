const express = require('express');
const router = express.Router();
const { verifyAdmin } = require('../middleware/auth');
const adminController = require('../controllers/adminController');
const { createUser, getUsersByRole, deleteUser, listTeachers, createTeacher, updateTeacher, deleteTeacher, getTeacherById } = adminController;
const upload = require('../middleware/upload');
const fs = require('fs');
const path = require('path');

router.post('/users', verifyAdmin, createUser);
router.put('/users/:id/role', verifyAdmin, adminController.updateUserRole);
router.get('/users/:role', verifyAdmin, getUsersByRole);
router.delete('/users/:id', verifyAdmin, deleteUser);

router.get('/teachers', verifyAdmin, listTeachers);
router.post('/teachers', verifyAdmin, createTeacher);
router.get('/teachers/:id', verifyAdmin, getTeacherById);
router.put('/teachers/:id', verifyAdmin, updateTeacher);
router.delete('/teachers/:id', verifyAdmin, deleteTeacher);

router.post('/classes', verifyAdmin, adminController.createClass);
router.get('/classes', verifyAdmin, adminController.listClasses);
router.delete('/classes/:id', verifyAdmin, adminController.deleteClass);

router.post('/parents', verifyAdmin, adminController.createParent);
router.get('/parents', verifyAdmin, adminController.listParents);
router.post('/parents/link', verifyAdmin, adminController.linkParentToStudent);
router.put('/parents/:id', verifyAdmin, adminController.updateParent);
router.delete('/parents/:id', verifyAdmin, adminController.deleteParent);
router.get('/leaderboard', verifyAdmin, adminController.leaderboardByClass);
router.get('/class-ratings', verifyAdmin, adminController.classRatings);

router.get('/students/:id/assignments', verifyAdmin, adminController.listStudentAssignments);
router.delete('/assignments/:id', verifyAdmin, adminController.deleteAssignment);
router.post('/logo', verifyAdmin, upload.single('logo'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'PNG talab qilinadi' });
  return res.status(201).json({ url: '/uploads/logo.png' });
});

router.get('/logo', (_req, res) => {
  const filePath = path.join(__dirname, '..', 'uploads', 'logo.png');
  if (fs.existsSync(filePath)) return res.json({ url: '/uploads/logo.png' });
  return res.json({ url: null });
});

module.exports = router;

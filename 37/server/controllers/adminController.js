const { User, Class, Parent, StudentParent } = require('../models');
const bcrypt = require('bcryptjs');

const genCreds = (firstName, lastName) => {
  const base = `${(firstName || 'student').toLowerCase()}.${(lastName || 'user').toLowerCase()}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  const username = `${base}${rand}`;
  const passwordPlain = Math.random().toString(36).slice(-8);
  return { username, passwordPlain };
};

exports.createUser = async (req, res) => {
  try {
    const { firstName, lastName, username, password, role, className } = req.body;
    
    // Check if username exists
    const exists = await User.findOne({ where: { username } });
    if (exists) {
      return res.status(400).json({ message: 'Bu login band, boshqasini tanlang' });
    }

    const hashedPassword = bcrypt.hashSync(password, 8);
    
    // Handle class creation if needed (mostly for students)
    let classId = null;
    if (className && role === 'student') {
      let cls = await Class.findOne({ where: { name: className } });
      if (!cls) cls = await Class.create({ name: className });
      classId = cls.id;
    }

    const user = await User.create({
      firstName,
      lastName,
      username,
      password: hashedPassword,
      role,
      className: className || null,
      classId,
      performanceCategory: 'average'
    });

    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUsersByRole = async (req, res) => {
  try {
    const { role } = req.params;
    const users = await User.findAll({
      where: { role },
      attributes: { exclude: ['password'] },
      include: [{ model: Class, attributes: ['name'] }]
    });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    await User.update({ role }, { where: { id } });
    res.status(200).json({ message: 'Rol yangilandi' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        await User.destroy({ where: { id } });
        res.status(200).json({ message: 'Foydalanuvchi o‘chirildi' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


exports.createTeacher = async (req, res) => {
  try {
    const { firstName, lastName, className } = req.body;
    let username, passwordPlain;
    for (let i = 0; i < 5; i++) {
      const creds = genCreds(firstName, lastName);
      const exists = await User.findOne({ where: { username: creds.username } });
      if (!exists) {
        username = creds.username;
        passwordPlain = creds.passwordPlain;
        break;
      }
    }
    if (!username) return res.status(500).json({ message: 'Username generation failed' });
    const hashed = bcrypt.hashSync(passwordPlain, 8);

    let classId = null;
    if (className) {
      let cls = await Class.findOne({ where: { name: className } });
      if (!cls) cls = await Class.create({ name: className });
      classId = cls.id;
    }

    const created = await User.create({
      username,
      password: hashed,
      role: 'teacher',
      firstName,
      lastName,
      className: className || null,
      classId
    });

    res.status(201).json({ id: created.id, username, passwordPlain, firstName, lastName, className });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
exports.listTeachers = async (_req, res) => {
  try {
    const teachers = await User.findAll({
      where: { role: 'teacher' },
      attributes: { exclude: ['password'] },
      include: [{ model: Class, attributes: ['name'] }]
    });
    res.status(200).json(teachers);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
exports.getTeacherById = async (req, res) => {
  try {
    const { id } = req.params;
    const teacher = await User.findOne({
      where: { id, role: 'teacher' },
      attributes: { exclude: ['password'] },
      include: [{ model: Class, attributes: ['name'] }]
    });
    if (!teacher) return res.status(404).json({ message: 'Topilmadi' });
    res.status(200).json(teacher);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
exports.updateTeacher = async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, className } = req.body;
    const teacher = await User.findOne({ where: { id, role: 'teacher' } });
    if (!teacher) return res.status(404).json({ message: 'Topilmadi' });
    let classId = null;
    if (className) {
      let cls = await Class.findOne({ where: { name: className } });
      if (!cls) cls = await Class.create({ name: className });
      classId = cls.id;
    }
    await User.update(
      { firstName, lastName, className: className || null, classId },
      { where: { id } }
    );
    const updated = await User.findOne({
      where: { id },
      attributes: { exclude: ['password'] },
      include: [{ model: Class, attributes: ['name'] }]
    });
    res.status(200).json(updated);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
exports.deleteTeacher = async (req, res) => {
  try {
    const { id } = req.params;
    const { TestAssignment, Attempt } = require('../models');
    await Attempt.destroy({ where: { userId: id } });
    await TestAssignment.destroy({ where: { userId: id } });
    const deleted = await User.destroy({ where: { id, role: 'teacher' } });
    if (!deleted) return res.status(404).json({ message: 'Topilmadi' });
    res.status(200).json({ message: 'O‘qituvchi o‘chirildi' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
exports.listStudents = async (req, res) => {
  try {
    const where = { role: 'student' };
    if (req.query.className) where.className = req.query.className;
    const students = await User.findAll({
      where,
      attributes: { exclude: ['password'] },
      include: [{ model: Class, attributes: ['name'] }]
    });
    res.status(200).json(students);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.getStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await User.findOne({
      where: { id, role: 'student' },
      attributes: { exclude: ['password'] },
      include: [{ model: Class, attributes: ['name'] }]
    });
    if (!student) return res.status(404).json({ message: 'Topilmadi' });
    res.status(200).json(student);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, className } = req.body;
    const student = await User.findOne({ where: { id, role: 'student' } });
    if (!student) return res.status(404).json({ message: 'Topilmadi' });
    let classId = null;
    if (className) {
      let cls = await Class.findOne({ where: { name: className } });
      if (!cls) cls = await Class.create({ name: className });
      classId = cls.id;
    }
    await User.update(
      { firstName, lastName, className: className || null, classId },
      { where: { id } }
    );
    const updated = await User.findOne({
      where: { id },
      attributes: { exclude: ['password'] },
      include: [{ model: Class, attributes: ['name'] }]
    });
    res.status(200).json(updated);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.regenerateStudentCredentials = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await User.findOne({ where: { id, role: 'student' } });
    if (!student) return res.status(404).json({ message: 'Topilmadi' });
    const baseFn = student.firstName || 'student';
    const baseLn = student.lastName || 'user';
    const genCreds = (fn, ln) => {
      const base = `${fn.toLowerCase()}.${ln.toLowerCase()}`;
      const rand = Math.floor(1000 + Math.random() * 9000);
      const username = `${base}${rand}`;
      const passwordPlain = Math.random().toString(36).slice(-8);
      return { username, passwordPlain };
    };
    let username, passwordPlain;
    for (let i = 0; i < 5; i++) {
      const creds = genCreds(baseFn, baseLn);
      const exists = await User.findOne({ where: { username: creds.username } });
      if (!exists) {
        username = creds.username;
        passwordPlain = creds.passwordPlain;
        break;
      }
    }
    if (!username) return res.status(500).json({ message: 'Username generation failed' });
    const hashed = bcrypt.hashSync(passwordPlain, 8);
    await User.update({ username, password: hashed }, { where: { id } });
    res.status(200).json({ username, passwordPlain });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
exports.deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { TestAssignment, Attempt } = require('../models');
    await Attempt.destroy({ where: { userId: id } });
    await TestAssignment.destroy({ where: { userId: id } });
    const deleted = await User.destroy({ where: { id, role: 'student' } });
    if (!deleted) return res.status(404).json({ message: 'Topilmadi' });
    res.status(200).json({ message: 'O‘quvchi o‘chirildi' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.deleteClass = async (req, res) => {
  try {
    const { id } = req.params;
    const cls = await Class.findByPk(id);
    if (!cls) return res.status(404).json({ message: 'Topilmadi' });
    const className = cls.name;
    const { TestAssignment } = require('../models');
    await TestAssignment.destroy({ where: { className } });
    await User.update({ classId: null, className: null }, { where: { classId: id } });
    await Class.destroy({ where: { id } });
    res.status(200).json({ message: 'Sinf o‘chirildi' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.listStudentAssignments = async (req, res) => {
  try {
    const { id } = req.params;
    const { TestAssignment, Test } = require('../models');
    const assignments = await TestAssignment.findAll({
      where: { userId: id },
      include: [{ model: Test }]
    });
    res.status(200).json(assignments);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { TestAssignment } = require('../models');
    const deleted = await TestAssignment.destroy({ where: { id } });
    if (!deleted) return res.status(404).json({ message: 'Topilmadi' });
    res.status(200).json({ message: 'Biriktirish o‘chirildi' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
exports.createClass = async (req, res) => {
  try {
    const { name } = req.body;
    const cls = await Class.create({ name });
    res.status(201).json(cls);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.listClasses = async (_req, res) => {
  try {
    const classes = await Class.findAll();
    res.status(200).json(classes);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.createParent = async (req, res) => {
  try {
    const { name, phone, email, studentId } = req.body;
    const parent = await Parent.create({ name, phone, email });
    if (studentId) {
      await StudentParent.create({ studentId, parentId: parent.id });
    }
    res.status(201).json(parent);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.listParents = async (_req, res) => {
  try {
    const parents = await Parent.findAll({
      include: [{
        model: require('../models').User,
        attributes: ['id','username','firstName','lastName','className','role']
      }]
    });
    res.status(200).json(parents);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.linkParentToStudent = async (req, res) => {
  try {
    const { parentId, studentId } = req.body;
    await StudentParent.create({ parentId, studentId });
    res.status(201).json({ message: 'Linked' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.updateParent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, email } = req.body;
    const [updated] = await Parent.update({ name, phone, email }, { where: { id } });
    if (!updated) return res.status(404).json({ message: 'Topilmadi' });
    const parent = await Parent.findByPk(id, {
      include: [{ model: require('../models').User, attributes: ['id','username','firstName','lastName','className','role'] }]
    });
    res.status(200).json(parent);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.deleteParent = async (req, res) => {
  try {
    const { id } = req.params;
    const { StudentParent, TestAssignment } = require('../models');
    const links = await StudentParent.findAll({ where: { parentId: id } });
    const studentIds = links.map(l => l.studentId).filter(Boolean);
    if (studentIds.length) {
      const { Op } = require('sequelize');
      await TestAssignment.destroy({ where: { userId: { [Op.in]: studentIds } } });
    }
    await StudentParent.destroy({ where: { parentId: id } });
    const deleted = await Parent.destroy({ where: { id } });
    if (!deleted) return res.status(404).json({ message: 'Topilmadi' });
    res.status(200).json({ message: 'Ota-ona o‘chirildi' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.leaderboardByClass = async (req, res) => {
  try {
    const { className } = req.query;
    const whereUser = className ? { role: 'student', className } : { role: 'student' };
    const students = await User.findAll({ where: whereUser });
    const { Attempt } = require('../models');
    const rows = [];
    for (const s of students) {
      const attempts = await Attempt.findAll({ where: { userId: s.id } });
      const totalScore = attempts.reduce((acc, a) => acc + (a.score || 0), 0);
      const attemptsCount = attempts.length;
      const averageScore = attemptsCount ? Math.round((totalScore / attemptsCount) * 100) / 100 : 0;
      rows.push({
        studentId: s.id,
        username: s.username,
        firstName: s.firstName,
        lastName: s.lastName,
        className: s.className,
        totalScore,
        attemptsCount,
        averageScore
      });
    }
    rows.sort((a, b) => b.totalScore - a.totalScore);
    res.status(200).json(rows);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.classRatings = async (_req, res) => {
  try {
    const { Attempt, User } = require('../models');
    const attempts = await Attempt.findAll({
      include: [{ model: User, attributes: ['className'] }]
    });
    const map = {};
    for (const a of attempts) {
      const cls = a.User?.className || '—';
      if (!map[cls]) map[cls] = { className: cls, totalScore: 0, attemptsCount: 0 };
      map[cls].totalScore += (a.score || 0);
      map[cls].attemptsCount += 1;
    }
    const rows = Object.values(map).map(r => ({
      ...r,
      averageScore: r.attemptsCount ? Math.round((r.totalScore / r.attemptsCount) * 100) / 100 : 0
    }));
    rows.sort((a, b) => b.averageScore - a.averageScore || b.totalScore - a.totalScore);
    res.status(200).json(rows);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

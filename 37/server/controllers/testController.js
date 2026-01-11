const { Test, Question, TestAssignment, User, Attempt } = require('../models');

exports.createTest = async (req, res) => {
    try {
        const { subject, totalQuestions, timeLimit, attemptLimit } = req.body;
        const test = await Test.create({
            subject,
            totalQuestions,
            timeLimit,
            attemptLimit
        });
        res.status(201).json(test);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAllTests = async (req, res) => {
    try {
        const tests = await Test.findAll();
        res.status(200).json(tests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getTestById = async (req, res) => {
    try {
        const test = await Test.findByPk(req.params.id, {
            include: [{ model: Question }]
        });
        if (!test) return res.status(404).json({ message: 'Test not found' });
        res.status(200).json(test);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateTest = async (req, res) => {
    try {
        const { id } = req.params;
        const [updated] = await Test.update(req.body, { where: { id } });
        if (updated) {
            const updatedTest = await Test.findByPk(id);
            res.status(200).json(updatedTest);
        } else {
            res.status(404).json({ message: 'Test not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteTest = async (req, res) => {
    try {
        const { id } = req.params;
        await Attempt.destroy({ where: { testId: id } });
        await Test.destroy({ where: { id } });
        res.status(200).json({ message: 'Test deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.addQuestion = async (req, res) => {
    try {
        const { testId, text, options, correctAnswer, difficulty, points } = req.body;
        const question = await Question.create({
            testId,
            text,
            options,
            correctAnswer,
            difficulty,
            points: points || 1
        });
        res.status(201).json(question);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        await Question.destroy({ where: { id } });
        res.status(200).json({ message: 'Question deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.assignTest = async (req, res) => {
  try {
    const { testId, userId, className } = req.body;
    
    // Simple assignment to a user (student OR parent OR teacher)
    if (userId) {
      const assignment = await TestAssignment.create({
        testId,
        userId,
        className: null
      });
      return res.status(201).json(assignment);
    }
    
    // Assignment to a class
    if (className) {
      const assignment = await TestAssignment.create({
        testId,
        userId: null,
        className
      });
      return res.status(201).json(assignment);
    }

    res.status(400).json({ message: 'userId or className required' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getStudentTests = async (req, res) => {
    try {
        const userId = req.userId;
        const user = await User.findByPk(userId);
        
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Find tests assigned to this user OR this user's class
        const assignments = await TestAssignment.findAll({
            where: {
                [require('sequelize').Op.or]: [
                    { userId: userId },
                    { className: user.className }
                ]
            },
            include: [{ model: Test }]
        });

        // Deduplicate tests (if assigned both personally and via class)
        const tests = assignments.map(a => a.Test).filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);

        // For each test, check if attempt limit reached?
        // Let's attach attempt count
        const result = await Promise.all(tests.map(async (test) => {
            const attempts = await Attempt.count({
                where: { testId: test.id, userId: userId }
            });
            return {
                ...test.toJSON(),
                attemptsTaken: attempts,
                isAvailable: attempts < test.attemptLimit
            };
        }));

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

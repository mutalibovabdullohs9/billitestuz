const { Attempt, AttemptAnswer, Test, Question, User, sequelize } = require('../models');
const { Op } = require('sequelize');

const DIFFICULTY_DISTRIBUTION = {
    excellent: { hard: 0.5, medium: 0.3, easy: 0.2 },
    average: { hard: 0.2, medium: 0.5, easy: 0.3 },
    weak: { hard: 0.1, medium: 0.3, easy: 0.6 }
};

exports.startAttempt = async (req, res) => {
    try {
        const { testId } = req.body;
        const userId = req.userId;

        const test = await Test.findByPk(testId);
        if (!test) return res.status(404).json({ message: 'Test not found' });

        const user = await User.findByPk(userId);
        
        // Check attempt limit
        const attemptCount = await Attempt.count({ where: { userId, testId } });
        if (attemptCount >= test.attemptLimit) {
            return res.status(403).json({ message: 'Attempt limit reached' });
        }

        // Select Questions based on Difficulty
        const totalQ = test.totalQuestions;
        const distribution = DIFFICULTY_DISTRIBUTION[user.performanceCategory] || DIFFICULTY_DISTRIBUTION.average;
        
        const countHard = Math.round(totalQ * distribution.hard);
        const countMedium = Math.round(totalQ * distribution.medium);
        const countEasy = totalQ - countHard - countMedium;

        const getRandomQuestions = async (difficulty, limit) => {
            return await Question.findAll({
                where: { testId, difficulty },
                order: sequelize.random(),
                limit
            });
        };

        const hardQs = await getRandomQuestions('hard', countHard);
        const mediumQs = await getRandomQuestions('medium', countMedium);
        const easyQs = await getRandomQuestions('easy', countEasy);

        let selectedQuestions = [...hardQs, ...mediumQs, ...easyQs];

        // If not enough questions matching criteria, fill with random others from same test
        if (selectedQuestions.length < totalQ) {
            const existingIds = selectedQuestions.map(q => q.id);
            const remainingCount = totalQ - selectedQuestions.length;
            const extraQs = await Question.findAll({
                where: { 
                    testId, 
                    id: { [Op.notIn]: existingIds } 
                },
                order: sequelize.random(),
                limit: remainingCount
            });
            selectedQuestions = [...selectedQuestions, ...extraQs];
        }

        // Shuffle final list
        selectedQuestions = selectedQuestions.sort(() => Math.random() - 0.5);

        if (selectedQuestions.length === 0) {
            return res.status(400).json({ message: 'Bu testda savollar mavjud emas' });
        }

        // Create Attempt
        const attempt = await Attempt.create({
            userId,
            testId,
            status: 'in_progress'
        });

        // Return questions without correct answer
        const questionsForUser = selectedQuestions.map(q => ({
            id: q.id,
            text: q.text,
            options: q.options,
            difficulty: q.difficulty
        }));

        res.status(201).json({
            attemptId: attempt.id,
            questions: questionsForUser,
            timeLimit: test.timeLimit,
            startTime: attempt.startedAt
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.submitAttempt = async (req, res) => {
    try {
        const { attemptId, answers } = req.body; // answers: [{ questionId, selectedAnswer }]
        const userId = req.userId;

        const attempt = await Attempt.findOne({ where: { id: attemptId, userId } });
        if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
        
        if (attempt.status === 'completed') {
             return res.status(400).json({ message: 'Attempt already completed' });
        }

        // Calculate Score
        let correctCount = 0;
        let totalScore = 0;
        const attemptAnswersToSave = [];

        // Fetch all questions for this test to check answers
        // Optimization: Fetch only questions involved in answers
        // But we need to ensure security.
        
        for (const ans of answers) {
            const question = await Question.findByPk(ans.questionId);
            if (question) {
                const isCorrect = question.correctAnswer === ans.selectedAnswer;
                if (isCorrect) {
                    correctCount++;
                    totalScore += (question.points || 1);
                }
                
                attemptAnswersToSave.push({
                    attemptId,
                    questionId: ans.questionId,
                    selectedAnswer: ans.selectedAnswer,
                    isCorrect
                });
            }
        }

        await AttemptAnswer.bulkCreate(attemptAnswersToSave);

        attempt.score = totalScore; // Scoring based on question points
        attempt.status = 'completed';
        attempt.completedAt = new Date();
        await attempt.save();

        // Update User Performance Category (Simple Logic)
        // If score > 80% -> Excellent, < 50% -> Weak, else Average
        // We need total questions count for percentage.
        // But for now let's just return result.

        const wrongCount = answers.length - correctCount;
        res.status(200).json({
            message: 'Test submitted successfully',
            score: attempt.score,
            totalQuestions: answers.length,
            correctCount,
            wrongCount
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAttemptHistory = async (req, res) => {
    try {
        const userId = req.userId;
        const attempts = await Attempt.findAll({
            where: { userId, status: 'completed' },
            include: [{ model: Test, attributes: ['subject'] }],
            order: [['completedAt', 'DESC']]
        });
        res.status(200).json(attempts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAdminResults = async (req, res) => {
  try {
    // Results per student
        const results = await Attempt.findAll({
            where: { status: 'completed' },
            include: [
                { model: User, attributes: ['username', 'className', 'firstName', 'lastName'] },
                { model: Test, attributes: ['subject'] }
            ],
            order: [['score', 'DESC']]
        });
    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAdminStats = async (_req, res) => {
  try {
    const answers = await AttemptAnswer.findAll({
      include: [{ model: Question, attributes: ['difficulty'] }],
      attributes: ['isCorrect'],
      raw: true
    });
    let totalCorrect = 0;
    let totalWrong = 0;
    const difficulty = {
      easy: { total: 0, correct: 0 },
      medium: { total: 0, correct: 0 },
      hard: { total: 0, correct: 0 }
    };
    for (const row of answers) {
      const isCorrect = !!row.isCorrect;
      const diff = row['Question.difficulty'] || 'medium';
      if (isCorrect) totalCorrect++; else totalWrong++;
      if (!difficulty[diff]) difficulty[diff] = { total: 0, correct: 0 };
      difficulty[diff].total++;
      if (isCorrect) difficulty[diff].correct++;
    }
    res.status(200).json({
      totalAnswers: totalCorrect + totalWrong,
      totalCorrect,
      totalWrong,
      difficulty
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAdminStatsByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const answers = await AttemptAnswer.findAll({
      include: [
        { model: Attempt, attributes: [], where: { userId } },
        { model: Question, attributes: ['difficulty'] }
      ],
      attributes: ['isCorrect'],
      raw: true
    });
    let totalCorrect = 0;
    let totalWrong = 0;
    const difficulty = { easy: { total: 0, correct: 0 }, medium: { total: 0, correct: 0 }, hard: { total: 0, correct: 0 } };
    for (const row of answers) {
      const isCorrect = !!row.isCorrect;
      const diff = row['Question.difficulty'] || 'medium';
      if (isCorrect) totalCorrect++; else totalWrong++;
      difficulty[diff].total++;
      if (isCorrect) difficulty[diff].correct++;
    }
    res.status(200).json({
      totalAnswers: totalCorrect + totalWrong,
      totalCorrect,
      totalWrong,
      difficulty
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const sequelize = require('../config/database');
const { DataTypes } = require('sequelize');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  username: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('admin', 'student', 'teacher', 'parent'),
    defaultValue: 'student'
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: true
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: true
  },
  className: {
    type: DataTypes.STRING,
    allowNull: true // For students
  },
  performanceCategory: {
    type: DataTypes.ENUM('excellent', 'average', 'weak'),
    defaultValue: 'average'
  }
});

const Test = sequelize.define('Test', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  subject: {
    type: DataTypes.STRING,
    allowNull: false
  },
  totalQuestions: {
    type: DataTypes.INTEGER,
    defaultValue: 10
  },
  timeLimit: {
    type: DataTypes.INTEGER, // in minutes
    defaultValue: 30
  },
  attemptLimit: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  }
});

const Question = sequelize.define('Question', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  text: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  options: {
    type: DataTypes.JSON, // Array of strings or objects
    allowNull: false
  },
  correctAnswer: {
    type: DataTypes.STRING, // Or index
    allowNull: false
  },
  difficulty: {
    type: DataTypes.ENUM('easy', 'medium', 'hard'),
    defaultValue: 'medium'
  },
  points: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  }
});

const Attempt = sequelize.define('Attempt', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  score: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('in_progress', 'completed'),
    defaultValue: 'in_progress'
  },
  startedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  completedAt: {
    type: DataTypes.DATE
  }
});

const AttemptAnswer = sequelize.define('AttemptAnswer', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  selectedAnswer: {
    type: DataTypes.STRING
  },
  isCorrect: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
});

const TestAssignment = sequelize.define('TestAssignment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  className: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

const Class = sequelize.define('Class', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  }
});

const Parent = sequelize.define('Parent', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

const StudentParent = sequelize.define('StudentParent', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  }
});

// Relationships
User.hasMany(Attempt, { foreignKey: 'userId', onDelete: 'CASCADE' });
Attempt.belongsTo(User, { foreignKey: 'userId', onDelete: 'CASCADE' });

Test.hasMany(Question, { foreignKey: 'testId', onDelete: 'CASCADE' });
Question.belongsTo(Test, { foreignKey: 'testId' });

Test.hasMany(Attempt, { foreignKey: 'testId', onDelete: 'CASCADE' });
Attempt.belongsTo(Test, { foreignKey: 'testId', onDelete: 'CASCADE' });

Attempt.hasMany(AttemptAnswer, { foreignKey: 'attemptId', onDelete: 'CASCADE' });
AttemptAnswer.belongsTo(Attempt, { foreignKey: 'attemptId' });

Question.hasMany(AttemptAnswer, { foreignKey: 'questionId', onDelete: 'CASCADE' });
AttemptAnswer.belongsTo(Question, { foreignKey: 'questionId' });

Test.hasMany(TestAssignment, { foreignKey: 'testId', onDelete: 'CASCADE' });
TestAssignment.belongsTo(Test, { foreignKey: 'testId' });

User.hasMany(TestAssignment, { foreignKey: 'userId', onDelete: 'CASCADE' });
TestAssignment.belongsTo(User, { foreignKey: 'userId' });

// Class relations
Class.hasMany(User, { foreignKey: 'classId', onDelete: 'SET NULL' });
User.belongsTo(Class, { foreignKey: 'classId', onDelete: 'SET NULL' });

// Parent relations
User.belongsToMany(Parent, { through: StudentParent, foreignKey: 'studentId' });
Parent.belongsToMany(User, { through: StudentParent, foreignKey: 'parentId' });

module.exports = {
  sequelize,
  User,
  Test,
  Question,
  Attempt,
  AttemptAnswer,
  TestAssignment,
  Class,
  Parent,
  StudentParent
};

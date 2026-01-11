const { sequelize } = require('./models');

async function addColumn() {
  try {
    await sequelize.query('ALTER TABLE Questions ADD COLUMN points INTEGER DEFAULT 1;');
    console.log('Column added successfully');
  } catch (error) {
    console.error('Error adding column (might already exist):', error.message);
  }
}

addColumn();

const { Sequelize } = require('sequelize');
const dbConfig = require('../config/database');
const { initRoleModel, Role } = require('./role.model');
const { initUserModel, User } = require('./user.model');

const sequelize = new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, {
  host: dbConfig.host,
  port: dbConfig.port,
  dialect: dbConfig.dialect,
  logging: dbConfig.logging
});

initRoleModel(sequelize);
initUserModel(sequelize);

Role.hasMany(User, { foreignKey: 'roleId' });
User.belongsTo(Role, { foreignKey: 'roleId' });

module.exports = {
  sequelize,
  Role,
  User
};

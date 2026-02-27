const { DataTypes, Model } = require('sequelize');

class Role extends Model {}

function initRoleModel(sequelize) {
  Role.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
      }
    },
    {
      sequelize,
      modelName: 'Role',
      tableName: 'roles',
      underscored: true,
      timestamps: true
    }
  );

  return Role;
}

module.exports = { Role, initRoleModel };

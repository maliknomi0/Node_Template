'use strict';

/** @type {import('sequelize-cli').Seeder} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert('roles', [
      { name: 'user', created_at: now, updated_at: now },
      { name: 'pharmacy', created_at: now, updated_at: now },
      { name: 'superadmin', created_at: now, updated_at: now },
      { name: 'admin', created_at: now, updated_at: now },
      { name: 'manger', created_at: now, updated_at: now }
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('roles', {
      name: ['user', 'pharmacy', 'superadmin', 'admin', 'manger']
    });
  }
};

'use strict';

const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Seeder} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const [roles] = await queryInterface.sequelize.query(
      `SELECT id FROM roles WHERE name = 'superadmin' LIMIT 1;`
    );

    if (!roles.length) {
      throw new Error('superadmin role is missing. Run roles seeder first.');
    }

    const roleId = roles[0].id;
    const now = new Date();
    const email = process.env.SEED_SUPERADMIN_EMAIL || 'superadmin@example.com';
    const password = process.env.SEED_SUPERADMIN_PASSWORD || 'SuperAdmin@123';
    const fullName = process.env.SEED_SUPERADMIN_NAME || 'Default SuperAdmin';

    const passwordHash = await bcrypt.hash(password, 10);

    const [existingUser] = await queryInterface.sequelize.query(
      `SELECT id FROM users WHERE email = :email LIMIT 1;`,
      {
        replacements: { email },
        type: Sequelize.QueryTypes.SELECT
      }
    );

    if (existingUser) {
      return;
    }

    await queryInterface.bulkInsert('users', [
      {
        full_name: fullName,
        email,
        password_hash: passwordHash,
        role_id: roleId,
        is_active: true,
        created_at: now,
        updated_at: now
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    const email = process.env.SEED_SUPERADMIN_EMAIL || 'superadmin@example.com';

    await queryInterface.bulkDelete('users', {
      email
    });
  }
};

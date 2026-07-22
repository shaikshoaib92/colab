import { AppDataSource } from './config/data-source';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';

async function seed() {
  const ds = AppDataSource;
  await ds.initialize();
  console.log('Database connected.');

  const queryRunner = ds.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const email = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
    const password = process.env.SEED_ADMIN_PASSWORD || 'admin123';
    const orgName = process.env.SEED_ORG_NAME || 'Default Organization';
    const firstName = process.env.SEED_ADMIN_FIRST_NAME || 'Admin';
    const lastName = process.env.SEED_ADMIN_LAST_NAME || 'User';

    const existingAuth = await queryRunner.query(
      'SELECT id FROM auth WHERE email = $1',
      [email],
    );
    if (existingAuth.length > 0) {
      console.log(`Admin user "${email}" already exists. Skipping seed.`);
      await queryRunner.rollbackTransaction();
      return;
    }

    await queryRunner.query(
      `SET session_replication_role = 'replica'`,
    );

    const orgId = randomUUID();
    const userId = randomUUID();

    await queryRunner.query(
      `INSERT INTO organization (id, name, "createdBy") VALUES ($1, $2, $3)`,
      [orgId, orgName, userId],
    );

    const roleId = randomUUID();
    await queryRunner.query(
      `INSERT INTO role (id, "organizationId", name, description) VALUES ($1, $2, 'admin', 'Organization administrator')`,
      [roleId, orgId],
    );

    await queryRunner.query(
      `INSERT INTO "user" (id, "firstName", "lastName", "organizationId", "roleId") VALUES ($1, $2, $3, $4, $5)`,
      [userId, firstName, lastName, orgId, roleId],
    );

    const passwordHash = await bcrypt.hash(password, 10);
    await queryRunner.query(
      `INSERT INTO auth (id, "userId", email, "passwordHash") VALUES ($1, $2, $3, $4)`,
      [randomUUID(), userId, email, passwordHash],
    );

    await queryRunner.query(
      `SET session_replication_role = 'origin'`,
    );

    await queryRunner.commitTransaction();

    console.log('--- Seed complete ---');
    console.log(`Organization: ${orgName} (${orgId})`);
    console.log(`Admin user:   ${email}`);
    console.log(`Password:     ${password}`);
    console.log('---------------------');
  } catch (err) {
    await queryRunner.rollbackTransaction();
    await queryRunner.query(`SET session_replication_role = 'origin'`);
    console.error('Seed failed:', err);
    process.exit(1);
  } finally {
    await queryRunner.release();
    await ds.destroy();
  }
}

seed();

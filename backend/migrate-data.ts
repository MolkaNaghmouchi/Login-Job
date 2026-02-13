import pkg from 'pg';
import Database from 'better-sqlite3';

const { Client } = pkg;

async function migrateData() {
    console.log('🔄 Starting data migration from SQLite to PostgreSQL...\n');

    // Connect to SQLite using better-sqlite3
    console.log('📂 Reading data from SQLite...');
    const sqlite = new Database('./prisma/dev.db', { readonly: true });

    try {
        // Get users from SQLite
        const users = sqlite.prepare('SELECT * FROM User').all();
        console.log(`✅ Found ${users.length} users in SQLite\n`);

        if (users.length === 0) {
            console.log('⚠️  No users to migrate');
            sqlite.close();
            return;
        }

        // Show users from SQLite
        console.log('📋 Users in SQLite:');
        users.forEach((u: any) => {
            console.log(`  - ${u.name} (${u.email}) - ${u.role}`);
        });

        // Connect to PostgreSQL
        console.log('\n🔗 Connecting to PostgreSQL...');
        const postgres = new Client({
            host: 'localhost',
            port: 5433,
            user: 'postgres',
            password: 'root',
            database: 'talentai_db'
        });

        await postgres.connect();
        console.log('✅ Connected to PostgreSQL\n');

        // Check if data already exists
        const existingCount = await postgres.query('SELECT COUNT(*) FROM "User"');
        const count = parseInt(existingCount.rows[0].count);

        if (count > 0) {
            console.log(`⚠️  PostgreSQL already has ${count} users. Clearing table first...`);
            await postgres.query('DELETE FROM "User"');
            console.log('✅ Table cleared\n');
        }

        // Migrate each user
        console.log('📊 Migrating users...');
        for (const user of users as any[]) {
            await postgres.query(
                `INSERT INTO "User" (id, name, email, password, role, "createdAt", "updatedAt")
                 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [user.id, user.name, user.email, user.password, user.role, new Date(user.createdAt), new Date(user.updatedAt)]
            );
            console.log(`  ✅ Migrated: ${user.name} (${user.email})`);
        }

        // Verify migration
        const finalCount = await postgres.query('SELECT COUNT(*) FROM "User"');
        const migratedCount = parseInt(finalCount.rows[0].count);

        console.log(`\n✅ Migration complete! ${migratedCount} users migrated successfully.`);

        // Show migrated users
        const migratedUsers = await postgres.query('SELECT name, email, role FROM "User"');
        console.log('\n📋 Users in PostgreSQL:');
        migratedUsers.rows.forEach(u => {
            console.log(`  - ${u.name} (${u.email}) - ${u.role}`);
        });

        await postgres.end();
        sqlite.close();

        console.log('\n🎉 All done! Your PostgreSQL database is now ready to use.');

    } catch (error: any) {
        console.error('❌ Migration error:', error.message);
        sqlite.close();
    }
}

migrateData();

import pkg from 'pg';
const { Client } = pkg;

async function verifyMigration() {
    console.log('🔍 Verifying PostgreSQL migration...\n');

    const client = new Client({
        host: 'localhost',
        port: 5433,
        user: 'postgres',
        password: 'root',
        database: 'talentai_db'
    });

    try {
        await client.connect();
        console.log('✅ Connected to PostgreSQL\n');

        // Count users
        const countResult = await client.query('SELECT COUNT(*) FROM "User"');
        const userCount = parseInt(countResult.rows[0].count);
        console.log(`📊 Total users: ${userCount}\n`);

        // Get all users
        const usersResult = await client.query('SELECT id, name, email, role, "createdAt" FROM "User" ORDER BY name');

        console.log('👥 Users in database:');
        console.log('─'.repeat(80));
        usersResult.rows.forEach((user, index) => {
            console.log(`${index + 1}. ${user.name}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Role: ${user.role}`);
            console.log(`   ID: ${user.id}`);
            console.log('─'.repeat(80));
        });

        // Verify table structure
        const columnsResult = await client.query(`
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'User'
            ORDER BY ordinal_position
        `);

        console.log('\n📋 Table structure:');
        columnsResult.rows.forEach(col => {
            const nullable = col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
            console.log(`  - ${col.column_name}: ${col.data_type} (${nullable})`);
        });

        await client.end();

        console.log('\n✅ Verification complete! Database is ready to use.');
        console.log('\n💡 Next steps:');
        console.log('  1. Run: npx prisma generate');
        console.log('  2. Restart your backend server');
        console.log('  3. Test login with one of the migrated users');

    } catch (error: any) {
        console.error('❌ Verification error:', error.message);
        try {
            await client.end();
        } catch { }
    }
}

verifyMigration();

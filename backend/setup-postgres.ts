import pkg from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

const { Client } = pkg;

async function createTablesAndMigrate() {
    console.log('🔗 Connecting to PostgreSQL...');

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

        // Create User table
        console.log('📋 Creating User table...');
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS "User" (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'CANDIDATE',
                "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        `;

        await client.query(createTableQuery);
        console.log('✅ Table "User" created\n');

        // Check existing data
        const checkData = await client.query('SELECT COUNT(*) FROM "User"');
        const count = parseInt(checkData.rows[0].count);

        if (count > 0) {
            console.log(`ℹ️  Table already contains ${count} users`);
        } else {
            console.log('📊 Table is empty, ready for data migration');
        }

        // Verify table structure
        const tableInfo = await client.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'User'
            ORDER BY ordinal_position
        `);

        console.log('\n📋 Table structure:');
        tableInfo.rows.forEach(col => {
            console.log(`  - ${col.column_name}: ${col.data_type}`);
        });

        await client.end();
        console.log('\n✅ Database setup complete!');
        return true;
    } catch (error: any) {
        console.error('❌ Error:', error.message);
        try {
            await client.end();
        } catch { }
        return false;
    }
}

createTablesAndMigrate();

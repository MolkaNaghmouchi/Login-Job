import pkg from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

const { Client } = pkg;

async function createTables() {
    console.log('DATABASE_URL:', process.env.DATABASE_URL);

    const client = new Client({
        connectionString: process.env.DATABASE_URL
    });

    try {
        await client.connect();
        console.log('✅ Connected to PostgreSQL');

        // Create User table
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
        console.log('✅ Table "User" created successfully');

        // Verify table exists
        const checkTable = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);

        console.log('\n📋 Tables in database:');
        checkTable.rows.forEach(row => console.log(`  - ${row.table_name}`));

        await client.end();
        console.log('\n✅ Setup complete!');
    } catch (error: any) {
        console.error('❌ Error:', error.message);
        try {
            await client.end();
        } catch { }
    }
}

createTables();

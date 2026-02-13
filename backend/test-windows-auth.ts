import pkg from 'pg';
const { Client } = pkg;

async function testWindowsAuth() {
    console.log('Testing Windows authentication...\n');

    // Try without password (Windows authentication)
    const client = new Client({
        host: 'localhost',
        port: 5432,
        user: process.env.USERNAME || 'postgres',
        database: 'postgres'
    });

    try {
        await client.connect();
        console.log(`✅ Connected with Windows user: ${process.env.USERNAME}`);

        // Check if database exists
        const res = await client.query(
            "SELECT 1 FROM pg_database WHERE datname = 'talentai'"
        );

        if (res.rows.length === 0) {
            console.log('Creating database talentai...');
            await client.query('CREATE DATABASE talentai');
            console.log('✅ Database created!');
        } else {
            console.log('ℹ️  Database talentai already exists');
        }

        const connectionString = `postgresql://${process.env.USERNAME}@localhost:5432/talentai`;
        console.log(`\n✅ SUCCESS! Use this connection string:\n${connectionString}`);

        await client.end();
        return connectionString;
    } catch (error: any) {
        console.log(`❌ Windows authentication failed: ${error.message.split('\n')[0]}`);
        console.log('\n⚠️  You need to configure PostgreSQL authentication.');
        console.log('\nOptions:');
        console.log('1. Set a password for postgres user in pgAdmin');
        console.log('2. Configure pg_hba.conf for trust authentication');
        console.log('3. Use a different PostgreSQL user');
        try {
            await client.end();
        } catch { }
    }
}

testWindowsAuth();

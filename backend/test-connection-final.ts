import pkg from 'pg';
const { Client } = pkg;

async function testConnection() {
    // Test the exact connection string from .env
    const connectionString = "postgresql://postgres:root@localhost:5432/talentai_db";

    console.log('Testing connection:', connectionString.replace(':root@', ':****@'));

    const client = new Client({ connectionString });

    try {
        await client.connect();
        console.log('✅ Connection successful!');

        const result = await client.query('SELECT current_database(), current_user');
        console.log('Database:', result.rows[0].current_database);
        console.log('User:', result.rows[0].current_user);

        await client.end();
        return true;
    } catch (error: any) {
        console.log('❌ Connection failed:', error.message);
        console.log('\n💡 The password "root" is incorrect.');
        console.log('\nPlease update the .env file with the correct password:');
        console.log('DATABASE_URL="postgresql://postgres:CORRECT_PASSWORD@localhost:5432/talentai_db"');

        try {
            await client.end();
        } catch { }
        return false;
    }
}

testConnection();

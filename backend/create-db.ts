import pkg from 'pg';
const { Client } = pkg;

async function createDatabase() {
    const passwords = ['postgres', '', 'admin', '123456', 'root', 'password'];

    for (const password of passwords) {
        console.log(`\nTrying password: ${password || '(empty)'}`);

        const client = new Client({
            host: 'localhost',
            port: 5432,
            user: 'postgres',
            password: password,
            database: 'postgres'
        });

        try {
            await client.connect();
            console.log('✅ Connected successfully!');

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

            const connectionString = password
                ? `postgresql://postgres:${password}@localhost:5432/talentai`
                : `postgresql://postgres@localhost:5432/talentai`;

            console.log(`\n✅ SUCCESS! Use this connection string:\n${connectionString}`);

            await client.end();
            return connectionString;
        } catch (error: any) {
            console.log(`❌ Failed: ${error.message.split('\n')[0]}`);
            try {
                await client.end();
            } catch { }
        }
    }

    console.log('\n⚠️  Could not connect with any password.');
}

createDatabase();

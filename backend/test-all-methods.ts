import pkg from 'pg';
const { Client } = pkg;

async function testMultipleMethods() {
    const configs = [
        {
            name: 'Connection string from .env',
            config: { connectionString: 'postgresql://postgres:root@localhost:5432/talentai_db' }
        },
        {
            name: 'Explicit config object',
            config: {
                host: 'localhost',
                port: 5432,
                user: 'postgres',
                password: 'root',
                database: 'talentai_db'
            }
        },
        {
            name: 'With SSL disabled',
            config: {
                host: 'localhost',
                port: 5432,
                user: 'postgres',
                password: 'root',
                database: 'talentai_db',
                ssl: false
            }
        },
        {
            name: 'Port 5433 (PostgreSQL 18)',
            config: {
                host: 'localhost',
                port: 5433,
                user: 'postgres',
                password: 'root',
                database: 'talentai_db'
            }
        }
    ];

    for (const { name, config } of configs) {
        console.log(`\n🔍 Testing: ${name}`);
        const client = new Client(config);

        try {
            await client.connect();
            console.log('✅ SUCCESS!');

            const result = await client.query('SELECT current_database(), version()');
            console.log('Database:', result.rows[0].current_database);
            console.log('Version:', result.rows[0].version.split(',')[0]);

            await client.end();

            console.log('\n🎉 Working configuration found!');
            console.log('Config:', JSON.stringify(config, null, 2));
            return config;
        } catch (error: any) {
            console.log('❌ Failed:', error.message.split('\n')[0]);
            try {
                await client.end();
            } catch { }
        }
    }

    console.log('\n⚠️  No working configuration found with password "root"');
}

testMultipleMethods();

import { PrismaClient } from '@prisma/client';

async function testConnection() {
    const configs = [
        { port: 5432, user: 'postgres', pass: 'postgres' },
        { port: 5432, user: 'postgres', pass: '' },
        { port: 5432, user: 'postgres', pass: 'admin' },
        { port: 5432, user: 'postgres', pass: '123456' },
        { port: 5433, user: 'postgres', pass: 'postgres' },
        { port: 5434, user: 'postgres', pass: 'postgres' },
    ];

    for (const config of configs) {
        console.log(`\nTesting ${config.user}@localhost:${config.port} (password: ${config.pass || '(empty)'})`);
        const connectionString = config.pass
            ? `postgresql://${config.user}:${config.pass}@localhost:${config.port}/postgres`
            : `postgresql://${config.user}@localhost:${config.port}/postgres`;

        try {
            const prisma = new PrismaClient({
                datasources: {
                    db: {
                        url: connectionString
                    }
                }
            });

            await prisma.$connect();
            console.log(`✅ Connection successful!`);
            console.log(`\nUse this connection string:\n${connectionString.replace('/postgres', '/talentai')}`);
            await prisma.$disconnect();
            return;
        } catch (error: any) {
            console.log(`❌ Failed: ${error.message.split('\n')[0]}`);
        }
    }

    console.log('\n⚠️  No working configuration found.');
    console.log('Please check your PostgreSQL password.');
}

testConnection();

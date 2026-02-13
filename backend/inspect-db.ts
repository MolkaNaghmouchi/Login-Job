import { PrismaClient } from '@prisma/client';
import fs from 'fs';

const prisma = new PrismaClient();

async function main() {
    console.log('--- Database Inspection ---');

    try {
        const users = await prisma.user.findMany();
        let output = `Table: User (Count: ${users.length})\n`;
        users.forEach(u => {
            output += `- ID: ${u.id}, Name: ${u.name}, Email: ${u.email}, Role: ${u.role}\n`;
        });
        fs.writeFileSync('db-content.txt', output);
        console.log('Results written to db-content.txt');
    } catch (error: any) {
        console.error('Error querying User table:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

main();

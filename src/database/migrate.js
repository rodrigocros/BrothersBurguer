const fs = require('fs');
const path = require('path');
const { query } = require('./connection');

async function runMigrations() {
    try {
        console.log('Running database migrations...');
        const sqlPath = path.join(__dirname, '..', '..', 'init.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');
        await query(sql);
        console.log('Migrations complete.');
    } catch (error) {
        console.error('Migration error:', error);
        throw error;
    }
}

module.exports = { runMigrations };

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { getSslOptions } = require('./sslOptions');
require('dotenv').config();

async function runSqlFile(filePath) {
  const fullPath = path.resolve(filePath);
  const sql = fs.readFileSync(fullPath, 'utf8');

  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DB_SSL } = process.env;

  const connection = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT ? Number(DB_PORT) : 3306,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    multipleStatements: true,
    ssl: getSslOptions(DB_SSL === 'true'),
  });

  console.log(`Running ${filePath} ...`);
  await connection.query(sql);
  console.log('Done!');
  await connection.end();
}

const fileArg = process.argv[2];
if (!fileArg) {
  console.error('Usage: node db/runSql.js <path-to-file.sql>');
  process.exit(1);
}

runSqlFile(fileArg).catch((err) => {
  console.error('Error running the SQL file:', err.message);
  process.exit(1);
});

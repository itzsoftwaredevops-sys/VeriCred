const EmbeddedPostgres = require('embedded-postgres').default;
const path = require('path');
const fs = require('fs');

async function start() {
  const dataDir = path.resolve(__dirname, '../.postgres-data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const pg = new EmbeddedPostgres({
    databaseDir: dataDir,
    port: 5432,
    user: 'postgres',
    password: 'postgresPassword123!',
    initialDatabase: 'vericred_db',
    persistent: true,
  });

  console.log('Initializing and starting local PostgreSQL database...');
  try {
    await pg.initialise();
    console.log('Database initialized.');
  } catch (err) {
    console.log('Database already initialized or notice:', err.message);
  }

  await pg.start();
  console.log('Local PostgreSQL started on port 5432');
  console.log('Connection URL: postgresql://postgres:postgresPassword123!@localhost:5432/vericred_db?schema=public');

  // Keep alive
  process.on('SIGINT', async () => {
    console.log('Stopping local PostgreSQL...');
    await pg.stop();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.log('Stopping local PostgreSQL...');
    await pg.stop();
    process.exit(0);
  });

  // Keep the process alive indefinitely
  setInterval(() => {}, 1000 * 60 * 60);
}

start().catch((err) => {
  console.error('Failed to start local PostgreSQL:', err);
  process.exit(1);
});

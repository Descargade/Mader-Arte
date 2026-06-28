import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('pooler.supabase.com') ? { rejectUnauthorized: false } : undefined,
});

async function main() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        sid VARCHAR NOT NULL COLLATE "default",
        sess JSON NOT NULL,
        expire TIMESTAMP(6) NOT NULL,
        CONSTRAINT user_sessions_pkey PRIMARY KEY (sid)
      );
    `);
    console.log('Created user_sessions table');

    await pool.query(`
      CREATE INDEX IF NOT EXISTS "IDX_user_sessions_expire" ON user_sessions (expire);
    `);
    console.log('Created expire index');

    const res = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_name = 'user_sessions'");
    console.log('Table verification:', JSON.stringify(res.rows));
  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await pool.end();
  }
}

main();

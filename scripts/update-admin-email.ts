import pg from 'pg';
const { Pool } = pg.default ?? pg;
const pool = new Pool({ 
  connectionString: 'postgresql://postgres.kgxhigkyueglfwhistom:MaderArte2026@aws-1-us-east-2.pooler.supabase.com:6543/postgres', 
  ssl: { rejectUnauthorized: false } 
});
const r = await pool.query("UPDATE admins SET email = '2bleadeveloper@gmail.com' WHERE email = 'MaderArte2026@gmail.com'");
console.log('Updated:', r.rowCount, 'row(s)');
await pool.end();

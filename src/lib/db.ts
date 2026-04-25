import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS photos (
        id VARCHAR(255) PRIMARY KEY,
        filename TEXT NOT NULL,
        public_id VARCHAR(255),
        keywords TEXT,
        width INTEGER,
        height INTEGER,
        device VARCHAR(50) DEFAULT 'camera',
        date VARCHAR(50) DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS settings (
        key VARCHAR(255) PRIMARY KEY,
        value TEXT NOT NULL
      )
    `);

    await pool.query(`
      INSERT INTO settings (key, value) 
      VALUES ('quick_filters', 'NYC,Nature,Macro,Animaux')
      ON CONFLICT (key) DO NOTHING
    `);

  } catch (error) {
    console.error("Erreur d'initialisation de PostgreSQL :", error);
  }
};

initDb();

export async function query(text: string, params?: any[]) {
  const client = await pool.connect();
  try {
    const res = await client.query(text, params);
    return res.rows;
  } finally {
    client.release();
  }
}

export default pool;

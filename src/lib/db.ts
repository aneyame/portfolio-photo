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
        is_favorite BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    try {
      await pool.query(`ALTER TABLE photos ADD COLUMN is_favorite BOOLEAN DEFAULT FALSE;`);
    } catch (e: any) {
      // Ignore error if column already exists (42701 duplicate_column)
      if (e.code !== '42701') {
        console.error("Erreur lors de l'ajout de la colonne is_favorite:", e);
      }
    }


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

// Backend REST API Node.js + Express + MySQL
// Mendukung Local Development dan Vercel Cloud
// Creator: Luqman Fanani MZ

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const {
  validateCreate,
  validatePatch,
  readPositiveId
} = require('./validation');

const app = express();

// ==========================================
// 1. KONFIGURASI DATABASE MYSQL
// ==========================================

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'db_pengaduan_mahasiswa',

  ssl: process.env.DB_SSL === 'true'
    ? { rejectUnauthorized: true }
    : undefined,

  waitForConnections: true,
  connectionLimit: 2,
  queueLimit: 0,
  connectTimeout: 15000,
  charset: 'utf8mb4',
  dateStrings: true
});

// ==========================================
// 2. KONFIGURASI CORS
// ==========================================

const allowedOrigins = [
  'http://localhost',
  'https://localhost',
  'capacitor://localhost',
  'http://localhost:8100',
  'http://127.0.0.1:8100',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.FRONTEND_ORIGIN
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.disable('x-powered-by');
app.use(express.json({ limit: '25kb' }));

// Penanganan error async
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const FIELDS = `
  id, nama, nim, kategori, judul, isi,
  status, tanggapan, dibuat_pada, diperbarui_pada
`;

// ==========================================
// 3. ROOT ENDPOINT
// ==========================================

app.get('/', (req, res) => {
  res.json({
    success: true,
    application: 'UNIVERAL Whistleblowing',
    message: 'REST API berhasil berjalan.',
    version: '1.0.0',
    creator: 'Luqman Fanani MZ',
    endpoint: '/api/pengaduan'
  });
});

// ==========================================
// 4. HEALTH CHECK DATABASE
// ==========================================

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');

    res.json({
      success: true,
      server: 'online',
      database: 'connected'
    });
  } catch (err) {
    console.error('Health check:', err.message);

    res.status(503).json({
      success: false,
      server: 'online',
      database: 'disconnected'
    });
  }
});

// ==========================================
// 5. GET SEMUA PENGADUAN
// ==========================================

app.get('/api/pengaduan', asyncHandler(async (req, res) => {

  const nim = req.query.nim;

  if (
    nim !== undefined &&
    (
      typeof nim !== 'string' ||
      !nim.trim() ||
      nim.length > 30
    )
  ) {
    return res.status(422).json({
      success: false,
      message: 'Parameter nim tidak valid.'
    });
  }

  const sql = nim
    ? `SELECT ${FIELDS} FROM pengaduan
       WHERE nim = ? ORDER BY id DESC`
    : `SELECT ${FIELDS} FROM pengaduan
       ORDER BY id DESC`;

  const [rows] = await pool.execute(
    sql,
    nim ? [nim.trim()] : []
  );

  res.json({
    success: true,
    total: rows.length,
    data: rows
  });

}));

// ==========================================
// 6. GET DETAIL PENGADUAN
// ==========================================

app.get('/api/pengaduan/:id', asyncHandler(async (req, res) => {

  const id = readPositiveId(req.params.id);

  if (id === null) {
    return res.status(422).json({
      success: false,
      message: 'ID tidak valid.'
    });
  }

  const [rows] = await pool.execute(
    `SELECT ${FIELDS} FROM pengaduan WHERE id = ?`,
    [id]
  );

  if (!rows.length) {
    return res.status(404).json({
      success: false,
      message: 'Pengaduan tidak ditemukan.'
    });
  }

  res.json({
    success: true,
    data: rows[0]
  });

}));

// ==========================================
// 7. POST PENGADUAN BARU
// ==========================================

app.post('/api/pengaduan', asyncHandler(async (req, res) => {

  const result = validateCreate(req.body);

  if (result.error) {
    return res.status(422).json({
      success: false,
      message: result.error
    });
  }

  const {
    nama,
    nim,
    kategori,
    judul,
    isi
  } = result.data;

  const [insert] = await pool.execute(
    `INSERT INTO pengaduan
     (nama, nim, kategori, judul, isi)
     VALUES (?, ?, ?, ?, ?)`,
    [nama, nim, kategori, judul, isi]
  );

  const [rows] = await pool.execute(
    `SELECT ${FIELDS} FROM pengaduan WHERE id = ?`,
    [insert.insertId]
  );

  res.status(201).json({
    success: true,
    message: 'Pengaduan berhasil ditambahkan.',
    data: rows[0]
  });

}));

// ==========================================
// 8. PATCH STATUS DAN TANGGAPAN
// ==========================================

app.patch('/api/pengaduan/:id', asyncHandler(async (req, res) => {

  const id = readPositiveId(req.params.id);

  if (id === null) {
    return res.status(422).json({
      success: false,
      message: 'ID tidak valid.'
    });
  }

  const result = validatePatch(req.body);

  if (result.error) {
    return res.status(422).json({
      success: false,
      message: result.error
    });
  }

  const columns = Object.keys(result.data);
  const allowedColumns = ['status', 'tanggapan'];

  if (
    !columns.length ||
    columns.some(key => !allowedColumns.includes(key))
  ) {
    return res.status(422).json({
      success: false,
      message: 'Kolom pembaruan tidak valid.'
    });
  }

  const values = columns.map(
    key => result.data[key]
  );

  const sql = `
    UPDATE pengaduan
    SET ${columns.map(key => `${key} = ?`).join(', ')}
    WHERE id = ?
  `;

  const [update] = await pool.execute(
    sql,
    [...values, id]
  );

  if (!update.affectedRows) {
    return res.status(404).json({
      success: false,
      message: 'Pengaduan tidak ditemukan.'
    });
  }

  const [rows] = await pool.execute(
    `SELECT ${FIELDS} FROM pengaduan WHERE id = ?`,
    [id]
  );

  res.json({
    success: true,
    message: 'Pengaduan berhasil diperbarui.',
    data: rows[0]
  });

}));

// ==========================================
// 9. DELETE PENGADUAN
// ==========================================

app.delete('/api/pengaduan/:id', asyncHandler(async (req, res) => {

  const id = readPositiveId(req.params.id);

  if (id === null) {
    return res.status(422).json({
      success: false,
      message: 'ID tidak valid.'
    });
  }

  const [result] = await pool.execute(
    'DELETE FROM pengaduan WHERE id = ?',
    [id]
  );

  if (!result.affectedRows) {
    return res.status(404).json({
      success: false,
      message: 'Pengaduan tidak ditemukan.'
    });
  }

  res.json({
    success: true,
    message: 'Pengaduan berhasil dihapus.'
  });

}));

// ==========================================
// 10. ERROR HANDLING
// ==========================================

app.use((req, res) => {

  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan.'
  });

});

app.use((err, req, res, next) => {

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Format JSON tidak valid.'
    });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Ukuran JSON terlalu besar.'
    });
  }

  console.error('API error:', err.code, err.message);

  res.status(500).json({
    success: false,
    message: 'Kesalahan server. Periksa koneksi MySQL.'
  });

});

// ==========================================
// 11. SERVER UNTUK LOCAL DEVELOPMENT
// ==========================================

async function start() {

  const host = process.env.HOST || '0.0.0.0';
  const port = Number(process.env.PORT || 3000);

  try {

    await pool.query('SELECT 1');

    console.log('================================');
    console.log('MySQL berhasil terhubung');
    console.log('Database:', process.env.DB_NAME);
    console.log('DB Host:', process.env.DB_HOST);
    console.log('================================');

    app.listen(port, host, () => {

      console.log(`Server berjalan pada ${host}:${port}`);

      console.log(
        `Local API: http://localhost:${port}/api/pengaduan`
      );

      console.log(
        `Health: http://localhost:${port}/health`
      );

    });

  } catch (err) {

    console.error('Gagal terhubung ke MySQL:', err.message);

    process.exitCode = 1;

    await pool.end();

  }

}

// Jalankan server hanya ketika digunakan secara lokal
if (require.main === module) {
  start();
}

// ==========================================
// 12. EXPORT UNTUK VERCEL
// ==========================================

// Vercel membutuhkan Express app sebagai handler
module.exports = app;

// Kompatibilitas dengan pengujian lokal
module.exports.app = app;
module.exports.pool = pool;
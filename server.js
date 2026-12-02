// Express server: static front-end (public/) and JSON API (/api)
const path = require('path');
const express = require('express');
const config = require('./config');
const { pool } = require('./server/db');
const { loadUser } = require('./server/middleware/auth');
const { securityHeaders } = require('./server/middleware/security');

const app = express();
app.disable('x-powered-by');
// real visitor IP behind a proxy, used by the rate limiter
app.set('trust proxy', config.trustProxy);
app.use(securityHeaders);
app.use(express.json({ limit: '100kb' }));

// API
const api = express.Router();
api.use(loadUser); // attaches req.user when a valid token is sent
api.use('/auth', require('./server/routes/auth'));
api.use('/meta', require('./server/routes/meta'));
api.use('/restaurants', require('./server/routes/restaurants'));
api.use('/dishes', require('./server/routes/dishes'));
api.use('/reviews', require('./server/routes/reviews'));
api.use('/me', require('./server/routes/me'));
api.use('/owner', require('./server/routes/owner'));
api.use('/admin', require('./server/routes/admin'));
api.use('/feedback', require('./server/routes/feedback'));
api.get('/health', async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ok', time: new Date().toISOString() });
});
api.use((req, res) => res.status(404).json({ error: 'API endpoint not found' }));
app.use('/api', api);

// Front-end: /restaurant serves public/restaurant.html
app.use(express.static(path.join(__dirname, 'public'), {
  extensions: ['html'],
  setHeaders: (res) => res.set('Cache-Control', 'no-cache'),
}));
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, 'public', '404.html')));

// Error handler
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Request body is not valid JSON' });
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'This record already exists' });
  if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(422).json({ error: 'A referenced record does not exist' });
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}\n`, err);
  const dbDown = ['ECONNREFUSED', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR'].includes(err.code);
  res.status(dbDown ? 503 : 500).json({
    error: dbDown ? 'The database is not available. Is MySQL running and has `npm run db:setup` been run?' : 'Something went wrong on our side',
  });
});

app.listen(config.port, async (listenErr) => {
  if (listenErr) {
    if (listenErr.code === 'EADDRINUSE') {
      console.error(`\nPort ${config.port} is already in use. Stop the other copy or set a different PORT in .env.\n`);
    } else {
      console.error(`\nCould not start the server: ${listenErr.message}\n`);
    }
    process.exit(1);
  }
  console.log(`\nServer running on port ${config.port}: http://localhost:${config.port}`);
  try {
    await pool.query('SELECT 1 FROM users LIMIT 1');
    console.log(`Connected to MySQL (database "${config.db.database}")\n`);
    // old database without the nutrition columns or the feedback table?
    const [[{ n }]] = await pool.query(
      `SELECT COUNT(*) AS n FROM information_schema.columns
        WHERE table_schema = DATABASE() AND table_name = 'dishes' AND column_name = 'calories'`
    );
    const [fb] = await pool.query("SHOW TABLES LIKE 'feedback'");
    if (!n || !fb.length) {
      console.warn('Warning: the database is out of date. Run "npm run db:setup" (this resets the sample data).\n');
    }
  } catch (err) {
    if (['ER_BAD_DB_ERROR', 'ER_NO_SUCH_TABLE'].includes(err.code)) {
      // first run: create the database with sample data
      console.log('Database not found. Creating it with sample data...');
      try {
        await require('./database/setup').setupDatabase();
        console.log(`Connected to MySQL. Ready at http://localhost:${config.port}\n`);
      } catch (setupErr) {
        console.error(`Could not create the database: ${setupErr.message}\n`);
      }
    } else {
      console.warn(`Database error: ${err.message}`);
      if (err.code === 'ER_ACCESS_DENIED_ERROR') console.warn('Check DB_USER and DB_PASSWORD in the .env file.');
      if (err.code === 'ECONNREFUSED') console.warn('Is the MySQL server running?');
      console.warn('');
    }
  }
});

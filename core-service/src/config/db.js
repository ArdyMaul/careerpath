const { Pool } = require('pg');
const { createClient } = require('redis');

const DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://career_admin:career_secret_pwd@postgres_db:5432/careerpath_dss';
const REDIS_URL =
  process.env.REDIS_URL || 'redis://:redis_secret_pwd@redis_cache:6379/0';

const pool = new Pool({
  connectionString: DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 3000,
});

pool.on('error', (err) => {
  console.error('[PostgreSQL Pool Error]', err.message);
});

const redisClient = createClient({
  url: REDIS_URL,
  socket: {
    reconnectStrategy: (retries) => (retries > 3 ? false : Math.min(retries * 200, 1000)),
  },
});

redisClient.on('error', (err) => {
  if (process.env.NODE_ENV !== 'test') {
    console.warn('[Redis Client Warning]', err.message);
  }
});

let redisConnected = false;

async function initConnections() {
  if (!redisConnected && !redisClient.isOpen) {
    try {
      await redisClient.connect();
      redisConnected = true;
    } catch (err) {
      console.warn('[Redis] Running without cache connection:', err.message);
    }
  }
}

async function queryDb(text, params = []) {
  return pool.query(text, params);
}

async function checkHealth() {
  const status = { postgres: 'disconnected', redis: 'disconnected' };
  try {
    await pool.query('SELECT 1');
    status.postgres = 'connected';
  } catch {
    status.postgres = 'unreachable';
  }

  try {
    if (redisClient.isOpen) {
      await redisClient.ping();
      status.redis = 'connected';
    }
  } catch {
    status.redis = 'unreachable';
  }
  return status;
}

module.exports = {
  pool,
  redisClient,
  initConnections,
  queryDb,
  checkHealth,
};

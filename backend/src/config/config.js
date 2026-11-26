const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const backendRoot = path.resolve(__dirname, '../..');
const resolveBackendDir = (envVal, defaultRel) => {
  const target = envVal || defaultRel;
  return path.isAbsolute(target) ? target : path.resolve(backendRoot, target);
};

const uploadDir = resolveBackendDir(process.env.UPLOAD_DIR, 'uploads');
const backupDir = resolveBackendDir(process.env.BACKUP_DIR, 'backups');
const dataDir = resolveBackendDir(process.env.DATA_DIR, 'data');

// Ensure directories exist
[uploadDir, backupDir, dataDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

module.exports = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'techsolvent_super_secret_key_change_in_production_2024',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  frontendUrl: (process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',').map(u => u.trim()) : ['http://localhost:5173', 'http://localhost:5001', 'https://inext-crm-frontend.vercel.app']),
  dataDir,
  uploadDir,
  backupDir,
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    password: process.env.SMTP_PASSWORD || '',
    from: process.env.SMTP_FROM || 'TECHSOLVENT CRM <noreply@techsolvent.com>',
  },
  vapid: {
    publicKey: process.env.VAPID_PUBLIC_KEY || '',
    privateKey: process.env.VAPID_PRIVATE_KEY || '',
    email: process.env.VAPID_EMAIL || 'mailto:crm@techsolvent.in',
  },
};

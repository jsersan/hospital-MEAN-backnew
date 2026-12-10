require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const { dbConnection } = require('./database/config');

const app = express();

const allowedOrigins = [
  'http://localhost:4200',
  'http://127.0.0.1:4200',
  'https://hospital-mean-backend.onrender.com',
  'http://txemaserrano.com',
  'http://www.txemaserrano.com',
  'https://txemaserrano.com',
  'https://www.txemaserrano.com'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn('❌ CORS: Origin bloqueado:', origin);
      callback(new Error('No permitido por CORS: ' + origin));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization', 'x-token']
}));

dbConnection().catch(err => console.error('Error DB:', err.message));

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Hospital MEAN Backend', timestamp: new Date().toISOString() });
});

app.use('/api/usuarios', require('./routes/usuarios'));
app.use('/api/hospitales', require('./routes/hospitales'));
app.use('/api/medicos', require('./routes/medicos'));
app.use('/api/todo', require('./routes/busquedas'));
app.use('/api/login', require('./routes/auth'));
app.use('/api/upload', require('./routes/uploads'));

app.use(express.static('public'));

app.get('*', (req, res) => {
  res.sendFile(path.resolve(__dirname, 'public/index.html'));
});

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  });
}

module.exports = app;

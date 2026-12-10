require('dotenv').config();
const express = require('express');
const app = express();
const fallos = {};

function probar(nombre, fn) {
  try { fn(); }
  catch (e) {
    fallos[nombre] = String((e && e.stack) || e).split('\n').slice(0, 6).join('\n');
    console.error('FALLO en', nombre, e);
  }
}

probar('cors', () => require('cors'));
probar('database/config', () => {
  const { dbConnection } = require('./database/config');
  Promise.resolve(dbConnection()).catch(e => {
    fallos['dbConnection'] = String((e && e.message) || e);
    console.error('FALLO dbConnection', e);
  });
});
probar('routes/usuarios',   () => require('./routes/usuarios'));
probar('routes/hospitales', () => require('./routes/hospitales'));
probar('routes/medicos',    () => require('./routes/medicos'));
probar('routes/busquedas',  () => require('./routes/busquedas'));
probar('routes/auth',       () => require('./routes/auth'));
probar('routes/uploads',    () => require('./routes/uploads'));

app.get('/health', (req, res) => res.json({ ok: true, node: process.version, fallos }));

module.exports = app;

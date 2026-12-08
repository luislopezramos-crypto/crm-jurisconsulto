// CRM Jurisconsulto — servidor v1 (solo lectura)
// Sirve el panel estático y expone la configuración de Supabase
// desde variables de entorno. Las claves NUNCA van en el código.

const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración pública para el navegador: solo la URL y la clave ANON
// (la clave anon es pública por diseño de Supabase; nunca exponer la
// service_role aquí ni en el frontend).
app.get('/api/config', (req, res) => {
  res.json({
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    supabaseConfigured: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY),
  });
});

// Cliente de Supabase servido en local (sin depender de un CDN externo).
app.get('/supabase-js.js', (req, res) => {
  res.sendFile(path.join(__dirname, 'node_modules', '@supabase', 'supabase-js', 'dist', 'umd', 'supabase.js'));
});

app.use(express.static(path.join(__dirname, 'public')));

// SPA: cualquier ruta desconocida sirve el panel.
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`CRM Jurisconsulto escuchando en http://localhost:${PORT}`);
  console.log(`Supabase configurado: ${Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY)}`);
});

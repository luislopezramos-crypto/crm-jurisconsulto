// CRM Jurisconsulto — servidor v1.1 (lectura + agregar clientes)
// Sirve el panel estático y expone la configuración de Supabase
// desde variables de entorno. Las claves NUNCA van en el código.
// La escritura (agregar clientes) pasa por este servidor con la clave
// service_role, porque la clave anon solo puede leer (RLS).

const express = require('express');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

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
    writesConfigured: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
  });
});

// Cliente de Supabase servido en local (sin depender de un CDN externo).
app.get('/supabase-js.js', (req, res) => {
  res.sendFile(path.join(__dirname, 'node_modules', '@supabase', 'supabase-js', 'dist', 'umd', 'supabase.js'));
});

const PLANES = { gratis: 3, pack: 20, mensual: 100, anual: 1200, beta: 3 };

// POST /api/clientes — agrega un cliente nuevo.
// Solo el servidor usa la clave service_role; el navegador nunca la ve.
app.post('/api/clientes', async (req, res) => {
  const telefono = String(req.body?.telefono || '').trim();
  const nombre = String(req.body?.nombre || '').trim();
  const plan = String(req.body?.plan || 'gratis').trim();
  const referidoPor = String(req.body?.referido_por || '').trim();

  if (!telefono || telefono.length > 20) {
    return res.status(400).json({ error: 'Teléfono inválido.' });
  }
  if (!Object.prototype.hasOwnProperty.call(PLANES, plan)) {
    return res.status(400).json({ error: 'Plan inválido.' });
  }
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return res.status(503).json({ error: 'Escritura no configurada en el servidor.' });
  }

  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  const { data, error } = await sb.from('clientes').insert([{
    telefono,
    nombre: nombre || null,
    plan,
    consultas_usadas: 0,
    consultas_restantes: PLANES[plan],
    referido_por: referidoPor || null,
  }]).select().single();

  if (error) {
    if (/duplicate|unique/i.test(error.message)) {
      return res.status(409).json({ error: 'Ese teléfono ya está registrado como cliente.' });
    }
    console.error('Error al agregar cliente:', error.message);
    return res.status(500).json({ error: 'No se pudo guardar el cliente.' });
  }
  return res.status(201).json(data);
});

app.use(express.static(path.join(__dirname, 'public')));

// SPA: cualquier ruta desconocida sirve el panel.
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`CRM Jurisconsulto escuchando en http://localhost:${PORT}`);
  console.log(`Supabase configurado: ${Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY)}`);
  console.log(`Escritura configurada: ${Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)}`);
});

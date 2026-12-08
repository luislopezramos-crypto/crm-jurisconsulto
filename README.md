# CRM Jurisconsulto — Panel web (v1, solo lectura)

Panel para ver clientes, consultas, pagos y referidos de Jurisconsulto.
Lee los datos desde Supabase. **No crea, edita ni borra nada** desde el panel.

## Qué muestra

- **Tablero:** consultas de hoy y de la semana, gratis vs. pagadas, clientes por
  acabarse sus consultas, planes por vencer (30 días), ingresos contra gasto
  estimado en Gemini (USD 0,25 por consulta) y temas más preguntados.
- **Clientes:** lista con búsqueda por teléfono/nombre y filtro por plan; ficha de
  cada cliente con plan, consultas restantes, historial de consultas, pagos,
  actuaciones y referidos.
- **Consultas:** lista con filtros por tema, entrega, origen (normal/beta),
  fecha y búsqueda por texto o teléfono.
- **Pagos:** ingresos cobrados, pendientes, packs vendidos y totales por plan.

Regla de conteo: análisis = 1 consulta · documento (.docx) = 2 ·
análisis + documento = 3. Precios: Pack 20 USD 19,99 · Mensual 100 USD 99 ·
Anual 1200 USD 990 · 3 primeras gratis.

## Arrancar en local

```bash
cd crm-panel
npm install
cp .env.example .env   # llenar SUPABASE_URL y SUPABASE_ANON_KEY
npm start
```

Abrir http://localhost:3000

**Sin claves** el panel arranca igual y muestra datos de ejemplo con un aviso
amarillo arriba ("Modo de muestra"). Con claves, muestra los datos reales.

## Dónde salen las claves

En Supabase, proyecto **jurisconsulto** (ref `zsuxglyfdcyhklgkqofb`,
región Sudamérica — São Paulo):
**Project Settings → API → Project URL** (SUPABASE_URL) y **anon public key**
(SUPABASE_ANON_KEY).

La clave anon es pública por diseño de Supabase. **Nunca** usar la clave
`service_role` en este panel ni subir el archivo `.env` a GitHub.

## Desplegar en Render (plan gratis)

Opción A — con el archivo `render.yaml` de este proyecto: en Render,
**New → Web Service**, conectar el repo y elegir este proyecto; Render lee
el `render.yaml` solo.

Opción B — a mano: **New → Web Service → Node**, Build Command `npm install`,
Start Command `node server.js`, y en **Environment → Environment Variables**
agregar `SUPABASE_URL` y `SUPABASE_ANON_KEY` con los valores reales.

Render asigna el puerto solo con la variable `PORT`; el servidor ya la usa.

## Estructura

```
crm-panel/
├── server.js            # Express: sirve el panel y /api/config (env)
├── package.json
├── render.yaml          # Despliegue en Render (plan gratis)
├── .env.example         # Nombres de variables (sin valores reales)
└── public/
    ├── index.html       # Las 4 vistas
    ├── styles.css       # Paleta Jurisconsulto (azul marino y dorado)
    ├── app.js           # Lógica: Supabase o datos de ejemplo
    └── sample-data.js   # Datos de ejemplo (modo muestra)
```

## Pendiente (versión 2, no incluido aquí)

- Conexión automática del servidor de Jurisconsulto (que cada consulta se
  registre sola y reste créditos).
- Conexión de Recurrente (que cada pago sume créditos solo).
- Crear/editar clientes y pagos desde el panel.

// Datos de ejemplo del CRM Jurisconsulto.
// Se usan SOLO cuando no hay claves de Supabase configuradas, para poder
// ver el diseño sin la base real. Las fechas son relativas a hoy para que
// el tablero (hoy / esta semana) siempre tenga datos.
(function () {
  function daysAgo(n, hour) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    d.setHours(hour || 10, 15, 0, 0);
    return d.toISOString();
  }
  function daysFromNow(n) {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  }

  const clientes = [
    { id: 'c1', telefono: '+502 50000001', nombre: 'Cliente Prueba Uno', plan: 'beta', consultas_usadas: 2, consultas_restantes: 0, referido_por: null, primer_contacto: daysAgo(12, 9), estado: 'activo' },
    { id: 'c2', telefono: '+502 50000002', nombre: 'Cliente Prueba Dos', plan: 'pack', consultas_usadas: 1, consultas_restantes: 19, referido_por: '+502 50000001', primer_contacto: daysAgo(10, 11), estado: 'activo' },
    { id: 'c3', telefono: '+502 54826199', nombre: 'Lester Beltranena', plan: 'gratis', consultas_usadas: 2, consultas_restantes: 1, referido_por: null, primer_contacto: daysAgo(20, 8), estado: 'activo' },
    { id: 'c4', telefono: '+502 53479278', nombre: 'Víctor Valverth', plan: 'mensual', consultas_usadas: 38, consultas_restantes: 62, referido_por: null, primer_contacto: daysAgo(30, 9), estado: 'activo' },
    { id: 'c5', telefono: '+502 55551055', nombre: 'Luis Eduardo (prueba)', plan: 'anual', consultas_usadas: 120, consultas_restantes: 1080, referido_por: null, primer_contacto: daysAgo(45, 10), estado: 'activo' },
    { id: 'c6', telefono: '+502 50000003', nombre: 'Paula A.', plan: 'gratis', consultas_usadas: 3, consultas_restantes: 0, referido_por: '+502 54826199', primer_contacto: daysAgo(8, 12), estado: 'activo' },
  ];

  const consultas = [
    { id: 'q1', cliente_id: 'c1', fecha: daysAgo(0, 9), pregunta_resumen: '¿Se puede declarar estado de sitio en todo el país?', tema: 'estado de sitio', entrega: 'pdf', costo_usd: 0.25, estado: 'contestada', origen: 'beta' },
    { id: 'q2', cliente_id: 'c1', fecha: daysAgo(0, 11), pregunta_resumen: 'Modelo de acta de sesión', tema: 'modelo', entrega: 'docx', costo_usd: 0.25, estado: 'contestada', origen: 'beta' },
    { id: 'q3', cliente_id: 'c2', fecha: daysAgo(0, 14), pregunta_resumen: '¿Cómo se interpone un amparo?', tema: 'amparo', entrega: 'texto', costo_usd: 0.25, estado: 'contestada', origen: 'normal' },
    { id: 'q4', cliente_id: 'c4', fecha: daysAgo(1, 10), pregunta_resumen: 'El Congreso aprobó el presupuesto y el presidente quiere vetarlo en receso, ¿qué pasa?', tema: 'objeciones', entrega: 'pdf', costo_usd: 0.25, estado: 'contestada', origen: 'normal' },
    { id: 'q5', cliente_id: 'c4', fecha: daysAgo(1, 15), pregunta_resumen: '¿Queda vigente todo el decreto anterior del presupuesto o solo los montos?', tema: 'objeciones', entrega: 'texto', costo_usd: 0.25, estado: 'contestada', origen: 'normal' },
    { id: 'q6', cliente_id: 'c3', fecha: daysAgo(2, 9), pregunta_resumen: 'Procedimiento de interpelación a un ministro', tema: 'interpelación', entrega: 'pdf', costo_usd: 0.25, estado: 'contestada', origen: 'normal' },
    { id: 'q7', cliente_id: 'c6', fecha: daysAgo(2, 16), pregunta_resumen: 'Objeciones al Presupuesto 2027 en el pleno', tema: 'objeciones', entrega: 'pdf', costo_usd: 0.25, estado: 'contestada', origen: 'normal' },
    { id: 'q8', cliente_id: 'c5', fecha: daysAgo(3, 10), pregunta_resumen: 'Modelo de enmienda de sustitución total', tema: 'modelo', entrega: 'docx', costo_usd: 0.25, estado: 'contestada', origen: 'normal' },
    { id: 'q9', cliente_id: 'c4', fecha: daysAgo(4, 11), pregunta_resumen: 'Requisitos para una iniciativa de ley', tema: 'técnica legislativa', entrega: 'texto', costo_usd: 0.25, estado: 'contestada', origen: 'normal' },
    { id: 'q10', cliente_id: 'c3', fecha: daysAgo(5, 9), pregunta_resumen: '¿Cuándo procede el antejuicio contra un diputado?', tema: 'antejuicio', entrega: 'pdf', costo_usd: 0.25, estado: 'contestada', origen: 'normal' },
    { id: 'q11', cliente_id: 'c6', fecha: daysAgo(6, 12), pregunta_resumen: 'Veto presidencial: plazos del Congreso en receso', tema: 'veto', entrega: 'texto', costo_usd: 0.25, estado: 'contestada', origen: 'normal' },
    { id: 'q12', cliente_id: 'c4', fecha: daysAgo(6, 17), pregunta_resumen: 'Publicación de leyes en el diario oficial', tema: 'técnica legislativa', entrega: 'texto', costo_usd: 0.25, estado: 'pendiente', origen: 'normal' },
    { id: 'q13', cliente_id: 'c2', fecha: daysAgo(9, 10), pregunta_resumen: 'Libertad de emisión del pensamiento y sus límites', tema: 'libertad de expresión', entrega: 'pdf', costo_usd: 0.25, estado: 'contestada', origen: 'normal' },
    { id: 'q14', cliente_id: 'c5', fecha: daysAgo(11, 9), pregunta_resumen: 'Consulta electoral: inscripción de candidatos', tema: 'electoral', entrega: 'pdf', costo_usd: 0.25, estado: 'contestada', origen: 'normal' },
  ];

  const actuaciones = [
    { id: 'a1', cliente_id: 'c1', fecha: daysAgo(12, 9), tipo: 'primer contacto', detalle: 'Escribió por WhatsApp por primera vez.' },
    { id: 'a2', cliente_id: 'c1', fecha: daysAgo(0, 9), tipo: 'consulta entregada', detalle: 'Análisis de estado de sitio en PDF.' },
    { id: 'a3', cliente_id: 'c2', fecha: daysAgo(10, 11), tipo: 'primer contacto', detalle: 'Llegó referido por Cliente Prueba Uno.' },
    { id: 'a4', cliente_id: 'c2', fecha: daysAgo(10, 12), tipo: 'pago recibido', detalle: 'Pack de 20 consultas, USD 19,99.' },
    { id: 'a5', cliente_id: 'c2', fecha: daysAgo(10, 12), tipo: 'pack activado', detalle: 'Pack activado con 20 consultas.' },
    { id: 'a6', cliente_id: 'c1', fecha: daysAgo(10, 12), tipo: 'referido acreditado', detalle: '+2 consultas por referir a Cliente Prueba Dos.' },
    { id: 'a7', cliente_id: 'c6', fecha: daysAgo(8, 12), tipo: 'primer contacto', detalle: 'Probó el servicio en la beta.' },
    { id: 'a8', cliente_id: 'c6', fecha: daysAgo(2, 16), tipo: 'seguimiento enviado', detalle: 'Se le ofreció el pack al acabarse sus 3 gratis.' },
  ];

  const pagos = [
    { id: 'p1', cliente_id: 'c2', plan: 'pack 20', precio_usd: 19.99, consultas_incluidas: 20, fecha_compra: daysAgo(10, 0).slice(0, 10), vencimiento: null, medio_pago: 'Recurrente', estado: 'pagado' },
    { id: 'p2', cliente_id: 'c4', plan: 'mensual 100', precio_usd: 99, consultas_incluidas: 100, fecha_compra: daysAgo(30, 0).slice(0, 10), vencimiento: daysFromNow(12), medio_pago: 'Recurrente', estado: 'pagado' },
    { id: 'p3', cliente_id: 'c5', plan: 'anual 1200', precio_usd: 990, consultas_incluidas: 1200, fecha_compra: daysAgo(45, 0).slice(0, 10), vencimiento: daysFromNow(320), medio_pago: 'transferencia', estado: 'pagado' },
    { id: 'p4', cliente_id: 'c6', plan: 'pack 20', precio_usd: 19.99, consultas_incluidas: 20, fecha_compra: daysAgo(1, 0).slice(0, 10), vencimiento: null, medio_pago: 'Recurrente', estado: 'pendiente' },
  ];

  const referidos = [
    { id: 'r1', referente_telefono: '+502 50000001', referido_telefono: '+502 50000002', fecha_compra: daysAgo(10, 0).slice(0, 10), credito_otorgado: true, fecha_credito: daysAgo(10, 0).slice(0, 10) },
    { id: 'r2', referente_telefono: '+502 54826199', referido_telefono: '+502 50000003', fecha_compra: null, credito_otorgado: false, fecha_credito: null },
  ];

  window.SAMPLE_DATA = { clientes, consultas, actuaciones, pagos, referidos };
})();

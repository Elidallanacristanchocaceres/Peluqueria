// js/db.js — Capa de datos. Lee y escribe en localStorage.
// Uso: DB.listar('clientes') | DB.guardar('clientes', obj) | DB.eliminar('clientes', 5)

const API = 'api'; // carpeta api/ relativa a index.html

const DB = {

  // ── Listar todos ────────────────────────────────────────────────
  async listar(tabla) {
    const res = await fetch(`${API}/${tabla}.php`);
    if (!res.ok) return [];
    return res.json();
  },

  // ── Obtener uno por id ───────────────────────────────────────────
  async obtener(tabla, id) {
    const res = await fetch(`${API}/${tabla}.php?id=${id}`);
    if (!res.ok) return null;
    return res.json();
  },

  // ── Buscar ───────────────────────────────────────────────────────
  async buscar(tabla, texto) {
    const res = await fetch(`${API}/${tabla}.php?q=${encodeURIComponent(texto)}`);
    if (!res.ok) return [];
    return res.json();
  },

  // ── Crear o actualizar ───────────────────────────────────────────
  async guardar(tabla, datos) {
    const esNuevo = !datos.id;
    const res = await fetch(`${API}/${tabla}.php`, {
      method:  esNuevo ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(datos),
    });
    return res.json();
  },

  // ── Eliminar ─────────────────────────────────────────────────────
  async eliminar(tabla, id) {
    const res = await fetch(`${API}/${tabla}.php?id=${id}`, { method: 'DELETE' });
    return res.json();
  },

  // ── Compatibilidad: estas no aplican con backend real ────────────
  inicializado()     { return true; },
  marcarInicializado() {},
};
<?php
// api/clientes.php
// GET    /api/clientes.php          → lista todos
// GET    /api/clientes.php?id=5     → obtiene uno
// GET    /api/clientes.php?q=laura  → busca
// POST   /api/clientes.php          → crea nuevo
// PUT    /api/clientes.php          → edita (id en el body)
// DELETE /api/clientes.php?id=5     → elimina

require_once __DIR__ . '/db.php';

$db = conectar();

switch (metodo()) {

  case 'GET':
    if (isset($_GET['id'])) {
      $st = $db->prepare('SELECT * FROM clientes WHERE id = ?');
      $st->execute([$_GET['id']]);
      $row = $st->fetch();
      responder($row ?: ['error' => 'No encontrado'], $row ? 200 : 404);
    }
    if (isset($_GET['q'])) {
      $q  = '%' . $_GET['q'] . '%';
      $st = $db->prepare('SELECT * FROM clientes WHERE nombre LIKE ? OR email LIKE ? OR tel LIKE ? ORDER BY nombre');
      $st->execute([$q, $q, $q]);
      responder($st->fetchAll());
    }
    $st = $db->query('SELECT * FROM clientes ORDER BY nombre');
    responder($st->fetchAll());
    break;

  case 'POST':
    $d = leerBody();
    if (empty($d['nombre'])) responder(['error' => 'El nombre es obligatorio'], 422);
    $st = $db->prepare('
      INSERT INTO clientes (nombre, email, tel, nacimiento, notas)
      VALUES (:nombre, :email, :tel, :nacimiento, :notas)
    ');
    $st->execute([
      ':nombre'     => $d['nombre'],
      ':email'      => $d['email']      ?? null,
      ':tel'        => $d['tel']        ?? null,
      ':nacimiento' => $d['nacimiento'] ?? null,
      ':notas'      => $d['notas']      ?? null,
    ]);
    responder(['id' => $db->lastInsertId(), 'mensaje' => 'Cliente creado'], 201);

  case 'PUT':
    $d = leerBody();
    if (empty($d['id']))     responder(['error' => 'Se requiere id'],             422);
    if (empty($d['nombre'])) responder(['error' => 'El nombre es obligatorio'],   422);
    $st = $db->prepare('
      UPDATE clientes
      SET nombre = :nombre, email = :email, tel = :tel,
          nacimiento = :nacimiento, notas = :notas
      WHERE id = :id
    ');
    $st->execute([
      ':id'         => $d['id'],
      ':nombre'     => $d['nombre'],
      ':email'      => $d['email']      ?? null,
      ':tel'        => $d['tel']        ?? null,
      ':nacimiento' => $d['nacimiento'] ?? null,
      ':notas'      => $d['notas']      ?? null,
    ]);
    responder(['mensaje' => 'Cliente actualizado']);

  case 'DELETE':
    if (empty($_GET['id'])) responder(['error' => 'Se requiere id'], 422);
    $st = $db->prepare('DELETE FROM clientes WHERE id = ?');
    $st->execute([$_GET['id']]);
    responder(['mensaje' => 'Cliente eliminado']);

  default:
    responder(['error' => 'Método no permitido'], 405);
}
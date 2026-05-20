<?php
// api/db.php — Conexión PDO reutilizable.

require_once __DIR__ . '/config.php';

function conectar(): PDO {
  static $pdo = null;
  if ($pdo !== null) return $pdo;

  $dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', DB_HOST, DB_NAME, DB_CHARSET);
  try {
    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
      PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
      PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
  } catch (PDOException $e) {
    http_response_code(500);
    die(json_encode(['error' => 'No se pudo conectar a la base de datos.']));
  }
  return $pdo;
}

// Envía respuesta JSON y termina
function responder(mixed $datos, int $codigo = 200): void {
  http_response_code($codigo);
  header('Content-Type: application/json; charset=utf-8');
  // Permite peticiones desde el mismo servidor (CORS local)
  header('Access-Control-Allow-Origin: *');
  header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
  header('Access-Control-Allow-Headers: Content-Type');
  if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;
  echo json_encode($datos, JSON_UNESCAPED_UNICODE);
  exit;
}

// Lee el body JSON de la petición
function leerBody(): array {
  $raw = file_get_contents('php://input');
  return json_decode($raw, true) ?? [];
}

// Obtiene el método HTTP actual
function metodo(): string {
  return $_SERVER['REQUEST_METHOD'];
}
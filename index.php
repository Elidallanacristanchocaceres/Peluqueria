<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Peluquería Ruby Cristancho</title>
  <link rel="stylesheet" href="css/variables.css">
  <link rel="stylesheet" href="css/layout.css">
  <link rel="stylesheet" href="css/componentes.css">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
</head>
<body>

  <div id="sidebar">
    <div class="brand">
      <span class="crown">💇‍♀️</span>
      <h1>Ruby Cristancho</h1>
      <p>Peluquería</p>
    </div>
    <nav id="nav-menu"></nav>
  </div>

  <div id="main">
    <div class="topbar">
      <h2 id="page-title">Dashboard</h2>
      <div class="topbar-right">
        <span id="fecha-hoy"></span>
        <button class="btn-primary" id="btn-accion">
          <i class="fa fa-plus"></i>
          <span id="btn-label">Nueva Acción</span>
        </button>
      </div>
    </div>
    <div id="page-container"></div>
  </div>

  <div class="modal-overlay" id="modal-overlay">
    <div class="modal" id="modal-content"></div>
  </div>

  <!-- Orden estricto: utilidades primero, módulos después, app al final -->
  <script src="datos/demo.js"></script>
  <script src="js/db.js"></script>
  <script src="js/utils.js"></script>
  <script src="js/modulos/dashboard.js"></script>
  <script src="js/modulos/clientes.js"></script>
  <script src="js/modulos/citas.js"></script>
  <script src="js/modulos/agenda.js"></script>
  <script src="js/modulos/cumpleanos.js"></script>
  <script src="js/modulos/inventario.js"></script>
  <script src="js/modulos/ventas.js"></script>
  <script src="js/modulos/caja.js"></script>
  <script src="js/modulos/gastos.js"></script>
  <script src="js/modulos/contabilidad.js"></script>
  <script src="js/modulos/servicios.js"></script>
  <script src="js/modulos/historial.js"></script>
  <script src="js/modulos/proveedores.js"></script>
  <script src="js/modulos/mantenimiento.js"></script>
  <script src="js/modulos/recordatorios.js"></script>
  <script src="js/modulos/reportes.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
-- sql/ruby_cristancho.sql
-- Ejecutar en phpMyAdmin: Importar → seleccionar este archivo

CREATE DATABASE IF NOT EXISTS ruby_cristancho
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE ruby_cristancho;

CREATE TABLE clientes (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(150) NOT NULL,
  email        VARCHAR(150),
  tel          VARCHAR(30),
  nacimiento   DATE,
  notas        TEXT,
  visitas      INT DEFAULT 0,
  ultima_visita DATE,
  creado_en    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE servicios (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nombre    VARCHAR(150) NOT NULL,
  categoria VARCHAR(80),
  duracion  INT COMMENT 'minutos',
  precio    DECIMAL(12,2) DEFAULT 0,
  activo    TINYINT DEFAULT 1
);

CREATE TABLE citas (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  cliente   VARCHAR(150),
  servicio  VARCHAR(150),
  fecha     DATE NOT NULL,
  hora      TIME NOT NULL,
  duracion  INT,
  valor     DECIMAL(12,2),
  estado    ENUM('Pendiente','En proceso','Completada','Cancelada') DEFAULT 'Pendiente',
  notas     TEXT,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE inventario (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nombre     VARCHAR(150) NOT NULL,
  categoria  VARCHAR(80),
  stock      INT DEFAULT 0,
  stock_min  INT DEFAULT 5,
  costo      DECIMAL(12,2) DEFAULT 0,
  precio     DECIMAL(12,2) DEFAULT 0
);

CREATE TABLE ventas (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  cliente    VARCHAR(150),
  fecha      DATE NOT NULL,
  detalle    VARCHAR(250),
  subtotal   DECIMAL(12,2) DEFAULT 0,
  descuento  DECIMAL(12,2) DEFAULT 0,
  total      DECIMAL(12,2) DEFAULT 0,
  metodo     VARCHAR(50),
  creado_en  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE gastos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  categoria   VARCHAR(80),
  fecha       DATE NOT NULL,
  descripcion VARCHAR(250),
  monto       DECIMAL(12,2) DEFAULT 0,
  metodo      VARCHAR(50),
  factura     TINYINT DEFAULT 0
);

CREATE TABLE proveedores (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(150) NOT NULL,
  contacto      VARCHAR(100),
  tel           VARCHAR(30),
  productos     VARCHAR(250),
  ultima_compra DATE,
  total         DECIMAL(12,2) DEFAULT 0
);

CREATE TABLE mantenimiento (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(150) NOT NULL,
  ultimo      DATE,
  proximo     DATE,
  responsable VARCHAR(100),
  notas       TEXT
);

CREATE TABLE recordatorios (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  descripcion VARCHAR(250) NOT NULL,
  fecha       DATE NOT NULL,
  tipo        VARCHAR(50) DEFAULT 'General',
  notas       TEXT,
  estado      ENUM('Pendiente','Hecho') DEFAULT 'Pendiente'
);
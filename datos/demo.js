// Función auxiliar para obtener la fecha de hoy en formato YYYY-MM-DD
function hoy() {
  return new Date().toISOString().split('T')[0];
}

const DATOS_DEMO = {
  clientes: [
    { id:1, nombre:'Laura Gómez',    email:'laura@gmail.com',    tel:'300 456 7890', nacimiento:'1994-05-21', visitas:24, notas:'Prefiere tinte frío. Alérgica al amoníaco.' },
    { id:2, nombre:'Marcela Ruiz',   email:'marcela@gmail.com',  tel:'310 123 4567', nacimiento:'1998-05-25', visitas:18, notas:'' },
    { id:3, nombre:'Sandra Torres',  email:'storresg@gmail.com', tel:'315 987 6543', nacimiento:'1981-06-02', visitas:31, notas:'Cliente VIP. Viene cada 3 semanas.' },
    { id:4, nombre:'Diana López',    email:'diana.l@yahoo.com',  tel:'318 654 3210', nacimiento:'1990-08-14', visitas:9,  notas:'' },
    { id:5, nombre:'Paola Díaz',     email:'paoladiaz@hotmail.com', tel:'312 789 0123', nacimiento:'1989-11-30', visitas:6, notas:'' },
  ],
  servicios: [
    { id:1, nombre:'Corte de Cabello',   categoria:'Cabello',     duracion:45,  precio:30000  },
    { id:2, nombre:'Tinte Completo',     categoria:'Coloración',  duracion:120, precio:90000  },
    { id:3, nombre:'Keratina',           categoria:'Tratamiento', duracion:180, precio:180000 },
    { id:4, nombre:'Balayage',           categoria:'Coloración',  duracion:240, precio:250000 },
    { id:5, nombre:'Manicura',           categoria:'Uñas',        duracion:60,  precio:35000  },
    { id:6, nombre:'Pedicura',           categoria:'Uñas',        duracion:90,  precio:45000  },
    { id:7, nombre:'Peinado para Evento',categoria:'Estilismo',   duracion:90,  precio:80000  },
    { id:8, nombre:'Depilación Facial',  categoria:'Facial',      duracion:30,  precio:20000  },
  ],
  inventario: [
    { id:1, nombre:'Tinte Rubio Ceniza N°10', categoria:'Tintes',       stock:2,  stockMin:10, costo:18000, precio:32000 },
    { id:2, nombre:'Shampoo Keratina 1L',     categoria:'Shampoos',     stock:5,  stockMin:8,  costo:25000, precio:48000 },
    { id:3, nombre:'Removedor de Cutícula',   categoria:'Uñas',         stock:1,  stockMin:6,  costo:8000,  precio:15000 },
    { id:4, nombre:'Tinte Negro Natural N°1', categoria:'Tintes',       stock:24, stockMin:10, costo:15000, precio:28000 },
    { id:5, nombre:'Tratamiento Hidratante',  categoria:'Tratamientos', stock:18, stockMin:5,  costo:35000, precio:65000 },
    { id:6, nombre:'Esmalte Rojo Pasión',     categoria:'Uñas',         stock:30, stockMin:10, costo:6000,  precio:12000 },
  ],
  proveedores: [
    { id:1, nombre:'Distribuidora Beauty Pro', contacto:'Carlos Mendoza', tel:'311 234 5678', productos:'Tintes, Shampoos',   ultimaCompra:'2026-05-10', total:2400000 },
    { id:2, nombre:'Cosméticos del Valle',     contacto:'Liliana Ospina', tel:'313 456 7890', productos:'Esmaltes, Uñas',     ultimaCompra:'2026-05-03', total:850000  },
    { id:3, nombre:'Wella Profesional',        contacto:'Asesor Zona',    tel:'300 987 1234', productos:'Tratamientos Wella', ultimaCompra:'2026-04-28', total:1800000 },
  ],
  citas: [
    { id:1, cliente:'Laura Gómez',   servicio:'Tinte Completo',      fecha:hoy(), hora:'09:00', valor:120000, estado:'Completada',  notas:'' },
    { id:2, cliente:'Marcela Ruiz',  servicio:'Keratina',            fecha:hoy(), hora:'10:30', valor:180000, estado:'Completada',  notas:'' },
    { id:3, cliente:'Sandra Torres', servicio:'Manicura',            fecha:hoy(), hora:'12:00', valor:42000,  estado:'En proceso',  notas:'' },
    { id:4, cliente:'Diana López',   servicio:'Peinado para Evento', fecha:hoy(), hora:'15:00', valor:65000,  estado:'Pendiente',   notas:'' },
  ],
  ventas: [
    { id:1, cliente:'Laura Gómez',  fecha:hoy(), detalle:'Tinte + Corte',     subtotal:120000, descuento:0,    total:120000, metodo:'Efectivo' },
    { id:2, cliente:'Marcela Ruiz', fecha:hoy(), detalle:'Keratina + Shampoo', subtotal:205000, descuento:5000, total:200000, metodo:'Nequi'    },
  ],
  gastos: [
    { id:1, categoria:'Arriendos',   fecha:'2026-05-01', descripcion:'Arriendo local Mayo', monto:800000, metodo:'Transferencia', factura:true },
    { id:2, categoria:'Servicios',   fecha:'2026-05-15', descripcion:'Pago luz eléctrica',  monto:180000, metodo:'Nequi',         factura:true },
    { id:3, categoria:'Suministros', fecha:hoy(),        descripcion:'Compra tintes',        monto:45000,  metodo:'Efectivo',      factura:true },
  ],
};

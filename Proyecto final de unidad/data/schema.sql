PRAGMA foreign_keys = ON;

CREATE TABLE tiendas(
    nombre TEXT,
    ciudad TEXT,
    telefono TEXT,
    email TEXT,
    identificador INTEGER PRIMARY KEY AUTOINCREMENT
);

CREATE TABLE bicicletas(
    nombre TEXT,
    tipo TEXT,
    precio REAL,
    peso REAL,
    autonomia INTEGER,
    identificador INTEGER PRIMARY KEY AUTOINCREMENT
);

CREATE TABLE mecanicos(
    nombre TEXT,
    apellidos TEXT,
    taller TEXT,
    especialidad TEXT,
    salario REAL,
    identificador INTEGER PRIMARY KEY AUTOINCREMENT
);

CREATE TABLE fabricantes(
    nombre TEXT,
    pais TEXT,
    especialidad TEXT,
    email TEXT,
    identificador INTEGER PRIMARY KEY AUTOINCREMENT
);

CREATE TABLE ventas(
    fecha TEXT,
    estado TEXT,
    tienda_id INTEGER,
    total REAL,
    identificador INTEGER PRIMARY KEY AUTOINCREMENT,
FOREIGN KEY(tienda_id) REFERENCES tiendas(identificador)
);

CREATE TABLE detalleventas(
    venta_id INTEGER,
    bicicleta_id INTEGER,
    cantidad INTEGER,
    precio_unitario REAL,
    identificador INTEGER PRIMARY KEY AUTOINCREMENT,
FOREIGN KEY(venta_id) REFERENCES ventas(identificador),
FOREIGN KEY(bicicleta_id) REFERENCES bicicletas(identificador)
);

CREATE TABLE recambios(
    nombre TEXT,
    tipo TEXT,
    fabricante_id INTEGER,
    precio REAL,
    stock INTEGER,
    identificador INTEGER PRIMARY KEY AUTOINCREMENT,
FOREIGN KEY(fabricante_id) REFERENCES fabricantes(identificador)
);
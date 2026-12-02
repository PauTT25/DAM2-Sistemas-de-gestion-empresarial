INSERT INTO tiendas VALUES
('Bici Centro','Valencia','963451200','info@bicicentro.es',NULL),
('Pedal Madrid','Madrid','914782300','ventas@pedalmadrid.es',NULL),
('Rueda Libre','Barcelona','932145600','hola@ruedalibre.cat',NULL),
('Eco Ciclos','Sevilla','954321000','contacto@ecociclos.es',NULL),
('Montaña Viva','Huesca','974220011','tienda@montanaviva.es',NULL),
('Urban Bikes','Bilbao','944587700','info@urbanbikes.eus',NULL),
('Ciclos del Sur','Málaga','952665544','ventas@ciclosdelsur.es',NULL),
('Norte Bike','Santander','942331122','pedidos@nortebike.es',NULL),
('Bici Express','Zaragoza','976112233','express@biciexpress.es',NULL),
('Vuelta Atlántica','A Coruña','981778899','info@vueltaatlantica.es',NULL);

INSERT INTO bicicletas VALUES
('Urban Volt 300','Urbana',1290,15.8,70,NULL),
('Trail Storm 500','Montaña',2450,22.0,90,NULL),
('Gravel Nomad 700','Gravel',2890,18.5,110,NULL),
('City Fold 150','Plegable',990,14.0,50,NULL),
('Cargo Familia 900','Carga',3600,32.0,80,NULL),
('Road Aero 800','Carretera',3990,12.9,120,NULL),
('Kids Spark 100','Infantil',450,11.0,30,NULL),
('Trekking Horizon 600','Trekking',2150,21.0,100,NULL);

INSERT INTO mecanicos VALUES
('Lucía','Fernández','Taller Valencia','Motores eléctricos',28000,NULL),
('Andrés','Pérez','Taller Madrid','Frenos y transmisión',26500,NULL),
('Irene','Castillo','Taller Barcelona','Baterías',29500,NULL),
('Raúl','Gómez','Taller Sevilla','Suspensión',27000,NULL),
('Nuria','Herrera','Taller Huesca','Montaje de ruedas',25000,NULL),
('Óscar','Domínguez','Taller Bilbao','Electrónica',31000,NULL),
('Paula','Iglesias','Taller Málaga','Diagnosis',30000,NULL),
('Sergio','Cano','Taller Santander','Cuadros de carbono',28500,NULL);

INSERT INTO fabricantes VALUES
('MotorCiclo','Alemania','Motores eléctricos','pedidos@motorciclo.de',NULL),
('CarbonFrame','Taiwán','Cuadros de carbono','sales@carbonframe.tw',NULL),
('BrakeLine','Italia','Frenos hidráulicos','ordini@brakeline.it',NULL),
('PedalPro','España','Transmisión','ventas@pedalpro.es',NULL),
('BatteryOne','Corea del Sur','Baterías de litio','sales@batteryone.kr',NULL),
('WheelWorks','Países Bajos','Ruedas y llantas','info@wheelworks.nl',NULL);

INSERT INTO recambios VALUES
('Motor central MC-250','Motor',1,420,60,NULL),
('Motor buje MB-150','Motor',1,310,85,NULL),
('Cuadro carbono Aero','Cuadro',2,780,25,NULL),
('Freno hidráulico BL-4','Frenos',3,95,300,NULL),
('Disco 180mm','Frenos',3,28,600,NULL),
('Cadena PP-11','Transmisión',4,32,450,NULL),
('Batería 500Wh','Batería',5,520,70,NULL),
('Batería 750Wh','Batería',5,690,40,NULL),
('Llanta 29 pulgadas','Ruedas',6,145,220,NULL);

INSERT INTO ventas VALUES
('2026-01-12','Entregada',1,5160,NULL),
('2026-02-05','Entregada',2,7350,NULL),
('2026-03-18','En preparación',3,5780,NULL),
('2026-04-22','Entregada',4,4950,NULL),
('2026-05-30','Confirmada',5,7200,NULL),
('2026-06-14','En preparación',6,3990,NULL),
('2026-07-09','Confirmada',7,2700,NULL),
('2026-08-25','Entregada',8,6450,NULL);

INSERT INTO detalleventas VALUES
(1,1,4,1290,NULL),
(2,2,3,2450,NULL),
(3,3,2,2890,NULL),
(4,4,5,990,NULL),
(5,5,2,3600,NULL),
(6,6,1,3990,NULL),
(7,7,6,450,NULL),
(8,8,3,2150,NULL);
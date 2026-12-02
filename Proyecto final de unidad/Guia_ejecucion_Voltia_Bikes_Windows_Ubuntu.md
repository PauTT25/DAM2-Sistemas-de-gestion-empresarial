# Guía para ejecutar Voltia Bikes en el ordenador del instituto

El proyecto **Voltia Bikes – Gestión de bicicletas eléctricas** utiliza HTML, CSS, JavaScript, PHP y una base de datos SQLite.

Hay dos formas de ejecutarlo en el ordenador del instituto. Sigue únicamente el apartado correspondiente al sistema que vayas a utilizar:

1. [Windows](#1-ejecución-en-windows)
2. [Ubuntu en una máquina virtual](#2-ejecución-en-ubuntu-en-una-máquina-virtual)

---

# 1. Ejecución en Windows

## 1.1. Preparar el proyecto

1. Copia el archivo `Proyecto final de unidad zip ultimo.zip` al ordenador del instituto.
2. Descomprime el ZIP. Por ejemplo, puedes dejar la carpeta en el Escritorio.
3. Comprueba que dentro de la carpeta principal aparecen estas carpetas:

```text
Proyecto final de unidad/
├── api/
├── data/
├── servicios/
└── util/
```

Es importante ejecutar los comandos desde la carpeta principal `Proyecto final de unidad`, no desde `util` ni desde `api`.

## 1.2. Comprobar si PHP está instalado

Abre **CMD** o **PowerShell** y ejecuta:

```cmd
php -v
```

Si aparece la versión de PHP, está instalado y puedes continuar.

Si Windows indica que `php` no se reconoce, PHP no está instalado o no está añadido al `PATH`. En ese caso puedes instalar PHP o utilizar el PHP incluido en XAMPP. Si utilizas XAMPP y no has añadido PHP al `PATH`, ejecuta los comandos usando la ruta completa, por ejemplo:

```cmd
C:\xampp\php\php.exe -v
```

En los siguientes comandos, sustituye `php` por `C:\xampp\php\php.exe` si es necesario.

## 1.3. Comprobar SQLite

En la misma terminal ejecuta:

```cmd
php -m | findstr /I "sqlite"
```

Deben aparecer estas extensiones:

```text
pdo_sqlite
sqlite3
```

El proyecto utiliza la extensión `SQLite3` de PHP. Por tanto, es imprescindible que aparezca `sqlite3`.

Si no aparece, hay que habilitar la extensión `sqlite3` en la configuración de PHP (`php.ini`) y volver a comprobarlo. En XAMPP se puede abrir el archivo desde el panel de configuración de PHP.

## 1.4. Entrar en la carpeta del proyecto

Si has descomprimido el proyecto en el Escritorio, ejecuta:

```cmd
cd /d "%USERPROFILE%\Desktop\Proyecto final de unidad"
```

Si lo has guardado en otra ubicación, utiliza la ruta correspondiente. Puedes escribir `cd /d ` y arrastrar la carpeta principal a la ventana de CMD para introducir su ruta.

Comprueba que estás en la carpeta correcta:

```cmd
dir
```

Deberías ver las carpetas `api`, `data`, `servicios` y `util`.

## 1.5. Iniciar el servidor PHP

Ejecuta:

```cmd
php -S localhost:8000
```

Si todo está correcto, PHP mostrará un mensaje indicando que el servidor está escuchando en `http://localhost:8000`.

**No cierres esta ventana de CMD mientras utilices la aplicación.** La ventana mantiene el servidor en funcionamiento.

## 1.6. Abrir la aplicación

Abre el navegador del ordenador y entra en esta dirección:

```text
http://localhost:8000/util/index.html
```

La aplicación debería cargar y mostrar la interfaz de Voltia Bikes.

## 1.7. Detener el servidor

Cuando hayas terminado, vuelve a la ventana de CMD y pulsa:

```text
Ctrl + C
```

Esto detiene el servidor PHP.

---

# 2. Ejecución en Ubuntu en una máquina virtual

En este caso, los comandos se ejecutan dentro de la máquina virtual de Ubuntu.

## 2.1. Copiar y descomprimir el proyecto

1. Inicia la máquina virtual de Ubuntu.
2. Copia el archivo `Proyecto final de unidad zip ultimo.zip` a Ubuntu. Puedes utilizar una carpeta compartida de VirtualBox, una memoria USB o descargarlo desde donde lo hayas guardado.
3. Abre la aplicación **Terminal**.
4. Si el ZIP está en la carpeta Descargas, ejecuta:

```bash
cd ~/Descargas
```

En algunas instalaciones la carpeta puede llamarse `Downloads`:

```bash
cd ~/Downloads
```

5. Descomprime el archivo:

```bash
unzip "Proyecto final de unidad zip ultimo.zip"
```

Si el comando `unzip` no está instalado, puedes instalarlo con:

```bash
sudo apt update
sudo apt install unzip
```

Después vuelve a ejecutar el comando `unzip`.

## 2.2. Instalar PHP y SQLite

Actualiza la lista de paquetes:

```bash
sudo apt update
```

Instala PHP, el servidor integrado de PHP y la extensión SQLite:

```bash
sudo apt install php-cli php-sqlite3
```

Si Ubuntu pregunta si deseas continuar, escribe `S` y pulsa Enter.

## 2.3. Comprobar la instalación

Comprueba la versión de PHP:

```bash
php -v
```

Comprueba que SQLite está habilitado:

```bash
php -m | grep -i sqlite
```

Deben aparecer las extensiones:

```text
pdo_sqlite
sqlite3
```

Si aparece `sqlite3`, puedes continuar.

## 2.4. Entrar en la carpeta del proyecto

Si has descomprimido el ZIP en Descargas, ejecuta:

```bash
cd ~/Descargas/"Proyecto final de unidad"
```

Si tu carpeta se llama `Downloads`, utiliza:

```bash
cd ~/Downloads/"Proyecto final de unidad"
```

Comprueba que estás en la carpeta principal:

```bash
ls
```

Deberías ver:

```text
api  data  servicios  util
```

## 2.5. Iniciar el servidor PHP

Ejecuta:

```bash
php -S localhost:8000
```

La terminal mostrará que el servidor está escuchando en el puerto `8000`.

**No cierres la terminal mientras utilices la aplicación.**

## 2.6. Abrir la aplicación

Abre Firefox o el navegador instalado dentro de Ubuntu y accede a:

```text
http://localhost:8000/util/index.html
```

La aplicación debería cargarse y permitirte utilizar sus funciones.

## 2.7. Detener el servidor

Cuando termines, vuelve a la terminal donde iniciaste PHP y pulsa:

```text
Ctrl + C
```

---

# 3. Qué comprobar durante la demostración

Una vez abierta la aplicación, puedes probar estas funciones:

- Seleccionar un módulo (Ventas, RRHH, Facturación o Compras) para filtrar las entidades relacionadas; después, selecciona una entidad para ver su tabla.
- Buscar registros desde la barra superior y ajustar el ancho del menú lateral arrastrando su borde; usa el botón ☰ para contraerlo o volver a abrirlo.
- Seleccionar las entidades disponibles y consultar sus registros.
- Crear un registro nuevo.
- Editar un registro existente.
- Eliminar un registro.
- Consultar precios y salarios en euros, el peso de las bicicletas en kilogramos y su autonomía en kilómetros; las unidades se muestran también al crear o editar registros.
- Buscar y ordenar los datos de las tablas.
- Cambiar entre páginas y modificar el número de registros visibles.
- Consultar las opciones de gráficos y exportación disponibles.
- Cambiar entre el tema claro y el oscuro.

# 4. Información importante

- **No es necesario crear la base de datos desde cero.** El ZIP ya incluye `data/darkorange.db`, que contiene los datos de la aplicación.
- **No ejecutes el instalador para iniciar el proyecto.** Para la ejecución normal basta con iniciar el servidor PHP.
- Ejecuta siempre el servidor desde la carpeta principal `Proyecto final de unidad`. Si lo inicias desde otra carpeta, las rutas relativas de PHP pueden no funcionar como se espera.
- Mantén abierta la terminal del servidor mientras pruebas la aplicación.
- Si el puerto `8000` está ocupado, puedes utilizar otro, por ejemplo:

```bash
php -S localhost:8001
```

En ese caso, abre `http://localhost:8001/util/index.html`.

## Resumen rápido de comandos

### Windows

```cmd
php -v
php -m | findstr /I "sqlite"
cd /d "%USERPROFILE%\Desktop\Proyecto final de unidad"
php -S localhost:8000
```

Abrir en el navegador:

```text
http://localhost:8000/util/index.html
```

### Ubuntu

```bash
sudo apt update
sudo apt install php-cli php-sqlite3 unzip
cd ~/Descargas
unzip "Proyecto final de unidad zip ultimo.zip"
cd "Proyecto final de unidad"
php -v
php -m | grep -i sqlite
php -S localhost:8000
```

Abrir en el navegador de Ubuntu:

```text
http://localhost:8000/util/index.html
```

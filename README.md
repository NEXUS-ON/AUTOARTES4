# Auto Artes · 2.0.0 Nativo

RIF J508126700 · Un producto de **Nexus Hub**

Portal de catálogo automotriz y **Dashboard Administrativo 100 % Nativo**, independiente de plataformas de IA externas (sin redirecciones ni dependencias con `chatgpt.site`). Todos los archivos principales se encuentran ordenados directamente en la raíz del proyecto para reconocimiento inmediato en **GitHub** y despliegue directo en **GitHub Pages**, **Vercel**, **Netlify** o servidor **Node.js**.

---

## Características principales

1. **Procesamiento 100 % Nativo en el Navegador (`native-engine.js`)**
   - Funciona en cualquier alojamiento web estático (como **GitHub Pages**) sin requerir servidores externos ni conexiones a ChatGPT.
   - Persistencia local automática en `IndexedDB` / `localStorage` con verificación criptográfica nativa (`scrypt` + `PBKDF2` + `AES-256-GCM` vía Web Crypto).
   - Consulta en tiempo real de la **tasa oficial del BCV** (`ve.dolarapi.com`) con soporte para tasa manual y conservación histórica de la tasa en cada operación.
2. **Acceso universal desde cualquier lugar**
   - **Catálogo público (`index.html`)**: visible para cualquier visitante desde cualquier dispositivo, con buscador por SKU/nombre, filtros por categoría, conversión automática USD / Bs., galería de trabajos y testimonios.
   - **Panel administrativo (`admin.html` / `panel.html`)**: gestión completa de *Registro por fecha*, *Ventas y entregas*, *Compras*, *Cobros*, *Gastos*, *Tipo de cambio*, *Productos*, *Trabajos*, *Testimonios*, *Cuentas* y *Conexión*.
   - **Modo demostración interactiva (`admin.html?demo=1`)**: entorno aislado de prueba con perfiles listos (*Administración*, *Ventas* y *Caja y compras*) para evaluar el dashboard desde cualquier lugar sin afectar los datos reales.
3. **Sincronización directa con GitHub y respaldos locales**
   - Conecta directamente con `https://api.github.com` desde el panel para publicar el catálogo público (`auto-artes/catalogo.json`) y las fotografías (`auto-artes/media/`) en tu repositorio, actualizando lo que ven todos los clientes en la web.
   - Exportación e importación de **respaldo completo en `.json`** y descarga de **reportes de movimientos en `.csv`** compatible con Excel.
4. **Servidor Node.js opcional (`server.mjs`)**
   - Si deseas instalarlo en un servidor centralizado multiusuario con base de datos `SQLite` cifrada (`AES-256-GCM`), el panel detecta automáticamente el backend `/api/*` sin cambiar una sola línea de código.

---

## Estructura de archivos en la raíz (lista para GitHub)

```text
├── index.html              # Catálogo público principal de Auto Artes
├── admin.html              # Dashboard administrativo nativo
├── panel.html              # Alias compatible del dashboard administrativo
├── portal.html             # Redirección local compatible hacia index.html
├── native-engine.js        # Motor nativo de datos, autenticación, BCV, respaldos y GitHub Sync
├── panel.js                # Inicializador automático (modo nativo o servidor Node)
├── ops.js                  # Módulos operativos del dashboard y exportación CSV/JSON
├── editor.js               # Editor de productos, trabajos, testimonios y tasa de cambio
├── site.js                 # Lógica del catálogo público y carga de catálogo sincronizado
├── site.css / theme.css    # Hojas de estilo y sistema Claro / Oscuro
├── theme.js / ui.js        # Control de tema, diálogos y formato monetario USD / Bs.
├── exchange.js             # Integración y validación de tasa BCV / manual
├── business.js             # Calendario operativo (zona horaria America/Caracas)
├── publication.js          # Validación de catálogo, imágenes y testimonios
├── records.js / gallery.js # Filtros por rango de fechas y galería de trabajos
├── legal.js / legal-ui.js  # Términos, política de privacidad y seguridad
├── catalog-data.json       # Catálogo base inicial
├── acceso.json             # Verificador criptográfico scrypt de administración
├── .nojekyll               # Compatibilidad directa con GitHub Pages desde la raíz
├── server.mjs              # Servidor Node.js opcional (SQLite + AES-256-GCM)
├── repository.mjs          # Conector REST de sincronización de catálogo
├── assets/                 # Logotipo vectorial Auto Artes, Nexus Hub e imágenes WebP
├── auto-artes/
│   └── catalogo.json       # Catálogo público sincronizable en GitHub
├── manual/
│   └── index.html          # Manual ilustrado paso a paso (100 % sin conexión)
└── scripts/
    ├── native.test.mjs     # Pruebas automatizadas del motor 100 % nativo
    └── portal.test.mjs     # Pruebas automatizadas del servidor Node.js
```

---

## Cómo publicarlo gratis en GitHub Pages

1. Crea un repositorio en GitHub y sube **todos los archivos sueltos** contenidos en la raíz del ZIP.
2. En tu repositorio de GitHub ve a **Settings → Pages**.
3. En **Build and deployment**, elige **Deploy from a branch**, selecciona tu rama (`main`) y la carpeta **`/ (root)`**, y pulsa **Save**.
4. En unos segundos tendrás activos para todo el mundo:
   - **Catálogo público**: `https://tu-usuario.github.io/tu-repositorio/`
   - **Dashboard administrativo**: `https://tu-usuario.github.io/tu-repositorio/admin.html`
   - **Vista demostrativa**: `https://tu-usuario.github.io/tu-repositorio/admin.html?demo=1`
   - **Manual ilustrado**: `https://tu-usuario.github.io/tu-repositorio/manual/`

Para que los cambios de **Productos**, **Trabajos** y **Testimonios** que hagas en el panel se publiquen para todos los visitantes de GitHub Pages:
1. Entra en `admin.html` → pestaña **Conexión**.
2. Escribe `tu-usuario/tu-repositorio` y pulsa **Guardar repositorio**.
3. Crea en GitHub un *Fine-grained Personal Access Token* restringido únicamente a ese repositorio con permiso **Contents: Read and write**, pégalo en **Token personal de GitHub** y pulsa **Guardar token**.
4. Pulsa **Activar y enviar catálogo**.

---

## Cómo ejecutarlo en local

### Opción A · Con Node.js (modo demostración o servidor multiusuario)
Requiere Node.js 22.13 o superior:

```bash
npm run demo
```
Abre `http://127.0.0.1:3000/` (catálogo) o `http://127.0.0.1:3000/admin.html` (panel administrativo).

Para ejecutar las pruebas automatizadas completas (motor nativo + servidor):
```bash
npm test
```

### Opción B · Con cualquier servidor estático (modo 100 % nativo en navegador)
Puedes servir la carpeta raíz con cualquier servidor estático (`npx serve .`, `python -m http.server 8080`, Live Server de VS Code, etc.) y abrir `http://localhost:8080/` y `http://localhost:8080/admin.html`.

---

Atención de Auto Artes · [0424 163 8493](tel:+584241638493)  
Creación de portales · Nexus Hub · 0412 820 1275

***“Y todo lo que hagáis, hacedlo de corazón, como para el Señor y no para los hombres”***  
***Colosenses 3:23***

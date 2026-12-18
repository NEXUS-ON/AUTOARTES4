# Verificación de Auto Artes 2.0.0 Nativo

## Independencia total y procesamiento nativo

- **Cero dependencias con ChatGPT**: se eliminaron por completo todas las redirecciones, metadatos y enlaces hacia `chatgpt.site`, `chatgpt.com` y constructores propietarios `.openai`.
- **Estructura plana en raíz para GitHub**: todos los puntos de entrada (`index.html`, `admin.html`, `panel.html`, `.nojekyll`, `README.md`, `package.json`) y módulos están organizados directamente en la raíz, eliminando carpetas duplicadas (`clientes/` y `public/` unificados).
- **Motor nativo verificado (`npm run test:native`)**:
  - Compatibilidad criptográfica exacta de `deriveScrypt` frente a `node:crypto.scryptSync` (`N=32768, r=8, p=1, dkLen=64`).
  - Autenticación, roles (`admin`, `ventas`, `caja`), gestión de usuarios, pedidos, notas, estados, cobros parciales/totales, compras, gastos, tasas BCV/manuales, sincronización REST directa con GitHub (`auto-artes/catalogo.json` + imágenes) y exportación/importación de respaldos `.json`.
- **Servidor Node.js opcional verificado (`npm run test:server`)**:
  - Cifrado `AES-256-GCM` en SQLite, cookies seguras, aislamiento de archivos privados mediante lista blanca estricta de recursos públicos y preservación histórica de tasas de cambio.

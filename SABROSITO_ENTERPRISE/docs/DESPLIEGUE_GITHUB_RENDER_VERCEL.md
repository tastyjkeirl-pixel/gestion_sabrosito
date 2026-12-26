# Despliegue paso a paso

## GitHub
Crea un repositorio nuevo y sube el contenido de esta carpeta a la raíz. No subas `.env`, contraseñas, tokens ni respaldos con información real.

## Render
1. New + > Blueprint y selecciona el repositorio.
2. Render detecta `render.yaml`: API `sabrosito-api` y una base PostgreSQL nueva llamada `sabrosito-db-empty`. Esta base se separa de cualquier base de demostración anterior; no conectes el sistema a una base antigua si deseas comenzar vacío.
3. Introduce un valor seguro para `ADMIN_PASSWORD`.
4. Tras desplegar, abre `https://TU-SERVICIO.onrender.com/health`. Debe devolver `status: ok` y `database: connected`.
5. Copia la URL pública del servicio.

## Vercel
1. Importa el mismo repositorio.
2. Root Directory: `frontend`.
3. Framework Preset: Other; Build Command vacío; Output Directory `.`.
4. Edita `frontend/config.js` y coloca la URL exacta de Render.
5. Despliega y copia el dominio Vercel.

## CORS
En Render configura `FRONTEND_URL` con el dominio exacto de Vercel. Guarda y espera el redeploy.

## Primera sesión: instalación vacía
Inicia sesión con `ADMIN_USER` y `ADMIN_PASSWORD`. La base de datos se inicializa automáticamente con las sedes Chuquitanta y Pacífico y sin insumos, proveedores, compras, salidas, transferencias ni movimientos. No se importa automáticamente el almacenamiento local de versiones anteriores. Si deseas comenzar desde cero, no restaures ningún respaldo. Comprueba que el catálogo y los historiales aparezcan vacíos antes de registrar los datos reales.

## Verificación
Comprueba `/health`, inicia sesión, registra un insumo de prueba, cierra y vuelve a iniciar sesión y verifica que el registro persiste. Después elimina el registro de prueba si necesitas dejar la instalación totalmente vacía. Comprueba el acceso desde otro equipo.

# SABROSITO Enterprise

Sistema web de abastecimiento e inventario para Restaurante Sabrosito, preparado para GitHub + Render + Vercel.

## Arquitectura
- `frontend/`: interfaz web estática. Se publica en Vercel.
- `backend/`: API REST Node.js/Express, autenticación JWT y persistencia PostgreSQL. Se publica en Render.
- `render.yaml`: definición del servicio API y una base de datos PostgreSQL nueva y vacía en Render.
- `vercel.json`: configuración estática del frontend.
- `docs/`: arquitectura, despliegue y migración de datos.

La interfaz conserva la experiencia visual Future Ops 3.1 y la lógica funcional del sistema de origen. La instalación inicia vacía: sin insumos, proveedores, compras, salidas, transferencias ni movimientos de demostración. Se conservan únicamente las sedes Chuquitanta y Pacífico como configuración, sin existencias. PostgreSQL es la fuente de verdad y el navegador mantiene una copia local como caché.

## Despliegue resumido
1. Sube el contenido de esta carpeta a la raíz de un repositorio GitHub.
2. En Render crea un Blueprint desde ese repositorio y revisa `render.yaml`.
3. Configura `ADMIN_PASSWORD` como secreto fuerte y `FRONTEND_URL` con el dominio Vercel.
4. Despliega el backend y espera que `/health` responda `status: ok`.
5. En `frontend/config.js`, reemplaza `https://TU-SERVICIO.onrender.com` por la URL real del servicio Render.
6. En Vercel importa el mismo repositorio y configura `Root Directory: frontend`. Framework: Other; Build Command vacío; Output Directory `.`.
7. Publica Vercel y actualiza `FRONTEND_URL` en Render con el dominio real.
8. Inicia sesión con el usuario definido en `ADMIN_USER` (por defecto `admin`) y la contraseña configurada en Render.

## Variables obligatorias
`DATABASE_URL`, `JWT_SECRET`, `ADMIN_PASSWORD`; opcionales `ADMIN_USER`, `FRONTEND_URL`, `DATABASE_SSL`, `PORT`.

## Importante sobre datos anteriores
Esta edición está preparada para comenzar desde cero. No migra automáticamente datos de `localStorage` ni importa catálogos antiguos. Si necesitas conservar información de otra instalación, primero expórtala manualmente y restáurala después de verificar el nuevo despliegue. No uses un respaldo antiguo si tu intención es comenzar completamente vacío.

## Alcance técnico
Esta entrega conserva compatibilidad con la lógica original mediante un documento de estado JSON versionado en PostgreSQL y bitácora de guardados. Es una etapa de migración segura, no una normalización completa de cada entidad. Para concurrencia multiusuario intensiva y auditoría granular, la siguiente fase debe migrar entidades a tablas relacionales y ejecutar compras, salidas y transferencias mediante servicios transaccionales independientes.

# Arquitectura SABROSITO Enterprise

```text
Navegador / Vercel
  ├─ Interfaz Future Ops
  ├─ bootstrap de autenticación
  ├─ caché local de contingencia
  └─ cliente HTTP
          │ HTTPS + JWT
          ▼
Render / Node.js + Express
  ├─ middleware de seguridad, CORS y autenticación
  ├─ módulos REST: auth y state (compatibilidad)
  └─ PostgreSQL: app_state (estado JSON versionado) + audit_log
```

- `backend/src/config`: configuración y validación de entorno.
- `backend/src/database`: pool PostgreSQL y migraciones SQL.
- `backend/src/modules/auth`: login y middleware JWT.
- `backend/src/modules/state`: persistencia del estado de la aplicación.
- `frontend`: HTML, CSS, JavaScript y configuración de URL de API.

Esta entrega migra despliegue y persistencia sin reescribir de golpe el frontend heredado. Para operación multiusuario intensiva, la siguiente fase debe normalizar catálogo, sedes, proveedores, compras, detalles, salidas, transferencias y movimientos en tablas y ejecutar cada operación en transacciones PostgreSQL con control de concurrencia.


## Estado inicial
La primera instalación crea un estado vacío en PostgreSQL: sedes Chuquitanta y Pacífico, con todas las colecciones transaccionales vacías. La migración usa `ON CONFLICT DO NOTHING`, por lo que los reinicios no borran los datos existentes.

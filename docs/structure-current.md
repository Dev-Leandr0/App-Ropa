# Estructura actual del proyecto

```
.
├── docs/
│   ├── auth.md
│   └── overview.md
├── logs/
│   └── access.log
├── src/
│   ├── app.js
│   ├── server.js
│   ├── routes/
│   │   └── index.js
│   ├── shared/
│   │   ├── config/
│   │   │   ├── authConfig.js
│   │   │   └── env.js
│   │   ├── database/
│   │   │   └── Connection.js
│   │   ├── errors/
│   │   │   ├── AppError.js
│   │   │   └── validationErrors.js
│   │   ├── middleware/
│   │   │   ├── asyncHandler.js
│   │   │   ├── authMiddleware.js
│   │   │   ├── errorHandler.js
│   │   │   ├── requestId.js
│   │   │   └── validate.js
│   │   └── utils/
│   │       ├── dateUtils.js
│   │       ├── hashUtils.js
│   │       ├── logger.js
│   │       ├── responseUtils.js
│   │       └── tokenUtils.js
│   └── features/
│       ├── auth/
│       │   ├── controllers/
│       │   │   └── authController.js
│       │   ├── errors/
│       │   │   └── authErrors.js
│       │   ├── models/
│       │   │   └── User.js
│       │   ├── routes/
│       │   │   └── authRoutes.js
│       │   ├── services/
│       │   │   └── authService.js
│       │   └── validation/
│       │       └── auth.schemas.js
│       ├── audit/
│       │   ├── constants/
│       │   │   ├── auditActions.js
│       │   │   └── auditResources.js
│       │   ├── models/
│       │   │   └── AuditLog.js
│       │   └── services/
│       │       └── auditService.js
│       └── session/
│           ├── controllers/
│           │   └── sessionController.js
│           ├── errors/
│           │   └── sessionErrors.js
│           ├── models/
│           │   └── RefreshToken.js
│           ├── repositories/
│           │   └── refreshTokenRepository.js
│           ├── routes/
│           │   └── sessionRoutes.js
│           ├── services/
│           │   └── sessionService.js
│           └── validation/
│               └── session.schemas.js
├── .env
├── .gitignore
├── package.json
└── pnpm-lock.yaml
```

## Analisis de la app

- `src/server.js` es el entrypoint: conecta DB, sincroniza modelos y levanta el servidor.
- `src/app.js` configura Express, middlewares y monta rutas bajo `"/api"`.
- `src/routes/index.js` compone routers de features (`/auth`, `/sessions`).
- `src/shared/` centraliza infra compartida (config, DB, errors, middleware, utils).
- `src/features/` separa dominios: `auth`, `session`, `audit`.

## Recomendaciones de nombres y ubicacion

- `src/shared/database/Connection.js`: evaluar renombrar a `connection.js` para consistencia con el resto en camelCase.
- `src/shared/errors/AppError.js`: evaluar `appError.js` para consistencia de casing.
- `src/features/**/validation/*.schemas.js`: definir un estandar (por ejemplo `*.schema.js` o `*.schemas.js`) y aplicarlo en todas las features.
- `src/features/**/routes/*Routes.js`: si queres simplificar imports, podrias usar `routes/index.js` por feature.
- `src/routes/index.js`: si crece la composicion, considerar dividir por feature en un `src/routes/registry.js` o similar.
- `src/features/audit/`: si audit llega a necesitar endpoints, agregar `routes/` y `controllers/` para mantener simetria con otras features.
- `src/features/**/services/`: mantener plural en todas las features (ya esta bien) y evitar mezclar `service/` singular.

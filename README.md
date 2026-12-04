# ÉticaDev móvil

Primer flujo de la aplicación educativa en React Native, con Expo SDK 58 y TypeScript. Las ilustraciones de Tapi y los elementos gráficos proceden de los frames de Figma de bienvenida, inicio de sesión y registro.

## Desarrollo

Con Node.js 22.13 o posterior (Expo SDK 58) y un emulador Android configurado:

```sh
npm ci
npm run android
```

Para revisar en el navegador, ejecuta `npm start -- --web`. Para comprobar TypeScript, ejecuta `npm run typecheck`.

## Probar las vistas

En Bienvenida el único botón es **Continuar**, que abre el formulario de acceso; no existe un recorrido de demo sin credenciales. Para recorrer las pantallas de aprendizaje hay que configurar `EXPO_PUBLIC_API_URL` (ver abajo) y entrar con una cuenta de dominio ficticio admitido por el backend local.

## Conectar Android con Spring Boot

Copia `.env.example` a `.env`, define `EXPO_PUBLIC_API_URL` y reinicia Expo. Es una variable pública (no contiene secretos). El prefijo `/api/v1` se añade automáticamente si no lo escribes.

- **Local** (backend con perfil `local` en `localhost:8080`): `EXPO_PUBLIC_API_URL=http://10.0.2.2:8080/api/v1`. En navegador se traduce solo a `localhost`. El backend local solo acepta correos de dominios ficticios (`@ejemplo.com`, `@example.com`, `@ficticio.com`, `@demo.local`, `@test.local`) y necesita los documentos demo sembrados (`scripts/seed-legal-demo.sql` del repositorio backend: TERMS `00000000-0000-4000-8000-000000000080`, PRIVACY_NOTICE `...90`).
- **Producción**: `EXPO_PUBLIC_API_URL=https://eticadev-backend-production.up.railway.app/api/v1` (URL ya desplegada en Railway). Railway puede dejar el servicio dormido; el primer request lo despierta. Solo se permite `http` en localhost/emulador; cualquier otro host exige `https`.

El backend implementa las 38 operaciones del contrato `docs/db/openapi.yaml`. Este frontend conecta acceso, legal, resumen, catálogo de niveles/lecciones, intro del desafío de nivel, perfil, progreso, energía, insignias, consentimientos, ARCO y evaluaciones (preparar sesión, revelado en vivo del ahorcado y envío de respuestas). El generador de actividades del backend puede responder `503` fuera del perfil local.

| Acción | Solicitud | Comportamiento esperado |
| --- | --- | --- |
| Abrir registro | GET /legal/documents/current?type=TERMS y PRIVACY_NOTICE | Se muestran los textos publicados; sin ellos no se envía el registro. Si el documento está marcado `DEMO`, se indica en pantalla. |
| Crear cuenta | POST /auth/register | Envía únicamente los campos del contrato y los IDs de las versiones leídas. Devuelve el usuario, **sin token**: vuelve al login. |
| Iniciar sesión | POST /auth/login | Guarda el access token (15 min) en memoria y el refresh token (7 días) en almacenamiento seguro. |
| Renovar sesión | POST /auth/refresh | Ante un 401 se renueva una sola vez y se repite la petición; al reiniciar la app se recupera el refresh guardado. |
| Ver resumen | GET /home | Muestra nombre, energía, XP, progreso, próxima lección e insignias calculadas por el servidor. |
| Niveles y lecciones | GET /levels, GET /levels/{id}, GET /lessons/{id}, GET /app/rules | El catálogo y los textos de las tres pantallas de contenido vienen de la API; los bloqueos los decide el servidor. |
| Perfil y progreso | GET /users/me, PATCH /users/me, PUT /users/me/password, POST /users/me/deletion-request, GET /users/me/progress | Nombre y contraseña editables con verificación; la baja envía `Idempotency-Key`. |
| Insignias | GET /badges, GET /badges/{id} | Estado obtenido/bloqueado y condición de desbloqueo según el servidor. |
| Salir | POST /auth/logout | Revoca la sesión en el backend y borra el refresh token local; vuelve a Bienvenida. |

El cliente no calcula XP, energía, desbloqueos ni resultados: refleja la respuesta de la API. Si la API no está configurada o no responde, la app no permite iniciar sesión y las pantallas muestran estados de carga o error; nunca inventan cifras ni simulan una sesión real. En `prod`, `/auth/register` y los documentos legales responden `503 LEGAL_NOT_PUBLISHED` mientras no se aprueben los textos y se configuren las variables legales; evaluaciones y juegos responden `503 GENERATION_UNAVAILABLE` sin el adaptador de Groq. El contrato no admite campos extra en las peticiones, por lo que el cliente envía exactamente los definidos. El cliente web de producción previsto usa un BFF independiente.

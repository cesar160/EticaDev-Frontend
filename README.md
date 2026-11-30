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

En Bienvenida, **Explorar demo sin cuenta** abre las pantallas de aprendizaje con datos de muestra. Este recorrido no envía respuestas, genera XP ni modifica cuentas. **Continuar** abre el formulario de acceso.

## Conectar Android con Spring Boot

Copia `.env.example` a `.env`, configura `EXPO_PUBLIC_API_URL` con la URL HTTPS de tu backend incluyendo `/api/v1` y reinicia Expo. Esta variable es pública. La integración sigue el contrato propuesto ÉticaDev OpenAPI v1.

| Acción | Solicitud | Comportamiento esperado |
| --- | --- | --- |
| Abrir registro | GET /legal/documents/current?type=TERMS y PRIVACY_NOTICE | El usuario puede leer ambas versiones publicadas. Sin ellas, no se envía el registro. |
| Crear cuenta | POST /auth/register | Envía los IDs de ambas versiones y, tras el alta, vuelve al login. |
| Iniciar sesión | POST /auth/login | Abre el resumen de la cuenta con el token de acceso en memoria. |
| Ver resumen | GET /home | Presenta nombre, energía, XP, lecciones completadas, próxima lección e insignias del servidor. |
| Salir | POST /auth/logout | Revoca la sesión y vuelve a Bienvenida. |

Esta primera integración requiere volver a identificarse al reiniciar la aplicación o al expirar el token. Para el despliegue faltan la renovación de sesión y las integraciones de catálogo, evaluación, juegos y gestión del perfil. El cliente web de producción previsto en el contrato usa un BFF independiente.

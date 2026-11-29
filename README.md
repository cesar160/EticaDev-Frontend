# ÉticaDev móvil

Primer flujo de la aplicación educativa en React Native, con Expo SDK 58 y TypeScript. Las ilustraciones de Tapi y los elementos gráficos proceden de los frames de Figma de bienvenida, inicio de sesión y registro.

## Desarrollo

Con Node.js 22.13 o posterior (Expo SDK 58) y un emulador Android configurado:

```sh
npm ci
npm run android
```

Para revisar en el navegador, ejecuta `npm start -- --web`. Para comprobar TypeScript, ejecuta `npm run typecheck`.

## Recorrido

Pulsa **Continuar** para abrir el inicio de sesión y **Crear cuenta** para ver el registro. El registro permite leer los dos borradores del prototipo y valida los datos localmente. El botón Atrás de Android permite regresar. Esta entrega no solicita servicios remotos, guarda credenciales ni crea sesiones o cuentas.

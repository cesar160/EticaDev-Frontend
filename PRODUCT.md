# Product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Stack

React Native con Expo SDK ~54, React Native 0.81, React 19 y TypeScript ~5.9. Navegación propuesta: React Navigation (native-stack + bottom-tabs), de forma gradual. La app consume únicamente la API REST de Spring Boot.

## Users

Usuario final adulto, 18 años o más. No existen roles de profesor ni administrador en el alcance v1.

## Product Purpose

Aplicación educativa gratuita y sin anuncios sobre ética y legislación en TI. El usuario avanza por cuatro niveles y dieciséis lecciones, aprueba actividades y desafíos, gana experiencia e insignias y repasa con juegos. El éxito es completar el recorrido respetando las reglas educativas y de privacidad.

## Positioning

Un único catálogo educativo versionado servido por backend para Android y Web, con calificación, energía y recompensas decididas siempre en el servidor. Groq solo genera variantes de actividades a partir de contenido aprobado, sin datos personales ni poder de calificación.

## Operating Context

- Cuatro niveles con cuatro lecciones cada uno; tres pantallas de contenido por lección; desbloqueo secuencial confirmado por backend.
- Actividad final de 5 preguntas (aprueba con 4) y desafío de nivel de 8 (aprueba con 6), con reintentos ilimitados.
- Energía máxima 4, una barra cada 6 horas calculada por servidor; fallar una evaluación cuesta 1; aprobar no. Los juegos de repaso no consumen energía.
- XP: 100 por primera aprobación de lección, 200 por primer desafío, 20 por primera victoria de cada combinación juego-ámbito. Sin pagos duplicados.
- Diez insignias; el Home muestra las tres obtenidas más recientemente.
- Perfil: solo nombre y contraseña con verificación de la actual. Correo y edad no editables en v1; rectificación por canal ARCO.
- Sin recuperación de contraseña, rachas, anuncios, iOS, tablet ni endpoints administrativos públicos.
- Fuentes de verdad: reglas confirmadas, OpenAPI y contenido educativo v1 del kit; las migraciones ejecutadas en backend son la verdad del estado implementado.

## Capabilities and Constraints

- Android consume solo HTTPS de Spring Boot: nunca PostgreSQL ni Groq directamente.
- El cliente no calcula XP, energía, desbloqueos ni resultados oficiales; refleja la respuesta de la API.
- No inventar endpoints, campos ni datos persistentes. Si el backend no está operativo, los estados se identifican como demo y no se simulan sesiones reales.
- No exponer respuestas correctas antes de evaluar, secretos ni datos personales.
- **Decisión del usuario (2026-11-28):** las vistas actuales de `feature/vistas-acceso` se consideran incorrectas y se reescriben desde Figma. Esto sustituye deliberadamente la regla del kit de "preservar el arte de acceso existente". La rama antigua se conserva solo como referencia histórica.
- **Decisión del usuario (2026-11-28):** para la mascota se usan únicamente las 12 expresiones del kit, sin reutilizar los tres PNG antiguos de acceso.
- Flujo de trabajo: una rama `feature/*` por vista, PR a `main`, merge y nueva rama desde el `main` actualizado.

## Brand Commitments

- Nombre: ÉticaDev, con logotipo de libro y wordmark verde.
- Mascota: Tapi, personaje marrón con sudadera verde; doce expresiones transparentes del kit (`saludando`, `neutro`, `explicando`, `feliz`, `pensando`, `animo`, `cansado`, `durmiendo`, `logro`, `insignia`, `bloqueado`, `sin_conexion`).
- Tipografía Inter en los prototipos actuales.
- **Las capturas en `Figma eticadev/` son la referencia visual definitiva**: cada vista debe coincidir con su frame, incluidos textos literales.

## Evidence on Hand

- `EticaDev_Kit_Integrante_1_Android_PostgreSQL_v2/README_INICIO.md`, `00_COMPARTIDO/REGLAS_CONFIRMADAS.md`, `PROJECT.md`, `ARQUITECTURA.md` y `MATRIZ_VISTAS_API.md`.
- `EticaDev_Kit_Integrante_1_Android_PostgreSQL_v2/00_COMPARTIDO/contratos/openapi.yaml` (contrato de diseño, no endpoints implementados).
- `EticaDev_Kit_Integrante_1_Android_PostgreSQL_v2/01_FRONTEND_ANDROID/` (arquitectura, navegación, tareas, guía de Tapi y ejemplos TSX).
- `Figma eticadev/` con capturas de todas las vistas.
- Repositorio `cesar160/EticaDev-Frontend`: `main` contiene solo README; `feature/vistas-acceso` contiene el prototipo de acceso que se va a reescribir.
- Ausencias que no deben inventarse: backend operativo, textos legales definitivos, identidad del responsable, APK publicado y aprobación docente/vigencia normativa del contenido.

## Product Principles

1. El backend es la única fuente de progreso y recompensas.
2. El diseño de Figma manda; el prototipo anterior es evidencia, no autoridad.
3. Cada pantalla se implementa de forma incremental y verificable, con CI viejo intacto hasta su reemplazo comprobado.
4. La mascota comunica estado, nunca sustituye textos ni controles.
5. Nada de secretos, datos personales ni lógica de negocio en el cliente.

## Accessibility & Inclusion

Etiquetas accesibles, contraste revisado, controles táctiles adecuados, mensajes de error visibles sin depender solo del color y respeto a la preferencia de movimiento reducido si se añaden animaciones. Sin iOS ni tablet en v1.

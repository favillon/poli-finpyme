# FinPyme · Frontend (SPA con arquitectura Flux)

Aplicación de una sola página (SPA) construida con **Vue 3 + Vite**, que implementa
el flujo unidireccional descrito en la Entrega II:

```
Vistas → Actions → Pinia Store → Servicios API → API REST
```

El estado global vive únicamente en los stores de Pinia. Las vistas no mutan el
estado: lo leen y despachan acciones. No se usa un `Dispatcher` explícito porque
Pinia cumple ese rol (Flux-inspired, igual que Redux con Vue).

## Requisitos

- Node.js 18 o superior (probado con Node 24)
- npm 9 o superior

## Instalación

```bash
npm install
```

## Ejecutar en desarrollo

```bash
npm run dev
```

Abre <http://localhost:5173>. La ruta `/` es la página de inicio (login).

## Credenciales de la demo

No hay backend real: el mock acepta cualquier correo válido y cualquier
contraseña de 6+ caracteres. El código 2FA es siempre **123456** y se muestra
en pantalla al solicitarse.

## Rutas

| Ruta | Vista |
|---|---|
| `/` | Login + verificación 2FA |
| `/login` | Redirige a `/` |
| `/registro` | Registro empresarial (5 pasos visuales) |
| `/solicitud` | Estado de la solicitud (requiere empresa verificada) |

## Build de producción

```bash
npm run build     # genera dist/
npm run preview   # sirve dist/ localmente
```

> **Despliegue:** la app usa `createWebHistory`, así que el hosting debe
> devolver `index.html` ante rutas desconocidas. En S3 + CloudFront hay que
> configurar la *custom error response* de 403/404 → `/index.html`, o recargar
> `/solicitud` dará 404.

## Flujo de la demo

1. `/` (inicio): el usuario ingresa correo y contraseña; al salir del campo de
   contraseña con credenciales válidas se despacha `solicitarCodigo` al store de
   sesión (mock: 700 ms) y se habilita el OTP.
2. Con el código `123456`, `verificarCodigo` autentica la sesión y navega a
   `/solicitud`. Un código incorrecto muestra el error del servicio sin
   autenticar (el store no se modifica).
3. `/registro` muestra el formulario institucional (hero, stepper y sidebar).
   Al enviar, la vista despacha `registrarEmpresa` al store de empresa; el
   store llama a `empresaApi`, guarda la respuesta y pasa a `En verificación`.
4. El formulario se sustituye por el panel de éxito con los datos del store.
   **Simular verificación (demo)** ejecuta `setVerificada()` y navega a
   `/solicitud` (en producción ese cambio lo haría el backend).
5. La guardia global de `src/app/router.js` bloquea `/solicitud` si la empresa
   no está verificada y redirige a `/`.
6. `/solicitud` muestra el estado del store de solicitud; el botón
   **Enviar solicitud** demuestra la reactividad.

### Validación

Los mensajes y bordes rojos aparecen al salir del campo (`blur`) o al intentar
enviar. Al enviar con errores, el foco salta al primer campo inválido.

| Campo | Regla |
|---|---|
| Nombre del representante | ≥ 3 caracteres |
| Documento | 6–12 dígitos |
| NIT | `900.123.456-7` |
| Razón social | ≥ 3 caracteres |
| Correo | formato válido |
| Celular | 10 dígitos, inicia en 3 |
| Contraseña | 8+, una mayúscula, número o símbolo |
| Consentimiento | obligatorio |

## Estructura

```
src/
├── main.js                          # createApp + Pinia + Router
├── App.vue                          # shell: topbar, RouterView, footer
├── style.css                        # tokens de diseño y componentes
├── app/
│   └── router.js                    # rutas + guardia global
├── components/
│   ├── AppTopbar.vue
│   ├── AppFooter.vue
│   ├── AppStepper.vue
│   ├── CampoFormulario.vue
│   ├── CodigoOtp.vue                # 6 dígitos con autofoco y pegado
│   ├── PanelInstitucional.vue       # panel navy del login
│   ├── Icono.vue / iconos.js        # SVG inline, sin dependencias
│   ├── TarjetaBeneficios.vue
│   ├── TarjetaTestimonio.vue
│   └── TarjetaSeguridad.vue
├── composables/
│   ├── useValidacionRegistro.js     # reglas + estado "touched"
│   └── useValidacionLogin.js
└── dominios/
    ├── sesion/
    │   ├── api.js                   # mock de OTP y login
    │   ├── store.js                 # useSesionStore
    │   └── views/
    │       └── LoginView.vue
    ├── empresa/
    │   ├── api.js                   # axios + mock
    │   ├── store.js                 # useEmpresaStore
    │   └── views/
    │       └── RegistroView.vue
    └── solicitud/
        ├── store.js                 # useSolicitudStore
        └── components/
            └── EstadoSolicitud.vue
```

## Backend

La URL se toma de `.env`:

```env
VITE_API_URL=http://localhost:8000
VITE_USE_MOCK=true
```

- `VITE_USE_MOCK=true` → `api.js` responde un mock en memoria (no requiere backend).
- `VITE_USE_MOCK=false` → `POST {VITE_API_URL}/empresas` con todo el payload.

La contraseña viaja al backend pero **nunca** se devuelve ni se guarda en el
store: `api.js` la descarta de la respuesta.

Recuerda reiniciar `npm run dev` después de cambiar `.env`.

## Capturas

- `docs/login-desktop.png`
- `docs/login-2fa.png`
- `docs/login-movil.png`
- `docs/rediseno-desktop.png`
- `docs/rediseno-errores.png`
- `docs/rediseno-exito.png`
- `docs/rediseno-movil.png`
- `docs/rediseno-solicitud.png`

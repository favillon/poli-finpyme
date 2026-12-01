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
| `/inicio` | Resumen general de la cuenta (requiere sesión) |
| `/creditos` | Portafolio de obligaciones, amortización y certificados |
| `/pagos` | Gestión de pagos PSE y conciliación fiscal |
| `/documentos` | Documentos y datos de la empresa |
| `/solicitud` | Solicitud de crédito, paso 2: monto y plazo |
| `/solicitud/estado` | Estado de la solicitud radicada |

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
2. Con el código `123456`, `verificarCodigo` autentica la sesión y navega al
   resumen de cuenta en `/inicio`. Un código incorrecto muestra el error del
   servicio sin autenticar (el store no se modifica).
3. `/inicio` compone el panel desde `useCuentaStore`: encabezado de empresa,
   tres tarjetas (vencimiento, saldo capital, cupo pre-aprobado), solicitud en
   trámite con stepper, módulo contable y canales de pago. Las acciones
   (`pagarCuota`, `simularDesembolso`, `descargarCertificado`) mutan el store y
   la vista se re-renderiza.
4. `/registro` muestra el formulario institucional (hero, stepper y sidebar).
   Al enviar, la vista despacha `registrarEmpresa` al store de empresa; el
   store llama a `empresaApi`, guarda la respuesta y pasa a `En verificación`.
5. El formulario se sustituye por el panel de éxito con los datos del store.
   **Simular verificación (demo)** ejecuta `setVerificada()` y navega al
   resumen de cuenta (en producción ese cambio lo haría el backend).
6. La guardia global de `src/app/router.js` exige sesión para el layout privado
   y empresa verificada para `/solicitud` y `/solicitud/estado`.
7. `/solicitud` es el paso 2 del wizard. Cada selección de monto, plazo o destino
   despacha una acción al store; `proyeccion` (getter) recalcula la cuota con
   sistema francés + FODAGPY y la vista se actualiza. **Continuar a Documentos**
   ejecuta `enviarSolicitud()` y navega a `/solicitud/estado`, donde el badge
   pasa a `Enviada`: el mismo store alimenta ambas vistas.
8. `/creditos` genera la tabla de amortización desde `useCreditoStore`
   (`cuotasPagadas` → estado de cada fila). **Pagar cuota** incrementa el
   contador y el saldo, el avance y la fila pendiente se recalculan solos.
9. `/pagos` liquida la cuota pendiente del **mismo** `useCreditoStore`. Al
   confirmar el débito PSE, `usePagoStore` llama a `credito.pagarCuota()`, de modo
   que la liquidación, el historial de facturas y `/creditos` se actualizan a la
   vez.
10. `/creditos` tiene tres pestañas con contenido real: crédito activo,
    estudio (cronograma del comité) e historial de obligaciones cerradas.
11. `/documentos` reúne los datos de la empresa, el expediente y el
    representante legal. Es accesible desde el sidebar y desde el menú de
    usuario.
12. **Sesión persistente**: `src/app/persistencia.js` guarda `sesion` y
    `empresa` en `sessionStorage`, así una recarga no expulsa al usuario. El
    menú de usuario (avatar) permite cerrar sesión y limpiar el estado.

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
│   ├── router.js                    # rutas + guardia global
│   └── persistencia.js              # sesión en sessionStorage
├── layouts/
│   ├── PublicLayout.vue             # topbar pública + footer
│   └── AppLayout.vue                # sidebar + topbar de cuenta
├── components/
│   ├── AppTopbar.vue
│   ├── AppFooter.vue
│   ├── AppStepper.vue
│   ├── AppSidebar.vue
│   ├── TopbarCuenta.vue
│   ├── CampoFormulario.vue
│   ├── CodigoOtp.vue                # 6 dígitos con autofoco y pegado
│   ├── PanelInstitucional.vue       # panel navy del login
│   ├── EncabezadoEmpresa.vue
│   ├── TarjetasResumen.vue
│   ├── SolicitudTramite.vue
│   ├── ModuloContable.vue
│   ├── CanalesPago.vue
│   ├── ProyeccionCuota.vue          # panel navy de la simulación
│   ├── TarjetaCreditoActivo.vue
│   ├── TablaAmortizacion.vue
│   ├── PanelEstudioCredito.vue
│   ├── LiquidacionCartera.vue
│   ├── SeleccionRecaudo.vue
│   ├── PanelFiscal.vue
│   ├── PanelAsesoria.vue
│   ├── DetalleEstudio.vue
│   ├── HistorialCreditos.vue
│   ├── Icono.vue / iconos.js        # SVG inline, sin dependencias
│   ├── TarjetaBeneficios.vue
│   ├── TarjetaTestimonio.vue
│   └── TarjetaSeguridad.vue
├── composables/
│   ├── useValidacionRegistro.js     # reglas + estado "touched"
│   └── useValidacionLogin.js
├── utils/
│   └── formato.js                   # moneda COP y porcentajes
└── dominios/
    ├── sesion/
    │   ├── api.js                   # mock de OTP y login
    │   ├── store.js                 # useSesionStore
    │   └── views/
    │       └── LoginView.vue
    ├── cuenta/
    │   ├── store.js                 # useCuentaStore (resumen de cuenta)
    │   └── views/
    │       ├── InicioView.vue
    │       └── DocumentosView.vue
    ├── credito/
    │   ├── store.js                 # useCreditoStore (amortización)
    │   └── views/
    │       └── CreditosView.vue
    ├── pagos/
    │   ├── store.js                 # usePagoStore (PSE + certificado)
    │   └── views/
    │       └── PagosPseView.vue
    ├── empresa/
    │   ├── api.js                   # axios + mock
    │   ├── store.js                 # useEmpresaStore
    │   └── views/
    │       └── RegistroView.vue
    └── solicitud/
        ├── store.js                 # useSolicitudStore (wizard + simulación)
        ├── views/
        │   └── SolicitudCreditoView.vue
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
- `docs/inicio-desktop.png`
- `docs/inicio-movil.png`
- `docs/credito-desktop.png`
- `docs/credito-movil.png`
- `docs/credito-estado.png`
- `docs/creditos-desktop.png`
- `docs/creditos-movil.png`
- `docs/pagos-desktop.png`
- `docs/pagos-movil.png`
- `docs/pagos-comprobante.png`
- `docs/documentos-desktop.png`
- `docs/documentos-movil.png`
- `docs/creditos-estudio.png`
- `docs/menu-usuario.png`
- `docs/rediseno-desktop.png`
- `docs/rediseno-errores.png`
- `docs/rediseno-exito.png`
- `docs/rediseno-movil.png`
- `docs/rediseno-solicitud.png`

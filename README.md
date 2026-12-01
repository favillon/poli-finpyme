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
| `/perfil` | Edición del perfil y preferencias |
| `/solicitud` | Redirige al paso 1 del wizard |
| `/solicitud/negocio` | Paso 1: perfil del negocio |
| `/solicitud/monto` | Paso 2: monto y plazo |
| `/solicitud/documentos` | Paso 3: documentación de soporte |
| `/solicitud/firma` | Paso 4: confirmación y firma |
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
7. El wizard de `/solicitud` tiene cuatro pasos con navegación real:
   1. **Negocio**: actividad, ciudad, indicadores y margen calculado.
   2. **Monto y plazo**: cada selección despacha una acción; `proyeccion`
      recalcula la cuota con sistema francés + FODAGPY.
   3. **Documentación**: el botón de avance se habilita solo cuando están los
      cuatro documentos obligatorios.
   4. **Confirmación y firma**: resumen, declaración y firma con el nombre.
   **Firmar y radicar** ejecuta `enviarSolicitud()` y navega a
   `/solicitud/estado`, donde el badge pasa a `Enviada` y el banner del resumen
   de cuenta se actualiza con el monto, plazo y destino elegidos.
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
13. **Pagos**: antes de cualquier operación se abre un modal de confirmación.
    PSE debita y avanza la cuota; transferencia ACH y corresponsal generan una
    instrucción/referencia y dejan la cuota pendiente hasta la confirmación
    bancaria.
14. **Descargas reales**: los certificados, comprobantes y la amortización se
    generan en el navegador (PDF 1.4, CSV y XML) sin backend ni dependencias.
15. **Búsqueda global** en la barra superior, **notificaciones** con contador
    de no leídas y **expiración de sesión a los 15 minutos** de inactividad
    (`composables/useInactividad.js`).
16. `/perfil` permite editar los datos del representante, de la empresa y las
    preferencias de notificación. `useCuentaStore.actualizarPerfil()` valida,
    recalcula las iniciales del avatar y se propaga al sidebar, al topbar y a
    `/documentos`. El NIT queda en solo lectura para no romper la verificación.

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
│   ├── CabeceraSolicitud.vue        # encabezado + stepper del wizard
│   ├── BarraWizard.vue              # barra de acciones compartida
│   ├── AppBusqueda.vue
│   ├── ModalConfirmacion.vue
│   ├── Icono.vue / iconos.js        # SVG inline, sin dependencias
│   ├── TarjetaBeneficios.vue
│   ├── TarjetaTestimonio.vue
│   └── TarjetaSeguridad.vue
├── composables/
│   ├── useValidacionRegistro.js     # reglas + estado "touched"
│   ├── useValidacionLogin.js
│   └── useInactividad.js            # expiración de sesión
├── utils/
│   ├── formato.js                   # moneda COP y porcentajes
│   └── descargas.js                 # PDF, CSV y XML en el navegador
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
    │       ├── DocumentosView.vue
    │       └── PerfilView.vue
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
        │   ├── NegocioView.vue
        │   ├── SolicitudCreditoView.vue
        │   ├── DocumentosSolicitudView.vue
        │   └── FirmaView.vue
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
- `docs/wizard-paso1.png`
- `docs/wizard-paso2.png`
- `docs/wizard-paso3.png`
- `docs/wizard-paso4.png`
- `docs/wizard-movil-paso1.png`
- `docs/wizard-movil-paso3.png`
- `docs/wizard-movil-paso4.png`
- `docs/pago-confirmacion.png`
- `docs/pago-comprobante.png`
- `docs/pago-transferencia.png`
- `docs/notificaciones.png`
- `docs/busqueda.png`
- `docs/sesion-expirada.png`
- `docs/movil-notificaciones.png`
- `docs/movil-confirmacion.png`
- `docs/perfil-lectura.png`
- `docs/perfil-edicion.png`
- `docs/perfil-guardado.png`
- `docs/perfil-errores.png`
- `docs/perfil-movil.png`
- `docs/perfil-movil-edicion.png`
- `docs/rediseno-desktop.png`
- `docs/rediseno-errores.png`
- `docs/rediseno-exito.png`
- `docs/rediseno-movil.png`
- `docs/rediseno-solicitud.png`

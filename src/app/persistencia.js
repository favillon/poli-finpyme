/*
Persistencia mínima de la demo: guarda sesión y empresa en sessionStorage para
que una recarga no expulse al usuario. Al cerrar el navegador se limpia.
*/

const PREFIJO = 'finpyme:'
const PERSISTIDOS = ['sesion', 'empresa']

export function persistenciaDemo({ store }) {
  if (!PERSISTIDOS.includes(store.$id)) return

  const clave = PREFIJO + store.$id

  try {
    const guardado = sessionStorage.getItem(clave)

    if (guardado) store.$patch(JSON.parse(guardado))
  } catch {
    sessionStorage.removeItem(clave)
  }

  store.$subscribe(
    (_mutacion, estado) => {
      try {
        sessionStorage.setItem(clave, JSON.stringify(estado))
      } catch {
        /* almacenamiento lleno o bloqueado: la demo sigue en memoria */
      }
    },
    { detached: true }
  )
}

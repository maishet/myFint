// Carga Google Maps una sola vez, la primera vez que hace falta (un mapa o una dirección).
let loading = null

export function loadGoogleMaps() {
  loading ??= new Promise((resolve, reject) => {
    const params = new URLSearchParams({
      key: process.env.EXPO_PUBLIC_GOOGLE_MAPS_WEB_KEY ?? '',
      v: 'quarterly',
      loading: 'async',
      libraries: 'geocoding',
      callback: '__fintMapsReady',
    })
    window.__fintMapsReady = () => resolve(window.google.maps)
    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?${params}`
    script.onerror = () => {
      // Sin conexión: el próximo intento vuelve a pedirlo.
      loading = null
      script.remove()
      reject(new Error('google_maps_unavailable'))
    }
    document.head.appendChild(script)
  })
  return loading
}

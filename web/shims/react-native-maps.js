// `react-native-maps` en web: la parte que usa la app (`MapView`), hecha con Google Maps para navegadores.
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { StyleSheet, View } from 'react-native'
import { loadGoogleMaps } from './googleMaps'

export const PROVIDER_GOOGLE = 'google'

// Cuánto del mapa tiene que verse para crearlo. Con 0 bastaría tocar el borde, y así queda una hoja cerrada.
const VISIBLE = 0.05

// La misma cuenta que `regionFor`: una región de `360 / 2^zoom` grados.
const zoomFor = (region) => Math.log2(360 / region.longitudeDelta)

function regionOf(map) {
  const center = map.getCenter()
  const delta = 360 / 2 ** map.getZoom()
  return { latitude: center.lat(), longitude: center.lng(), latitudeDelta: delta, longitudeDelta: delta }
}

const MapView = forwardRef(function MapView(props, ref) {
  const { style, initialRegion, userInterfaceStyle, scrollEnabled = true, zoomEnabled = true, accessibilityLabel } = props
  const frame = useRef(null)
  const map = useRef(null)
  // Si lo último que movió el mapa fue la persona o la app: Google no lo dice.
  const gesture = useRef(false)
  const panning = useRef(false)
  const latest = useRef(props)
  latest.current = props

  useImperativeHandle(ref, () => ({
    animateToRegion(region, duration = 500) {
      const target = map.current
      if (!target) return
      gesture.current = false
      const center = { lat: region.latitude, lng: region.longitude }
      const zoom = zoomFor(region)
      const before = target.getCenter()
      const near = (a, b) => Math.abs(a - b) < 1e-7
      const moves = !near(before.lat(), center.lat) || !near(before.lng(), center.lng)
      if (moves && duration > 0 && near(target.getZoom(), zoom)) {
        panning.current = true
        target.panTo(center)
        return
      }
      target.moveCamera({ center, zoom })
      latest.current.onRegionChangeComplete?.(region, { isGesture: false })
    },
  }))

  useEffect(() => {
    const host = frame.current
    let disposed = false
    let listeners = []

    const create = async () => {
      const maps = await loadGoogleMaps()
      if (disposed) return
      const canvas = document.createElement('div')
      canvas.style.cssText = 'position:absolute;inset:0'
      host.appendChild(canvas)
      const { latitude, longitude } = initialRegion
      const created = new maps.Map(canvas, {
        center: { lat: latitude, lng: longitude },
        zoom: zoomFor(initialRegion),
        colorScheme: userInterfaceStyle === 'dark' ? 'DARK' : 'LIGHT',
        gestureHandling: scrollEnabled ? 'greedy' : 'none',
        disableDoubleClickZoom: !zoomEnabled,
        keyboardShortcuts: scrollEnabled,
        disableDefaultUI: true,
        clickableIcons: false,
      })
      map.current = created
      // "idle" espera a que carguen todas las imágenes: con conexión lenta llegaría después del primer arrastre, y ese
      // arrastre se confundiría con la carga. Por eso el mapa está listo apenas tiene medidas.
      const first = created.addListener('bounds_changed', () => {
        first.remove()
        latest.current.onRegionChangeComplete?.(regionOf(created), { isGesture: false })
        latest.current.onMapReady?.()
      })
      listeners = [
        first,
        created.addListener('center_changed', () => {
          if (gesture.current) latest.current.onRegionChange?.(regionOf(created), { isGesture: true })
        }),
        created.addListener('idle', () => {
          const isGesture = gesture.current
          // Ni la persona ni la app lo movieron: es la carga o un cambio de tamaño.
          if (!isGesture && !panning.current) return
          gesture.current = false
          panning.current = false
          latest.current.onRegionChangeComplete?.(regionOf(created), { isGesture })
        }),
      ]
    }

    // Google cobra por mapa creado: el de una hoja cerrada no se crea hasta que se ve.
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.intersectionRatio >= VISIBLE)) return
      observer.disconnect()
      create().catch((error) => console.warn('[My Fint Maps]', error.message))
    }, { threshold: VISIBLE })
    observer.observe(host)

    const byPerson = () => {
      gesture.current = true
    }
    const events = ['pointerdown', 'touchstart', 'wheel', 'keydown']
    for (const event of events) host.addEventListener(event, byPerson, { capture: true, passive: true })

    return () => {
      disposed = true
      observer.disconnect()
      for (const event of events) host.removeEventListener(event, byPerson, { capture: true })
      for (const listener of listeners) listener.remove()
      map.current = null
      host.replaceChildren()
    }
    // Como en el teléfono, estas opciones solo cuentan al crear el mapa: para cambiarlas se le pone otra `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <View ref={frame} style={[styles.frame, style]} aria-label={accessibilityLabel} role={accessibilityLabel ? 'region' : undefined} />
})

const styles = StyleSheet.create({ frame: { overflow: 'hidden' } })

export default MapView

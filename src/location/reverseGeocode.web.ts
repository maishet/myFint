import { loadGoogleMaps } from '../../web/shims/googleMaps'
import i18n from '../i18n'
import { placeFromGoogle, type GeocodedPlace, type GoogleGeocodeResult } from './places'

/** Los navegadores no traen geocodificador: la dirección la da Google. */
export async function reverseGeocodePoint(latitude: number, longitude: number): Promise<GeocodedPlace | null> {
  const maps = await loadGoogleMaps()
  const { results } = await new maps.Geocoder().geocode({ location: { lat: latitude, lng: longitude }, language: i18n.resolvedLanguage ?? 'es' })
  return placeFromGoogle(results as GoogleGeocodeResult[])
}

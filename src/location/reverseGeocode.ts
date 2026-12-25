import type { GeocodedPlace } from './places'

/** La dirección de un punto, con el geocodificador del teléfono. */
export async function reverseGeocodePoint(latitude: number, longitude: number): Promise<GeocodedPlace | null> {
  const { reverseGeocodeAsync } = await import('expo-location')
  const [place] = await reverseGeocodeAsync({ latitude, longitude })
  return place ?? null
}

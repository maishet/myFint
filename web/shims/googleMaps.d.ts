interface GoogleMaps {
  Geocoder: new () => {
    geocode(request: { location: { lat: number; lng: number }; language: string }): Promise<{ results: unknown[] }>
  }
}
export function loadGoogleMaps(): Promise<GoogleMaps>

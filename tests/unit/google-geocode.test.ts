import { describe, expect, test } from "bun:test";
import { addressParts, formatAddress, locationLines, placeFromGoogle, type GoogleGeocodeResult } from "../../src/location/places";

const component = (long_name: string, ...types: string[]) => ({ long_name, types });
const plusCode: GoogleGeocodeResult = { types: ["plus_code"], formatted_address: "W2XJ+8Q Lima", address_components: [component("W2XJ+8Q", "plus_code")] };

describe("la dirección de Google en la versión web", () => {
  test("calle con número, urbanización y distrito", () => {
    const place = placeFromGoogle([
      plusCode,
      {
        types: ["street_address"],
        formatted_address: "Av. Grau 450, Barranco 15063, Perú",
        address_components: [component("450", "street_number"), component("Avenida Grau", "route"), component("Barranco", "locality", "political"), component("Provincia de Lima", "administrative_area_level_1")],
      },
    ])!;
    expect(formatAddress(place)).toBe("Avenida Grau 450, Barranco");
    expect(addressParts(place)).toEqual({ primary: "Avenida Grau 450", secondary: null, tertiary: "Barranco · Provincia de Lima" });
  });

  test("sin calle usa el nombre del lugar y no repite el distrito", () => {
    const place = placeFromGoogle([
      { types: ["premise"], formatted_address: "Mz 171 - Lt 12, Ate, Perú", address_components: [component("Mz 171 - Lt 12", "premise"), component("Huaycán Zona M", "neighborhood"), component("Ate", "locality")] },
    ])!;
    expect(locationLines({ parts: addressParts(place) })).toEqual({ primary: "Mz 171 - Lt 12", secondary: "Huaycán Zona M, Ate" });
  });

  test("solo un código de Google o nada: sin dirección", () => {
    expect(placeFromGoogle([plusCode])).toBeNull();
    expect(placeFromGoogle([])).toBeNull();
  });
});

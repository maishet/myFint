import { fintPalette } from "./palette";

/**
 * El navegador pinta la barra de estado (`theme-color`) y lo que asoma alrededor de la app: siguen el tema elegido en
 * la app, que puede no ser el del sistema. También quita el arranque dibujado en `public/index.html`.
 */
export function syncDocumentTheme(themeMode: "light" | "dark") {
  const canvas = fintPalette[themeMode].canvas;
  document.documentElement.style.backgroundColor = canvas;
  document.body.style.backgroundColor = canvas;
  document.documentElement.style.colorScheme = themeMode;
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.removeAttribute("media");
    meta.setAttribute("content", canvas);
  });
  document.getElementById("boot")?.remove();
}

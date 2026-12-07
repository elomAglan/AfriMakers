import localFont from "next/font/local";

/**
 * Lazy Arie (Khurasan) — police de marque extravagante, utilisée uniquement
 * pour le wordmark « AfriMakers » (header + footer).
 *
 * Usage personnel et commercial autorisé par l'auteur :
 * https://www.creativefabrica.com/ref/53/
 */
export const lazyArie = localFont({
  src: [
    {
      path: "./LazyArie.ttf",
      weight: "400",
      style: "normal",
    },
  ],
  display: "swap",
  fallback: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
});


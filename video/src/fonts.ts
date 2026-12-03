import { continueRender, delayRender, staticFile } from "remotion";

// Fuentes autoalojadas (SIL OFL): Anybody variable (ejes wdth 50–150, wght 100–900) y Urbanist.
const handle = delayRender("Cargando fuentes");
const faces = [
  new FontFace("Anybody", `url(${staticFile("fonts/anybody-standard.woff2")}) format("woff2")`, {
    weight: "100 900",
    stretch: "50% 150%",
  }),
  new FontFace("Urbanist", `url(${staticFile("fonts/urbanist.woff2")}) format("woff2")`, { weight: "100 900" }),
  new FontFace("Urbanist", `url(${staticFile("fonts/urbanist-italic.woff2")}) format("woff2")`, {
    weight: "100 900",
    style: "italic",
  }),
];
Promise.all(faces.map((f) => f.load()))
  .then((loaded) => {
    loaded.forEach((f) => document.fonts.add(f));
    continueRender(handle);
  })
  .catch((err) => {
    console.error(err);
    continueRender(handle);
  });

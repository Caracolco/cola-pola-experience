import { Easing, useVideoConfig } from "remotion";

export const C = {
  cobalto: "#0237C1",
  cobaltoClaro: "#0052D2",
  cobaltoProfundo: "#0017A5",
  amarillo: "#FFE900",
  amarilloDeck: "#F9DC04",
  rojo: "#FF1A1F",
  noche: "#00105A",
  blanco: "#FFFFFF",
};

export const FONT_DISPLAY = "'Anybody', 'Arial Narrow', sans-serif";
export const FONT_UI = "'Urbanist', 'Century Gothic', sans-serif";

export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

/** segundos -> frames (30 fps) */
export const sec = (s: number) => Math.round(s * 30);

export const clampOpts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const useLayout = () => {
  const { width, height } = useVideoConfig();
  const isV = height > width;
  return { isV, W: width, H: height };
};

export const display = (wdth: number, wght: number) => ({
  fontFamily: FONT_DISPLAY,
  fontVariationSettings: `'wdth' ${wdth}, 'wght' ${wght}`,
  fontWeight: wght,
});

import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT_UI, OUT, clampOpts, display } from "../theme";
import env from "../data/vo-env.json";

const VO_ENV = env as number[];

/** Fondo cobalto de la marca (degradado radial muestreado del fondo original del PPTX). */
export const Backdrop: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <AbsoluteFill
    style={{
      background: dark
        ? `radial-gradient(ellipse at 50% 45%, #0B2A9A 0%, ${C.noche} 55%, #000837 100%)`
        : `radial-gradient(ellipse at 50% 42%, ${C.cobaltoClaro} 0%, ${C.cobalto} 48%, ${C.cobaltoProfundo} 100%)`,
    }}
  />
);

/** Franja amarilla con la textura granulada original de la marca. */
export const Band: React.FC<{ top?: number; bottom?: number; height: number; reveal?: number; children?: React.ReactNode }> = ({
  top,
  bottom,
  height,
  reveal = 1,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top,
      bottom,
      height,
      backgroundImage: `url(${staticFile("img/textura-amarilla.jpg")})`,
      backgroundSize: "1280px 100%",
      backgroundColor: C.amarillo,
      clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {children}
  </div>
);

/** Foto a sangre con movimiento Ken Burns. */
export const Photo: React.FC<{
  src: string;
  dur: number;
  ox?: number;
  from?: number;
  to?: number;
  dx?: number;
  dy?: number;
  focus?: string;
  grade?: string;
  style?: React.CSSProperties;
}> = ({ src, dur, ox = 0, from = 1.06, to = 1.16, dx = 0, dy = 0, focus = "50% 50%", grade, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur], [0, 1], clampOpts);
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <Img
        src={staticFile(`img/photo/${src}.jpg`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: focus,
          scale: String(from + (to - from) * p),
          translate: `${ox + dx * p}px ${dy * p}px`,
        }}
      />
      {grade ? <AbsoluteFill style={{ background: grade }} /> : null}
    </AbsoluteFill>
  );
};

/** Etiqueta amarilla granulada (lenguaje de las citas del PPTX). */
export const Tag: React.FC<{
  children: React.ReactNode;
  at?: number;
  size?: number;
  rotate?: number;
  style?: React.CSSProperties;
  color?: string;
  bg?: "amarillo" | "blanco" | "rojo" | "noche";
}> = ({ children, at = 0, size = 34, rotate = 0, style, color, bg = "amarillo" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 13, stiffness: 220, mass: 0.6 } });
  const bgStyle: React.CSSProperties =
    bg === "amarillo"
      ? { backgroundImage: `url(${staticFile("img/textura-amarilla.jpg")})`, backgroundSize: "cover", backgroundColor: C.amarillo }
      : { backgroundColor: bg === "blanco" ? C.blanco : bg === "rojo" ? C.rojo : C.noche };
  return (
    <div
      style={{
        display: "inline-block",
        padding: `${size * 0.28}px ${size * 0.55}px ${size * 0.32}px`,
        fontFamily: FONT_UI,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.05,
        letterSpacing: "-0.01em",
        color: color ?? (bg === "rojo" || bg === "noche" ? C.blanco : C.noche),
        ...bgStyle,
        boxShadow: "0 10px 24px rgba(0, 10, 60, 0.35)",
        opacity: f < at ? 0 : 1,
        scale: String(0.6 + 0.4 * s),
        rotate: `${rotate * s}deg`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Ilustración de línea de la marca: se dibuja con un barrido y se mece. */
export const Doodle: React.FC<{
  name: "papas" | "hamburguesa" | "pollo" | "perro" | "taco" | "pizza";
  at?: number;
  x: number;
  y: number;
  w: number;
  rot?: number;
  opacity?: number;
}> = ({ name, at = 0, x, y, w, rot = 0, opacity = 1 }) => {
  const f = useCurrentFrame();
  const reveal = interpolate(f, [at, at + 14], [0, 1], { ...clampOpts, easing: OUT });
  const wobble = Math.sin((f - at) / 9) * 3;
  return (
    <Img
      src={staticFile(`img/doodle/${name}.png`)}
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        opacity: opacity * (f < at ? 0 : 1),
        rotate: `${rot + wobble}deg`,
        clipPath: `inset(${(1 - reveal) * 100}% 0 0 0)`,
        translate: `0px ${(1 - reveal) * 30}px`,
      }}
    />
  );
};

/** Recorte de comida que entra con resorte y flota. */
export const Cut: React.FC<{
  name: string;
  at?: number;
  x: number;
  y: number;
  w: number;
  rot?: number;
  float?: number;
  silhouette?: number;
  style?: React.CSSProperties;
}> = ({ name, at = 0, x, y, w, rot = 0, float = 10, silhouette = 0, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 11, stiffness: 160, mass: 0.7 } });
  const bob = Math.sin((f + x * 0.37) / 14) * float;
  return (
    <Img
      src={staticFile(`img/cut/${name}.png`)}
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - w / 2,
        width: w,
        height: w,
        objectFit: "contain",
        opacity: f < at ? 0 : 1,
        scale: String(Math.max(0, s)),
        rotate: `${rot + (1 - s) * -25}deg`,
        translate: `0px ${bob}px`,
        filter: `drop-shadow(0 24px 30px rgba(0, 8, 50, 0.45)) brightness(${1 - silhouette}) contrast(${1 + silhouette})`,
        ...style,
      }}
    />
  );
};

/** Sello de veredicto que cae con fuerza. */
export const Stamp: React.FC<{
  at: number;
  lines: string[];
  color: string;
  ink: string;
  rot: number;
  size: number;
  style?: React.CSSProperties;
}> = ({ at, lines, color, ink, rot, size, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 9, stiffness: 320, mass: 0.8 } });
  const scale = interpolate(s, [0, 1], [2.6, 1]);
  return (
    <div
      style={{
        position: "absolute",
        opacity: f < at ? 0 : Math.min(1, (f - at + 1) / 3),
        scale: String(scale),
        rotate: `${rot}deg`,
        border: `${size * 0.09}px solid ${color}`,
        borderRadius: size * 0.22,
        padding: `${size * 0.22}px ${size * 0.4}px`,
        color,
        background: ink,
        textAlign: "center",
        boxShadow: `0 ${size * 0.3}px ${size * 0.6}px rgba(0, 6, 40, 0.45)`,
        ...style,
      }}
    >
      {lines.map((l, i) => (
        <div key={i} style={{ ...display(i === 0 ? 100 : 104, 900), fontSize: size * (i === 0 ? 0.6 : 1), lineHeight: 0.95, textTransform: "uppercase", whiteSpace: "nowrap" }}>
          {l}
        </div>
      ))}
    </div>
  );
};

/** Desplazamiento de "golpe" (sacudida de cámara) para cada instante dado. */
export const useShake = (hits: number[], amp = 22) => {
  const f = useCurrentFrame();
  let x = 0;
  let y = 0;
  for (const h of hits) {
    const d = f - h;
    if (d >= 0 && d < 14) {
      const k = amp * Math.exp(-d / 3.5);
      x += Math.sin(d * 2.9) * k;
      y += Math.cos(d * 3.7) * k * 0.7;
    }
  }
  return `${x}px ${y}px`;
};

/** Barras de onda conducidas por la envolvente real de la locución. */
export const Waveform: React.FC<{ globalFrom: number; bars: number; width: number; height: number; color: string; gap?: number }> = ({
  globalFrom,
  bars,
  width,
  height,
  color,
  gap = 6,
}) => {
  const f = useCurrentFrame() + globalFrom;
  const bw = (width - gap * (bars - 1)) / bars;
  return (
    <div style={{ display: "flex", alignItems: "center", gap, width, height }}>
      {Array.from({ length: bars }).map((_, i) => {
        const mid = Math.abs(i - (bars - 1) / 2) / (bars / 2);
        const idx = Math.max(0, Math.min(VO_ENV.length - 1, f - Math.round(mid * 6)));
        const v = VO_ENV[idx] ?? 0;
        const jitter = 0.55 + 0.45 * Math.abs(Math.sin(i * 12.9898 + f * 0.9));
        const h = Math.max(0.06, v * (1 - mid * 0.55) * jitter);
        return <div key={i} style={{ width: bw, height: height * h, background: color, borderRadius: bw / 2 }} />;
      })}
    </div>
  );
};

/** Texto cinético en Anybody: entra estirando el eje de ancho. */
export const Kinetic: React.FC<{
  text: string;
  at: number;
  size: number;
  color?: string;
  wdth?: [number, number];
  wght?: number;
  dur?: number;
  style?: React.CSSProperties;
}> = ({ text, at, size, color = C.blanco, wdth = [50, 112], wght = 900, dur = 12, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + dur], [0, 1], { ...clampOpts, easing: OUT });
  const w = wdth[0] + (wdth[1] - wdth[0]) * p;
  return (
    <div
      style={{
        ...display(w, wght),
        fontSize: size,
        lineHeight: 0.88,
        letterSpacing: "-0.015em",
        color,
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        opacity: f < at ? 0 : Math.min(1, (f - at + 1) / 3),
        translate: `0px ${(1 - p) * size * 0.35}px`,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Pequeño rótulo de procedencia/estado (p. ej. "Mockup conceptual"). */
export const Label: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; dark?: boolean }> = ({ children, style, dark }) => (
  <div
    style={{
      fontFamily: FONT_UI,
      fontWeight: 700,
      fontSize: 20,
      letterSpacing: "0.04em",
      textTransform: "uppercase",
      color: dark ? C.noche : C.blanco,
      background: dark ? "rgba(255,255,255,0.9)" : "rgba(0, 16, 90, 0.82)",
      padding: "8px 14px",
      borderRadius: 8,
      ...style,
    }}
  >
    {children}
  </div>
);

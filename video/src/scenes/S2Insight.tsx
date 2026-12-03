import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Cut, Kinetic, Photo, Tag, useShake } from "../components";
import { C, FONT_UI, clampOpts, useLayout } from "../theme";

const RING = ["ing-pina", "ing-aji", "ing-limon", "ing-queso", "ing-huevo", "ing-papitas", "ing-tocineta", "ing-guacamole"];

const PAIRS: [string, string][] = [
  ["Con ají, siempre.", "¿Ají? Ni de riesgos."],
  ["La pizza sí lleva piña.", "La piña no va en la pizza."],
  ["Crispetas dulces.", "Crispetas saladas."],
];

/** 00:06–00:12 — El insight. */
export const S2Insight: React.FC = () => {
  const f = useCurrentFrame();
  const { isV, W, H } = useLayout();
  const shake = useShake([116], 26);
  // subida (10.5–12 s): todo se comprime hacia el centro y destella
  const tunnel = interpolate(f, [135, 178], [1, 2.4], { ...clampOpts, easing: (t) => t * t * t });
  const flash = interpolate(f, [170, 180], [0, 1], clampOpts);
  const second = f >= 112;
  const size = isV ? 100 : 150;
  const wd: [number, number] = isV ? [50, 88] : [50, 112];
  const cx = W / 2;
  const cy = H / 2;
  return (
    <AbsoluteFill style={{ backgroundColor: C.cobaltoProfundo, translate: shake, overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: String(tunnel), filter: `blur(${(tunnel - 1) * 6}px)` }}>
        <Photo src="mesa-debate" dur={180} from={1.3} to={1.1} grade={`linear-gradient(0deg, rgba(2,40,190,0.78), rgba(2,40,190,0.78))`} style={{ filter: "blur(3px) saturate(1.1)" }} />
        {RING.map((n, i) => {
          const a = (i / RING.length) * Math.PI * 2 + f / 90;
          const rx = isV ? W * 0.43 : W * 0.43;
          const ry = isV ? H * 0.37 : H * 0.41;
          return (
            <Cut
              key={n}
              name={n}
              at={8 + i * 4}
              x={cx + Math.cos(a) * rx}
              y={cy + Math.sin(a) * ry}
              w={isV ? 200 : 220}
              rot={(i % 2 ? 1 : -1) * 12}
              float={6}
              style={{ opacity: second ? 0.35 : 1 }}
            />
          );
        })}
        {!second ? (
          <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
            <div
              style={{
                fontFamily: FONT_UI,
                fontWeight: 700,
                fontStyle: "italic",
                fontSize: isV ? 54 : 56,
                color: C.amarillo,
                marginBottom: 14,
                opacity: interpolate(f, [10, 16], [0, 1], clampOpts),
              }}
            >
              En Colombia,
            </div>
            <Kinetic text="todos tenemos" at={30} size={size} wdth={wd} />
            <Kinetic text={isV ? "una" : "una combinación"} at={52} size={size} wdth={wd} />
            {isV ? <Kinetic text="combinación" at={58} size={size} wdth={wd} /> : null}
            <Kinetic text="perfecta" at={74} size={size * 1.35} color={C.amarillo} wdth={[50, isV ? 112 : 140]} dur={16} />
          </AbsoluteFill>
        ) : (
          <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: isV ? "250px 60px 420px" : "120px 110px 150px" }}>
              {PAIRS.slice(0, 2).map(([a, b], i) => (
                <div key={a} style={{ display: "flex", justifyContent: "space-between", gap: 30, flexDirection: isV ? "column" : "row", alignItems: isV ? (i % 2 ? "flex-end" : "flex-start") : "center" }}>
                  <Tag at={118 + i * 4} size={isV ? 36 : 34} rotate={-2}>
                    {a}
                  </Tag>
                  <Tag at={120 + i * 4} size={isV ? 36 : 34} rotate={2} bg="rojo">
                    {b}
                  </Tag>
                </div>
              ))}
            </div>
            <Kinetic text="y todos" at={114} size={size * 1.2} wdth={[60, isV ? 100 : 120]} dur={8} />
            <Kinetic text="la defendemos." at={118} size={size * (isV ? 1.0 : 1.05)} color={C.amarillo} wdth={[60, isV ? 80 : 100]} dur={8} />
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: C.amarillo, opacity: flash }} />
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Photo, Tag, Kinetic, useShake } from "../components";
import { C, OUT, clampOpts, display, useLayout } from "../theme";

/** Choque de opiniones: dos paneles (SÍ / NO) que se estrellan en el centro. */
const Clash: React.FC<{ at: number; left: string; right: string }> = ({ at, left, right }) => {
  const f = useCurrentFrame();
  const { isV } = useLayout();
  const p = interpolate(f, [at, at + 9], [0, 1], { ...clampOpts, easing: OUT });
  const hit = f >= at + 9 ? Math.exp(-(f - at - 9) / 4) * 14 : 0;
  if (f < at) return null;
  const panel = (side: "a" | "b"): React.CSSProperties => ({
    position: "absolute",
    ...(isV
      ? { left: 0, right: 0, height: "50%", top: side === "a" ? 0 : "50%", translate: `0 ${(side === "a" ? -1 : 1) * (1 - p) * 100}%` }
      : { top: 0, bottom: 0, width: "50%", left: side === "a" ? 0 : "50%", translate: `${(side === "a" ? -1 : 1) * (1 - p) * 100}% 0` }),
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: side === "a" ? C.amarillo : C.rojo,
    mixBlendMode: "normal",
    opacity: 1,
  });
  return (
    <AbsoluteFill style={{ translate: `${isV ? 0 : (f % 2 ? 1 : -1) * hit}px ${isV ? (f % 2 ? 1 : -1) * hit : 0}px` }}>
      <div style={panel("a")}>
        <div style={{ ...display(140, 900), fontSize: isV ? 300 : 360, color: C.noche, lineHeight: 0.8 }}>{left}</div>
      </div>
      <div style={panel("b")}>
        <div style={{ ...display(140, 900), fontSize: isV ? 300 : 360, color: C.blanco, lineHeight: 0.8 }}>{right}</div>
      </div>
    </AbsoluteFill>
  );
};

const Question: React.FC<{ a: string; b: string; at: number }> = ({ a, b, at }) => {
  const { isV } = useLayout();
  const size = isV ? 122 : 190;
  const wd: [number, number] = isV ? [50, 80] : [50, 112];
  const wd2: [number, number] = isV ? [50, 84] : [50, 118];
  return (
    <div
      style={{
        position: "absolute",
        left: isV ? 70 : 110,
        right: isV ? 70 : 110,
        bottom: isV ? 520 : 150,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 6,
        textShadow: "0 8px 40px rgba(0,8,50,0.55)",
      }}
    >
      <Kinetic text={a} at={at} size={size} wdth={wd} />
      <Kinetic text={b} at={at + 7} size={size} color={C.amarillo} wdth={wd2} />
    </div>
  );
};

const RAPID: { photo: string; text: string }[] = [
  { photo: "hamburguesa-huevo", text: "¿La hamburguesa lleva huevo?" },
  { photo: "chicharron-limon", text: "¿El chicharrón va con limón?" },
  { photo: "crispetas", text: "¿Las crispetas son dulces o saladas?" },
  { photo: "arepa-queso", text: "¿La arepa lleva queso?" },
  { photo: "perro-caliente", text: "¿El perro caliente con ensalada?" },
  { photo: "natilla-bunuelo", text: "¿La natilla va con buñuelo?" },
];

const Rapid: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { isV } = useLayout();
  const step = 7.5;
  const idx = Math.min(RAPID.length - 1, Math.floor(f / step));
  const zoom = spring({ frame: f - 40, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill>
      {RAPID.map((r, i) =>
        i === idx ? (
          <Photo key={r.photo} src={r.photo} dur={10} from={1.18} to={1.08} grade="linear-gradient(180deg, rgba(0,16,90,0.15), rgba(0,16,90,0.55))" />
        ) : null,
      )}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: isV ? "center" : "flex-start",
          justifyContent: "center",
          gap: isV ? 22 : 16,
          padding: isV ? "0 60px" : "0 120px",
          scale: String(1 - zoom * 0.04),
        }}
      >
        {RAPID.map((r, i) => (
          <Tag key={r.text} at={Math.round(i * step)} size={isV ? 44 : 42} rotate={i % 2 ? 1.6 : -1.6} style={{ marginLeft: isV ? 0 : (i % 3) * 90 }}>
            {r.text}
          </Tag>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 00:00–00:06 — El debate. */
export const S1Debate: React.FC = () => {
  const { isV } = useLayout();
  const shake = useShake([24, 99], 14);
  return (
    <AbsoluteFill style={{ backgroundColor: C.cobalto }}>
      <Sequence durationInFrames={88} layout="none">
        <AbsoluteFill style={{ translate: shake }}>
          <Photo src="pizza-pina" dur={88} from={1.22} to={1.08} dx={isV ? 0 : -40} focus={isV ? "60% 50%" : "50% 50%"} grade="linear-gradient(180deg, rgba(0,16,90,0) 35%, rgba(0,16,90,0.6))" />
          <Question a="¿La pizza" b="lleva piña?" at={14} />
        </AbsoluteFill>
        <Clash at={66} left="SÍ" right="NO" />
      </Sequence>
      <Sequence from={88} durationInFrames={48} layout="none">
        <AbsoluteFill style={{ translate: shake }}>
          <Photo src="empanadas-aji" dur={48} from={1.12} to={1.2} dx={isV ? 0 : 30} focus={isV ? "45% 50%" : "50% 50%"} grade="linear-gradient(180deg, rgba(0,16,90,0) 35%, rgba(0,16,90,0.6))" />
          <Sequence from={-88} layout="none">
            <Question a="¿La empanada" b="va con ají?" at={92} />
          </Sequence>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={136} durationInFrames={44} layout="none">
        <Rapid />
      </Sequence>
    </AbsoluteFill>
  );
};

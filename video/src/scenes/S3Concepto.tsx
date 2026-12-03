import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop, Band, Doodle, Kinetic, Tag } from "../components";
import { C, FONT_UI, IN_OUT, OUT, clampOpts, display, useLayout } from "../theme";

/** Lata oficial (sin alterar) con entrada en resorte, balanceo y barrido de luz enmascarado a su silueta. */
export const Can: React.FC<{ at: number; h: number; x: number; y: number; sweepAt?: number }> = ({ at, h, x, y, sweepAt = at + 18 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 120, mass: 0.9 } });
  const w = h * (1328 / 2208);
  const sway = Math.sin((f - at) / 22) * 2.2;
  const sweep = interpolate(f, [sweepAt, sweepAt + 26], [-0.6, 1.6], clampOpts);
  const src = staticFile("img/brand/lata.png");
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, translate: `0px ${(1 - s) * h * 0.9}px`, rotate: `${sway}deg` }}>
      <div
        style={{
          position: "absolute",
          left: "8%",
          right: "8%",
          bottom: -h * 0.03,
          height: h * 0.07,
          borderRadius: "50%",
          background: "rgba(0, 6, 50, 0.55)",
          filter: `blur(${h * 0.025}px)`,
          scale: String(0.7 + 0.3 * s),
        }}
      />
      <Img src={src} style={{ width: "100%", height: "100%", filter: `drop-shadow(0 ${h * 0.04}px ${h * 0.05}px rgba(0,6,50,0.45))` }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          WebkitMaskImage: `url(${src})`,
          maskImage: `url(${src})`,
          WebkitMaskSize: "100% 100%",
          maskSize: "100% 100%",
          background: `linear-gradient(105deg, transparent ${sweep * 100 - 18}%, rgba(255,255,255,0.55) ${sweep * 100}%, transparent ${sweep * 100 + 18}%)`,
          mixBlendMode: "screen",
        }}
      />
    </div>
  );
};

export const Lockup: React.FC<{ scale?: number; showPresentan?: boolean; at?: number }> = ({ scale = 1, showPresentan, at = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s1 = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 180 } });
  const s2 = spring({ frame: f - at - 10, fps, config: { damping: 12, stiffness: 180 } });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 * scale }}>
      <div style={{ display: "flex", alignItems: "center", gap: 40 * scale }}>
        <Img src={staticFile("img/brand/logo-colapola.png")} style={{ height: 190 * scale, scale: String(s1), rotate: `${(1 - s1) * -20}deg` }} />
        <div style={{ ...display(100, 300), fontSize: 90 * scale, color: C.amarillo, opacity: s2 }}>×</div>
        <Img src={staticFile("img/brand/logo-prisa-blanco.png")} style={{ height: 150 * scale, scale: String(s2) }} />
      </div>
      {showPresentan ? (
        <div style={{ fontFamily: FONT_UI, fontWeight: 600, fontSize: 40 * scale, letterSpacing: "0.3em", textTransform: "uppercase", color: C.blanco, opacity: interpolate(f, [at + 26, at + 36], [0, 1], clampOpts) }}>
          presentan
        </div>
      ) : null}
    </div>
  );
};

/** 00:12–00:18 — El concepto: revelación del producto y del nombre de la campaña. */
export const S3Concepto: React.FC = () => {
  const f = useCurrentFrame();
  const { isV, W, H } = useLayout();
  const bandReveal = interpolate(f, [0, 10], [0, 1], { ...clampOpts, easing: OUT });
  const flash = interpolate(f, [0, 8], [1, 0], clampOpts);
  const toTitle = interpolate(f, [92, 104], [0, 1], { ...clampOpts, easing: IN_OUT });
  const band = isV ? 90 : 64;
  const canH = isV ? 760 : 860;
  const canX = isV ? W / 2 : W * 0.795;
  const canY = isV ? 1130 : H / 2 + 30;
  return (
    <AbsoluteFill>
      <Backdrop />
      <Doodle name="pizza" at={6} x={isV ? 40 : 1180} y={isV ? 1060 : 120} w={isV ? 230 : 250} rot={-12} />
      <Doodle name="papas" at={10} x={isV ? 800 : 1610} y={isV ? 1050 : 620} w={isV ? 220 : 230} rot={10} />
      <Doodle name="hamburguesa" at={14} x={isV ? 760 : 60} y={isV ? 240 : 760} w={isV ? 210 : 220} rot={8} opacity={0.9} />
      <Doodle name="taco" at={18} x={isV ? 20 : 820} y={isV ? 330 : 820} w={isV ? 220 : 210} rot={-8} opacity={0.9} />
      <Can at={2} h={canH} x={canX} y={canY} />
      {/* fase 1: "Cola & Pola × PRISA Media presentan" */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: isV ? "flex-start" : "center",
          paddingTop: isV ? 330 : 0,
          paddingRight: isV ? 0 : W * 0.32,
          opacity: 1 - toTitle,
          scale: String(1 - toTitle * 0.2),
        }}
      >
        <Lockup scale={isV ? 0.82 : 1} showPresentan at={10} />
      </AbsoluteFill>
      {/* fase 2: nombre de campaña */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: isV ? "center" : "flex-start",
          justifyContent: isV ? "flex-start" : "center",
          paddingLeft: isV ? 0 : 120,
          paddingTop: isV ? 250 : 0,
          gap: 10,
          opacity: toTitle,
        }}
      >
        <div style={{ marginBottom: isV ? 70 : 60, scale: String(isV ? 0.5 : 0.42), transformOrigin: isV ? "center" : "left center", marginLeft: isV ? 0 : -10, height: 120, display: "flex", alignItems: "center" }}>
          <Lockup at={0} />
        </div>
        <Tag at={98} size={isV ? 70 : 74} rotate={-2}>
          LA COMBINACIÓN
        </Tag>
        <Kinetic text="perfecta" at={104} size={isV ? 160 : 196} wdth={[50, isV ? 92 : 102]} dur={18} style={{ marginTop: 8 }} />
        <div
          style={{
            fontFamily: FONT_UI,
            fontStyle: "italic",
            fontWeight: 800,
            fontSize: isV ? 76 : 80,
            color: C.amarillo,
            opacity: interpolate(f, [126, 136], [0, 1], clampOpts),
            translate: `${interpolate(f, [126, 140], [-40, 0], { ...clampOpts, easing: OUT })}px 0px`,
          }}
        >
          a nuestra manera
        </div>
      </AbsoluteFill>
      <Band top={0} height={band} reveal={bandReveal} />
      <Band bottom={0} height={band} reveal={bandReveal} />
      <AbsoluteFill style={{ background: C.amarillo, opacity: flash }} />
    </AbsoluteFill>
  );
};

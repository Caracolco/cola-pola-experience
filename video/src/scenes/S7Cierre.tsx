import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Backdrop, Band, Doodle, Kinetic } from "../components";
import { C, FONT_UI, OUT, clampOpts, useLayout } from "../theme";
import { Can, Lockup } from "./S3Concepto";

const BUTTON = 135; // 44.0 s

export const LEGAL =
  "El exceso de alcohol es perjudicial para la salud. Ley 30 de 1986. Prohíbase el expendio de bebidas embriagantes a menores de edad. Ley 124 de 1994.";

/** 00:39.5–00:45 — Cierre de marca. */
export const S7Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const { isV, W, H } = useLayout();
  const bandReveal = interpolate(f, [0, 10], [0, 1], { ...clampOpts, easing: OUT });
  const pulse = 1 + 0.035 * Math.exp(-Math.max(0, f - BUTTON) / 5) * (f >= BUTTON ? 1 : 0);
  const lockIn = interpolate(f, [100, 112], [0, 1], { ...clampOpts, easing: OUT });
  const topBand = isV ? 90 : 64;
  const legalBand = isV ? 230 : 118;
  const canH = isV ? 640 : 800;
  return (
    <AbsoluteFill>
      <Backdrop />
      <Doodle name="pizza" at={4} x={isV ? 760 : 1560} y={isV ? 760 : 110} w={isV ? 240 : 270} rot={-14} />
      <Doodle name="taco" at={8} x={isV ? 30 : 1080} y={isV ? 1150 : 700} w={isV ? 230 : 240} rot={8} />
      <Doodle name="papas" at={12} x={isV ? 820 : 1720} y={isV ? 1200 : 640} w={isV ? 190 : 200} rot={10} />
      <div style={{ position: "absolute", inset: 0, scale: String(pulse) }}>
        <Can at={0} h={canH} x={isV ? W * 0.5 : W * 0.75} y={isV ? 1180 : H / 2 + 10} sweepAt={BUTTON - 6} />
      </div>
      <div
        style={{
          position: "absolute",
          left: isV ? 60 : 120,
          right: isV ? 60 : undefined,
          top: isV ? 210 : 150,
          display: "flex",
          flexDirection: "column",
          alignItems: isV ? "center" : "flex-start",
          gap: 4,
        }}
      >
        <Kinetic text="Diferentes" at={8} size={isV ? 120 : 132} />
        <Kinetic text="gustos." at={13} size={isV ? 120 : 132} />
        <div style={{ height: isV ? 22 : 26 }} />
        <Kinetic text="Una gran" at={52} size={isV ? 120 : 132} color={C.amarillo} />
        <Kinetic text="conversación." at={57} size={isV ? 112 : 132} color={C.amarillo} wdth={[50, isV ? 86 : 88]} />
      </div>
      <div
        style={{
          position: "absolute",
          left: isV ? 0 : 120,
          right: isV ? 0 : undefined,
          top: isV ? undefined : 760,
          bottom: isV ? legalBand + 40 : undefined,
          display: "flex",
          flexDirection: "column",
          alignItems: isV ? "center" : "flex-start",
          gap: 12,
          opacity: lockIn,
          translate: `0px ${(1 - lockIn) * 30}px`,
          scale: String(pulse),
        }}
      >
        <div style={{ height: isV ? 110 : 104, display: "flex", alignItems: "center", scale: isV ? "0.6" : "0.56", transformOrigin: isV ? "center" : "left center" }}>
          <Lockup at={100} />
        </div>
        <div style={{ fontFamily: FONT_UI, fontStyle: "italic", fontWeight: 800, fontSize: isV ? 44 : 40, color: C.blanco }}>La combinación perfecta, a nuestra manera.</div>
      </div>
      <Band top={0} height={topBand} reveal={bandReveal} />
      <Band bottom={0} height={legalBand} reveal={bandReveal}>
        <div style={{ fontFamily: FONT_UI, color: C.noche, textAlign: "center", padding: isV ? "0 60px" : "0 120px", lineHeight: 1.25 }}>
          <div style={{ fontWeight: 800, fontSize: isV ? 27 : 23 }}>{LEGAL}</div>
          <div style={{ fontWeight: 700, fontSize: isV ? 23 : 19, marginTop: 6 }}>
            Contenido dirigido exclusivamente a mayores de 18 años · Leyendas sujetas a revisión legal del cliente · Locución y música temporales de referencia
          </div>
        </div>
      </Band>
    </AbsoluteFill>
  );
};

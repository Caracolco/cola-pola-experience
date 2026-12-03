import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Backdrop, Cut, Kinetic, Label, Photo, Tag } from "../components";
import { C, OUT, clampOpts, display, useLayout } from "../theme";

const REVEAL = 120; // 38.0 s

const MYSTERY = [
  { n: "base-chicharron", label: "Chicharrón" },
  { n: "ing-bocadillo", label: "Bocadillo" },
  { n: "ing-queso", label: "Queso" },
];

/** 00:34–00:39.5 — La prueba a ciegas (extensión adicional de la propuesta). */
export const S6Ciegas: React.FC = () => {
  const f = useCurrentFrame();
  const { isV, W, H } = useLayout();
  const phase2 = f >= 66;
  const blur = interpolate(f, [12, 52], [26, 0], { ...clampOpts, easing: OUT });
  const sil = interpolate(f, [REVEAL, REVEAL + 8], [1, 0], clampOpts);
  const ring = interpolate(f, [REVEAL, REVEAL + 18], [0, 1], { ...clampOpts, easing: OUT });
  return (
    <AbsoluteFill style={{ backgroundColor: C.noche }}>
      {!phase2 ? (
        <>
          <Photo
            src="bandeja-misteriosa"
            dur={66}
            from={1.02}
            to={1.14}
            focus={isV ? "50% 55%" : "50% 50%"}
            style={isV ? undefined : { left: 640 }}
            grade={
              isV
                ? "radial-gradient(ellipse at 50% 50%, rgba(0,16,90,0) 25%, rgba(0,8,50,0.85) 80%)"
                : "linear-gradient(90deg, #00105A 0%, rgba(0,16,90,0) 30%), radial-gradient(ellipse at 55% 50%, rgba(0,16,90,0) 35%, rgba(0,8,50,0.8) 85%)"
            }
          />
          <div style={{ position: "absolute", left: isV ? 60 : 110, right: isV ? 60 : undefined, bottom: isV ? 470 : 150, filter: `blur(${blur}px)` }}>
            <Kinetic text="Prueba" at={10} size={isV ? 160 : 180} wdth={[92, 92]} />
            <Kinetic text="a ciegas" at={14} size={isV ? 160 : 180} color={C.amarillo} wdth={[92, 92]} />
          </div>
        </>
      ) : (
        <>
          <Backdrop dark />
          <AbsoluteFill style={{ background: `radial-gradient(ellipse ${isV ? "70% 40%" : "40% 60%"} at 50% ${isV ? "48%" : "56%"}, rgba(255,233,0,${0.12 + ring * 0.25}) 0%, transparent 70%)` }} />
          <div style={{ position: "absolute", top: isV ? 360 : 190, left: 0, right: 0, textAlign: "center", ...display(100, 900), fontSize: isV ? 84 : 96, color: C.blanco, textTransform: "uppercase", lineHeight: 0.95 }}>
            {f < REVEAL ? "¿Qué están comiendo?" : "¿Perfecta o impresentable?"}
          </div>
          {MYSTERY.map((m, i) => {
            const x = isV ? W / 2 + (i - 1) * 320 : W / 2 + (i - 1) * 440;
            const y = isV ? H * 0.5 : H * 0.56;
            return (
              <React.Fragment key={m.n}>
                <Cut name={m.n} at={70 + i * 6} x={x} y={y} w={isV ? 300 : 360} rot={(i - 1) * 6} silhouette={sil} float={8} />
                {f < REVEAL ? (
                  <div style={{ position: "absolute", left: x - 60, top: y - 90, width: 120, textAlign: "center", ...display(120, 900), fontSize: 150, color: C.amarillo, opacity: interpolate(f, [76 + i * 6, 82 + i * 6], [0, 1], clampOpts) }}>?</div>
                ) : (
                  <div style={{ position: "absolute", left: x - 200, width: 400, top: y + (isV ? 170 : 200), display: "flex", justifyContent: "center" }}>
                    <Tag at={REVEAL + 2 + i * 3} size={isV ? 36 : 40}>
                      {m.label}
                    </Tag>
                  </div>
                )}
              </React.Fragment>
            );
          })}
          <AbsoluteFill style={{ pointerEvents: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 300 + ring * (isV ? 900 : 1500), height: 300 + ring * (isV ? 900 : 1500), borderRadius: "50%", border: `${8 * (1 - ring)}px solid ${C.amarillo}`, opacity: 1 - ring }} />
          </AbsoluteFill>
        </>
      )}
      <div style={{ position: "absolute", left: isV ? 60 : 110, top: isV ? 170 : 110, display: "flex", gap: 16, alignItems: "center" }}>
        <Tag at={2} size={isV ? 34 : 34} rotate={-2}>
          Extensión adicional
        </Tag>
      </div>
      <Label style={{ position: "absolute", right: isV ? 60 : 110, top: isV ? 176 : 116 }}>Recreación conceptual</Label>
    </AbsoluteFill>
  );
};

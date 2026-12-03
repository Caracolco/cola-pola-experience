import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Label, Photo, Stamp, Tag, Waveform, useShake } from "../components";
import { C, FONT_UI, OUT, clampOpts, display, useLayout } from "../theme";
import timeline from "../data/timeline.json";

const START = 780; // frame global de inicio de la escena
const STAMP_A = Math.round(timeline.stamps.perfecta * 30) - START;
const STAMP_B = Math.round(timeline.stamps.impresentable * 30) - START;

const STEPS = [
  { t: "Se presenta la combinación", at: 9 },
  { t: "Empieza el debate", at: 66 },
  { t: "Llega el veredicto", at: 100 },
];

const ComboCard: React.FC<{ a: string; b: string; name: string; at: number; w: number; tilt: number }> = ({ a, b, name, at, w, tilt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 13, stiffness: 170 } });
  const k = w / 560;
  if (f < at) return null;
  return (
    <div
      style={{
        width: w,
        padding: `${26 * k}px ${26 * k}px ${30 * k}px`,
        background: C.blanco,
        borderRadius: 26 * k,
        boxShadow: `0 ${30 * k}px ${70 * k}px rgba(0,6,40,0.55)`,
        scale: String(s),
        rotate: `${tilt}deg`,
        position: "relative",
      }}
    >
      <div style={{ position: "relative", height: 330 * k, background: C.cobalto, borderRadius: 18 * k, overflow: "hidden" }}>
        <Img src={staticFile(`img/cut/${a}.png`)} style={{ position: "absolute", left: "6%", top: "8%", width: "62%", height: "84%", objectFit: "contain" }} />
        <div style={{ position: "absolute", left: "63%", top: "34%", ...display(100, 900), fontSize: 90 * k, color: C.amarillo, lineHeight: 1 }}>+</div>
        <Img src={staticFile(`img/cut/${b}.png`)} style={{ position: "absolute", right: "4%", top: "26%", width: "30%", height: "50%", objectFit: "contain" }} />
      </div>
      <div style={{ ...display(96, 900), fontSize: 52 * k, color: C.noche, textTransform: "uppercase", marginTop: 18 * k, lineHeight: 0.95 }}>{name}</div>
      <div style={{ fontFamily: FONT_UI, fontWeight: 700, fontSize: 18 * k, color: "#5A5F85", textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 8 * k }}>
        Combinación de ejemplo enviada por la audiencia
      </div>
    </div>
  );
};

const OnAir: React.FC = () => {
  const f = useCurrentFrame();
  const on = f > 3 && (Math.floor(f / 12) % 2 === 0 || f < 30);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "12px 22px",
        borderRadius: 10,
        border: `3px solid ${on ? C.rojo : "rgba(255,255,255,0.35)"}`,
        background: on ? "rgba(255,26,31,0.92)" : "rgba(0,16,90,0.6)",
        boxShadow: on ? "0 0 0 0 transparent, 0 10px 40px rgba(255,26,31,0.45)" : "none",
        ...display(110, 900),
        fontSize: 40,
        color: C.blanco,
        letterSpacing: "0.04em",
      }}
    >
      <div style={{ width: 18, height: 18, borderRadius: "50%", background: C.blanco }} />
      AL AIRE
    </div>
  );
};

/** 00:26–00:34 — El debate en radio: la combinación, el debate y el veredicto. */
export const S5Radio: React.FC = () => {
  const f = useCurrentFrame();
  const { isV } = useLayout();
  const shake = useShake([STAMP_A, STAMP_B], 30);
  const breakDim = f >= STAMP_A - 8 && f < STAMP_A ? 0.45 : 0;
  // El veredicto entra con la palabra "veredicto" de la locución; el debate (sobre el perro) sale con su tarjeta.
  const VERDICT = 110;
  const verdict = f >= VERDICT;
  const debateOut = interpolate(f, [VERDICT - 6, VERDICT], [1, 0], clampOpts);
  const stepIdx = STEPS.reduce((acc, s, i) => (f >= s.at ? i : acc), 0);
  const debate = f >= 64 && f < VERDICT;
  const cw = isV ? 470 : 560;
  return (
    <AbsoluteFill style={{ translate: shake, backgroundColor: C.noche }}>
      <Photo
        src="cabina"
        dur={240}
        from={1.04}
        to={1.16}
        dx={isV ? 0 : -30}
        focus={isV ? "50% 40%" : "50% 50%"}
        style={isV ? { height: "62%" } : undefined}
        grade={
          isV
            ? "linear-gradient(180deg, rgba(0,16,90,0.35), rgba(0,16,90,0.7) 70%, #00105A)"
            : "linear-gradient(90deg, rgba(0,16,90,0.92) 0%, rgba(0,16,90,0.55) 45%, rgba(0,16,90,0.35) 100%)"
        }
      />
      {/* pasos del programa (copy del PPTX) */}
      <div style={{ position: "absolute", left: isV ? 60 : 110, top: isV ? 170 : 130, display: "flex", flexDirection: "column", gap: 14, alignItems: "flex-start" }}>
        <div style={{ ...display(110, 900), fontSize: isV ? 64 : 72, color: C.blanco, textTransform: "uppercase", lineHeight: 0.9, marginBottom: 12 }}>El programa</div>
        {STEPS.map((s, i) => (
          <Tag key={s.t} at={s.at} size={isV ? 34 : 34} bg={i === stepIdx ? "amarillo" : "noche"} rotate={0} style={{ opacity: f < s.at ? 0 : i === stepIdx ? 1 : 0.75 }}>
            {s.t}
          </Tag>
        ))}
      </div>
      <div style={{ position: "absolute", right: isV ? 60 : 110, top: isV ? 170 : 130 }}>
        <OnAir />
      </div>
      <div
        style={{
          position: "absolute",
          right: isV ? 60 : undefined,
          left: isV ? undefined : 110,
          top: isV ? 250 : 470,
          display: "flex",
          flexDirection: "column",
          alignItems: isV ? "flex-end" : "flex-start",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: interpolate(f, [20, 32], [0, 1], { ...clampOpts, easing: OUT }) }}>
          <Img src={staticFile("img/brand/logo-los40.png")} style={{ height: 36 }} />
          <Img src={staticFile("img/brand/logo-radioacktiva.png")} style={{ height: 36 }} />
          <Img src={staticFile("img/brand/logo-tropicana.png")} style={{ height: 27 }} />
        </div>
        <Label>Emisora por definir · recreación conceptual</Label>
      </div>
      {/* combinación + debate */}
      {!verdict ? (
        <div style={{ position: "absolute", left: isV ? (1080 - cw) / 2 : 1010, top: isV ? 640 : 210, opacity: debateOut, scale: String(0.94 + 0.06 * debateOut) }}>
          <ComboCard a="base-perro" b="ing-pina" name="Perro caliente + piña" at={12} w={cw} tilt={-2} />
        </div>
      ) : null}
      {debate ? (
        <>
          <div style={{ position: "absolute", left: isV ? 50 : 690, top: isV ? 560 : 300, rotate: "-4deg", opacity: debateOut }}>
            <Tag at={66} size={isV ? 40 : 38}>
              ¡Eso es un clásico!
            </Tag>
          </div>
          <div style={{ position: "absolute", right: isV ? 50 : 120, top: isV ? 1240 : 760, rotate: "3deg", opacity: debateOut }}>
            <Tag at={76} size={isV ? 40 : 38} bg="rojo">
              ¡Eso no se le hace a un perro!
            </Tag>
          </div>
        </>
      ) : null}
      {verdict ? (
        <div
          style={{
            position: "absolute",
            left: isV ? 0 : 640,
            right: isV ? 0 : 80,
            top: isV ? 560 : 230,
            display: "flex",
            flexDirection: isV ? "column" : "row",
            alignItems: "center",
            justifyContent: "center",
            gap: isV ? 60 : 90,
            scale: isV ? "0.82" : "0.86",
            filter: `brightness(${1 - breakDim})`,
          }}
        >
          <div style={{ position: "relative" }}>
            <ComboCard a="base-empanada" b="ing-aji" name="Empanada + ají" at={VERDICT + 2} w={cw} tilt={-2} />
            <div style={{ position: "absolute", left: 0, right: 0, top: isV ? 70 : 120, display: "flex", justifyContent: "center" }}>
              <Stamp at={STAMP_A} lines={["Combinación", "perfecta"]} color={C.noche} ink={C.amarillo} rot={-9} size={isV ? 74 : 80} />
            </div>
          </div>
          <div style={{ position: "relative" }}>
            <ComboCard a="base-pizza" b="ing-bocadillo" name="Pizza + bocadillo" at={VERDICT + 8} w={cw} tilt={2} />
            <div style={{ position: "absolute", left: -40, right: -40, top: isV ? 60 : 110, display: "flex", justifyContent: "center" }}>
              <Stamp at={STAMP_B} lines={["Completamente", "impresentable"]} color={C.blanco} ink={C.rojo} rot={7} size={isV ? 58 : 62} />
            </div>
          </div>
        </div>
      ) : null}
      {/* onda conducida por la voz real */}
      <div style={{ position: "absolute", left: isV ? 60 : 110, bottom: isV ? 400 : 230, opacity: interpolate(f, [9, 20], [0, 1], clampOpts) }}>
        <Waveform globalFrom={START} bars={isV ? 36 : 30} width={isV ? 960 : 460} height={isV ? 90 : 110} color={C.amarillo} />
      </div>
    </AbsoluteFill>
  );
};

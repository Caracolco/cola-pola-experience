import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop, Doodle, Kinetic, Label, Tag } from "../components";
import { C, FONT_UI, OUT, clampOpts, useLayout } from "../theme";

const CATS = ["Perros calientes", "Hamburguesas", "Empanadas", "Chicharrón", "Papas", "Picadas", "Snacks", "Comidas navideñas"];

const SUBS = [
  { a: "base-hamburguesa", b: "ing-pina", t: "Hamburguesa + piña", at: 36 },
  { a: "base-empanada", b: "ing-aji", t: "Empanada + ají + limón", at: 60 },
  { a: "base-perro", b: "ing-papitas", t: "Perro + papitas + codorniz", at: 84 },
  { a: "base-chicharron", b: "ing-guacamole", t: "Chicharrón + guacamole", at: 108 },
  { a: "base-crispetas", b: "ing-caramelo", t: "Crispetas mitad y mitad", at: 132 },
];

const TYPED = "Perro + papitas + piña";

const Phone: React.FC<{ h: number }> = ({ h }) => {
  const f = useCurrentFrame();
  const w = h * 0.49;
  const k = h / 900;
  const typed = TYPED.slice(0, Math.max(0, Math.floor((f - 150) / 1.6)));
  const caret = Math.floor(f / 8) % 2 === 0;
  return (
    <div style={{ width: w, height: h, borderRadius: 64 * k, background: "#0A0A14", padding: 14 * k, boxShadow: `0 ${40 * k}px ${90 * k}px rgba(0,6,40,0.55)` }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 52 * k, overflow: "hidden", background: "#F7F7FB", position: "relative", display: "flex", flexDirection: "column" }}>
        <div style={{ height: 50 * k, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 6 * k }}>
          <div style={{ width: 120 * k, height: 30 * k, borderRadius: 20 * k, background: "#0A0A14" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 * k, padding: `${12 * k}px ${18 * k}px` }}>
          <div style={{ width: 54 * k, height: 54 * k, borderRadius: "50%", background: C.cobalto, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Img src={staticFile("img/brand/logo-colapola.png")} style={{ width: 44 * k }} />
          </div>
          <div style={{ fontFamily: FONT_UI, lineHeight: 1.15 }}>
            <div style={{ fontWeight: 800, fontSize: 22 * k, color: C.noche }}>Cola & Pola × emisora aliada</div>
            <div style={{ fontWeight: 600, fontSize: 17 * k, color: "#4A4F75" }}>Convocatoria · solo mayores de 18</div>
          </div>
        </div>
        <div style={{ height: h * 0.36, overflow: "hidden" }}>
          <Img src={staticFile("img/photo/perro-caliente.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", scale: "1.6", objectPosition: "45% 60%" }} />
        </div>
        <div style={{ padding: `${16 * k}px ${20 * k}px`, fontFamily: FONT_UI, color: C.noche }}>
          <div style={{ fontWeight: 800, fontSize: 27 * k, lineHeight: 1.15 }}>¿Cuál es tu combinación perfecta para acompañar una Cola & Pola?</div>
          <div style={{ fontWeight: 600, fontSize: 19 * k, color: "#4A4F75", marginTop: 8 * k }}>Cuéntanos la tuya. Las más polémicas llegan a cabina.</div>
        </div>
        <div style={{ marginTop: "auto", padding: `${12 * k}px ${16 * k}px ${22 * k}px` }}>
          <div
            style={{
              borderRadius: 40 * k,
              border: `${3 * k}px solid ${C.cobalto}`,
              padding: `${14 * k}px ${20 * k}px`,
              fontFamily: FONT_UI,
              fontWeight: 700,
              fontSize: 22 * k,
              color: typed ? C.noche : "#8A8FB0",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span>
              {typed || "Escribe tu combinación…"}
              {typed && caret ? "|" : ""}
            </span>
            <span style={{ color: C.cobalto, fontWeight: 900 }}>Enviar</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const SubCard: React.FC<{ a: string; b: string; t: string; at: number; x: number; y: number; rot: number; w: number }> = ({ a, b, t, at, x, y, rot, w }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 200, mass: 0.6 } });
  const k = w / 520;
  if (f < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        display: "flex",
        alignItems: "center",
        gap: 14 * k,
        padding: `${14 * k}px ${18 * k}px`,
        background: C.blanco,
        borderRadius: 18 * k,
        boxShadow: `0 ${18 * k}px ${40 * k}px rgba(0,6,40,0.4)`,
        scale: String(s),
        rotate: `${rot}deg`,
        translate: `${(1 - s) * 120}px 0px`,
      }}
    >
      <div style={{ position: "relative", width: 120 * k, height: 100 * k, flexShrink: 0 }}>
        <Img src={staticFile(`img/cut/${a}.png`)} style={{ position: "absolute", left: 0, top: 0, width: 96 * k, height: 96 * k, objectFit: "contain" }} />
        <Img src={staticFile(`img/cut/${b}.png`)} style={{ position: "absolute", right: 0, bottom: 0, width: 62 * k, height: 62 * k, objectFit: "contain" }} />
      </div>
      <div style={{ fontFamily: FONT_UI, color: C.noche }}>
        <div style={{ fontWeight: 900, fontSize: 30 * k, lineHeight: 1.05 }}>{t}</div>
        <div style={{ fontWeight: 700, fontSize: 17 * k, color: "#5A5F85", marginTop: 4 * k, textTransform: "uppercase", letterSpacing: "0.06em" }}>Propuesta de ejemplo</div>
      </div>
    </div>
  );
};

/** 00:18–00:26 — La participación: convocatoria en redes y canales de la emisora (mockups conceptuales). */
export const S4Participacion: React.FC = () => {
  const f = useCurrentFrame();
  const { isV, W } = useLayout();
  const end = f >= 196;
  const phoneH = isV ? 780 : 880;
  const sel = Math.floor(interpolate(f, [40, 150], [0, CATS.length], clampOpts));
  const cardsV = [0, 1, 2, 3, 4].map((i) => ({ x: 470 + (i % 2) * 14, y: 470 + i * 150, rot: i % 2 ? 2 : -2 }));
  const cardsH = [0, 1, 2, 3, 4].map((i) => ({ x: 1385 + (i % 2) * 18, y: 175 + i * 150, rot: i % 2 ? 2 : -2 }));
  const cards = isV ? cardsV : cardsH;
  const gather = interpolate(f, [196, 214], [0, 1], { ...clampOpts, easing: OUT });
  return (
    <AbsoluteFill>
      <Backdrop />
      <Doodle name="perro" at={4} x={isV ? 780 : 40} y={isV ? 140 : 840} w={200} rot={-10} opacity={0.85} />
      <Doodle name="pollo" at={8} x={isV ? 30 : 1700} y={isV ? 1700 : 40} w={180} rot={8} opacity={0.85} />
      {/* título + categorías */}
      <div style={{ position: "absolute", left: isV ? 60 : 110, top: isV ? 150 : 150, width: isV ? W - 120 : 740, opacity: 1 - gather }}>
        <Kinetic text="Convocando" at={4} size={isV ? 120 : 108} wdth={[50, isV ? 100 : 96]} />
        <Kinetic text="sabores" at={10} size={isV ? 120 : 108} wdth={[50, isV ? 100 : 96]} color={C.amarillo} />
        {!isV ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 40 }}>
            {CATS.map((c, i) => (
              <Tag key={c} at={18 + i * 3} size={30} bg={i < sel ? "amarillo" : "blanco"} rotate={i % 2 ? 1 : -1}>
                {c}
              </Tag>
            ))}
          </div>
        ) : null}
      </div>
      {isV ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1262, display: "flex", flexWrap: "wrap", gap: 12, opacity: 1 - gather }}>
          {CATS.map((c, i) => (
            <Tag key={c} at={18 + i * 3} size={28} bg={i < sel ? "amarillo" : "blanco"} rotate={i % 2 ? 1 : -1}>
              {c}
            </Tag>
          ))}
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: isV ? 50 : 900,
          top: isV ? 440 : 110,
          rotate: `${interpolate(f, [0, 30], [8, -3], { ...clampOpts, easing: OUT })}deg`,
          translate: `0px ${interpolate(f, [0, 22], [isV ? 900 : 700, 0], { ...clampOpts, easing: OUT })}px`,
          opacity: 1 - gather * 0.85,
        }}
      >
        <Phone h={phoneH} />
      </div>
      {/* las tarjetas de ejemplo salen de cuadro antes del titular final para no montarse sobre él */}
      <AbsoluteFill style={{ opacity: 1 - gather, translate: `${gather * (isV ? 0 : 260)}px ${gather * (isV ? 220 : 0)}px` }}>
        {SUBS.map((s, i) => (
          <SubCard
            key={s.t}
            {...s}
            w={isV ? 560 : 430}
            x={cards[i].x}
            y={cards[i].y}
            rot={cards[i].rot * (1 - gather)}
          />
        ))}
      </AbsoluteFill>
      {end ? (
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: isV ? "center" : "flex-start", paddingLeft: isV ? 0 : 110, paddingBottom: isV ? 300 : 0 }}>
          {/* en vertical el ancho útil es 1080 px: tamaños y anchura tipográfica reducidos para no salir de cuadro */}
          <Kinetic text="tu combinación," at={198} size={isV ? 84 : 140} />
          <Kinetic text="protagonista." at={204} size={isV ? 92 : 150} color={C.amarillo} wdth={[50, isV ? 96 : 116]} />
        </AbsoluteFill>
      ) : null}
      <Label style={{ position: "absolute", right: isV ? 60 : 110, top: isV ? 96 : 64 }}>Mockup conceptual · no son publicaciones reales</Label>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import "./fonts";
import { C, FONT_UI, useLayout } from "./theme";
import timeline from "./data/timeline.json";
import { S1Debate } from "./scenes/S1Debate";
import { S2Insight } from "./scenes/S2Insight";
import { S3Concepto } from "./scenes/S3Concepto";
import { S4Participacion } from "./scenes/S4Participacion";
import { S5Radio } from "./scenes/S5Radio";
import { S6Ciegas } from "./scenes/S6Ciegas";
import { S7Cierre } from "./scenes/S7Cierre";

/**
 * Subtítulos quemados. Donde el texto en pantalla reproduce literalmente la locución
 * (titulares cinéticos y logotipos), se omite el subtítulo para no duplicar; el archivo
 * WebVTT/SRT del sitio contiene siempre la transcripción completa.
 */
const VERBATIM_ON_SCREEN = new Set([
  "¿La pizza lleva piña?",
  "¿La empanada va con ají?",
  "En Colombia, todos tenemos una combinación perfecta.",
  "Y todos la defendemos.",
  "La combinación perfecta, a nuestra manera.",
  "Diferentes gustos.",
  "Una gran conversación.",
  "Cola & Pola y PRISA Media.",
]);

const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { isV } = useLayout();
  const t = f / fps;
  const cue = timeline.cues.find((c) => t >= c.start && t < c.end);
  if (!cue || VERBATIM_ON_SCREEN.has(cue.text)) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: isV ? 250 : 96, pointerEvents: "none" }}>
      <div
        style={{
          maxWidth: isV ? 940 : 1380,
          textAlign: "center",
          fontFamily: FONT_UI,
          fontWeight: 700,
          fontSize: isV ? 46 : 42,
          lineHeight: 1.28,
          color: C.blanco,
          background: "rgba(0, 12, 70, 0.88)",
          padding: isV ? "12px 26px 14px" : "10px 26px 12px",
          borderRadius: 12,
          textWrap: "balance",
        }}
      >
        {cue.text}
      </div>
    </AbsoluteFill>
  );
};

const CornerLabel: React.FC = () => {
  const { isV } = useLayout();
  return (
    <div
      style={{
        position: "absolute",
        left: isV ? 60 : 110,
        top: isV ? 26 : 14,
        fontFamily: FONT_UI,
        fontWeight: 700,
        fontSize: isV ? 22 : 19,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        color: C.blanco,
        background: "rgba(0, 16, 90, 0.85)",
        padding: "7px 13px",
        borderRadius: 7,
      }}
    >
      Propuesta conceptual · Confidencial PRISA Media Colombia
    </div>
  );
};

export const Spot: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.cobalto }}>
      <Sequence name="Debate" from={0} durationInFrames={180}>
        <S1Debate />
      </Sequence>
      <Sequence name="Insight" from={180} durationInFrames={180}>
        <S2Insight />
      </Sequence>
      <Sequence name="Concepto" from={360} durationInFrames={180}>
        <S3Concepto />
      </Sequence>
      <Sequence name="Participación" from={540} durationInFrames={240}>
        <S4Participacion />
      </Sequence>
      <Sequence name="Radio" from={780} durationInFrames={240}>
        <S5Radio />
      </Sequence>
      <Sequence name="Prueba a ciegas" from={1020} durationInFrames={165}>
        <S6Ciegas />
      </Sequence>
      <Sequence name="Cierre" from={1185} durationInFrames={165}>
        <S7Cierre />
      </Sequence>
      <Subtitles />
      <CornerLabel />
      <Audio src={staticFile("audio/mix.wav")} />
    </AbsoluteFill>
  );
};

import React from "react";
import { Composition } from "remotion";
import { Spot } from "./Spot";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Spot16x9" component={Spot} durationInFrames={1350} fps={30} width={1920} height={1080} />
      <Composition id="Spot9x16" component={Spot} durationInFrames={1350} fps={30} width={1080} height={1920} />
    </>
  );
};

// Own entry for the Groundcrew reels, so Root.tsx (shared with other series) is not touched.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { GcReel1, GCR1_FRAMES } from "./GcReel1";
import { GcReel1v2, GCR2_FRAMES } from "./GcReel1v2";
import { CallBack, GCR3_FRAMES } from "./GcCallBack";
import { FullStory, GCR4_FRAMES } from "./GcFullStory";

const Root: React.FC = () => (
  <>
    <Composition id="GcReel1" component={GcReel1} durationInFrames={GCR1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GcReel1v2" component={GcReel1v2} durationInFrames={GCR2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GcCallBack" component={CallBack} durationInFrames={GCR3_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GcFullStory" component={FullStory} durationInFrames={GCR4_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);

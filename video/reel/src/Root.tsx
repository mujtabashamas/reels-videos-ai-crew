import { CrewReel, CrewReelCover, CREWREEL_FRAMES, crewReelFrames } from "./CrewReel";
import { SevenX2Cover } from "./SevenX2Cover";
import { SevenX2, SEVENX2_FRAMES } from "./SevenX2";
import { SevenX1, SEVENX1_FRAMES } from "./SevenX1";
import { Composition } from "remotion";
import { Reel1C, R1C_FRAMES } from "./Reel1C";
import { S2Template, S2_TEMPLATE_FRAMES } from "./s2/Template";
import { ChainReel1, CH1_FRAMES } from "./ChainReel1";
import { ChainReel3, CH3_FRAMES } from "./ChainReel3";
import { ChainReel4, CH4_FRAMES } from "./ChainReel4";
import { ChainReel5, CH5_FRAMES } from "./ChainReel5";
import { ChainReel5P, CH5P_FRAMES } from "./ChainReel5P";
import { ChainS3Intro, S3I_FRAMES } from "./ChainS3Intro";
import { ChainS3R1, S3R1_FRAMES } from "./ChainS3R1";
import { ChainS3S, S3S_FRAMES } from "./ChainS3S";
import { ChainS3T, S3T_FRAMES } from "./ChainS3T";
import { ChainS3U, S3U_FRAMES } from "./ChainS3U";
import { ChainS3V, S3V_FRAMES } from "./ChainS3V";
import { ChainS3W, S3W_FRAMES } from "./ChainS3W";
import { ChainS3X, S3X_FRAMES } from "./ChainS3X";
import { ChainS3Y, S3Y_FRAMES } from "./ChainS3Y";
import { FlightLineup, FlightSet } from "./FlightDeckSheet";
import { FlightLineupHQ, FlightSetHQ } from "./FlightDeckHQSheet";
import { PixelLineup, PixelSet } from "./PixelDeck";
import { OfficeLineup, OfficeSet , GumroadScene } from "./OfficeSheet";
import { TradingLineup } from "./TradingCrew3D";
import { TdSkit1, TD1_FRAMES } from "./TdSkit1";
import { TdSkit2, TD2_FRAMES } from "./TdSkit2";
import { TradingCover } from "./TradingCover3D";
import { GcSkit1, GC1_FRAMES } from "./GcSkit1";
import { ChainReel2, CH2_FRAMES, CH2Q_FRAMES } from "./ChainReel2";
import { S2Reel1, S2R1_FRAMES } from "./s2/Reel1";
import { Reel2, R2_FRAMES } from "./Reel2";
import { Reel3, R3_FRAMES } from "./Reel3";
import { Reel4, R4_FRAMES } from "./Reel4";
import { Reel5, R5_FRAMES } from "./Reel5";
import { Reel6, R6_FRAMES } from "./Reel6";
import { Aiv1, AIV1_FRAMES } from "./Aiv1";
import { CharSheet, CharTogether, CharTest } from "./CharPreview";
import { Char3DSheet } from "./Char3DPreview";
import { MiniTest } from "./MiniTest";
import { Ep1, EP1_FRAMES, Ep1Poster } from "./Ep1";
import { Ep2, EP2_FRAMES, Ep2Poster } from "./Ep2";
import { Ep3, EP3_FRAMES, Ep3Poster } from "./Ep3";
import { Ep4, EP4_FRAMES, Ep4Poster } from "./Ep4";
import { CadRender } from "./CadRender";
import { AiEnc1, AIENC1_FRAMES } from "./AiEnc1";
import { AiEnc2, AIENC2_FRAMES, AIENC2_CTA_FRAMES, AiEnc2Cover, AiEnc2CoverAlt, AiEnc2LinkedIn } from "./AiEnc2";
export const Root = () => (
  <>
    <Composition id="SevenX2Cover" component={SevenX2Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="SevenX2" component={SevenX2} durationInFrames={SEVENX2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SevenX1" component={SevenX1} durationInFrames={SEVENX1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Reel1Final" component={Reel1C} durationInFrames={R1C_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Reel2" component={Reel2} durationInFrames={R2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Reel3" component={Reel3} durationInFrames={R3_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Reel4" component={Reel4} durationInFrames={R4_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Reel5" component={Reel5} durationInFrames={R5_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Reel6" component={Reel6} durationInFrames={R6_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Aiv1" component={Aiv1} durationInFrames={AIV1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CharSheet" component={CharSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="CharTogether" component={CharTogether} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="CharTest" component={CharTest} durationInFrames={180} fps={30} width={1080} height={1920} />
    <Composition id="Char3DSheet" component={Char3DSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="MiniTest" component={MiniTest} durationInFrames={290} fps={30} width={1080} height={1920} />
    <Composition id="Ep1" component={Ep1} durationInFrames={EP1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Ep1Poster" component={Ep1Poster} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="Ep2" component={Ep2} durationInFrames={EP2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Ep2Poster" component={Ep2Poster} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="Ep3" component={Ep3} durationInFrames={EP3_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Ep3Poster" component={Ep3Poster} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="Ep4" component={Ep4} durationInFrames={EP4_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Ep4Poster" component={Ep4Poster} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="CadRender" component={CadRender} durationInFrames={1} fps={30} width={1080} height={1350} />
    <Composition id="S2Reel1" component={S2Reel1} durationInFrames={S2R1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GcSkit1" component={GcSkit1} durationInFrames={GC1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TradingCover" component={TradingCover} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="TdSkit2" component={TdSkit2} durationInFrames={TD2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TdSkit1" component={TdSkit1} durationInFrames={TD1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TradingLineup" component={TradingLineup} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="GumroadScene" component={GumroadScene} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="OfficeLineup" component={OfficeLineup} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="OfficeSet" component={OfficeSet} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="PixelLineup" component={PixelLineup} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="PixelSet" component={PixelSet} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="FlightLineupHQ" component={FlightLineupHQ} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="FlightSetHQ" component={FlightSetHQ} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="FlightLineup" component={FlightLineup} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="FlightSet" component={FlightSet} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="ChainS3Y" component={ChainS3Y} durationInFrames={S3Y_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainS3X" component={ChainS3X} durationInFrames={S3X_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainS3W" component={ChainS3W} durationInFrames={S3W_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainS3V" component={ChainS3V} durationInFrames={S3V_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainS3U" component={ChainS3U} durationInFrames={S3U_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainS3T" component={ChainS3T} durationInFrames={S3T_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainS3S" component={ChainS3S} durationInFrames={S3S_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainS3R1" component={ChainS3R1} durationInFrames={S3R1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainS3Intro" component={ChainS3Intro} durationInFrames={S3I_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainReel5P" component={ChainReel5P} durationInFrames={CH5P_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainReel5" component={ChainReel5} durationInFrames={CH5_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainReel4" component={ChainReel4} durationInFrames={CH4_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainReel3" component={ChainReel3} durationInFrames={CH3_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainReel2Q" component={ChainReel2} defaultProps={{ verse: true }} durationInFrames={CH2Q_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainReel2" component={ChainReel2} durationInFrames={CH2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ChainReel1" component={ChainReel1} durationInFrames={CH1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="S2Template" component={S2Template} durationInFrames={S2_TEMPLATE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CadRenderWide" component={CadRender} durationInFrames={1} fps={30} width={1904} height={1440} />
    <Composition id="CadRenderCard" component={CadRender} durationInFrames={1} fps={30} width={1936} height={992} />
    <Composition id="AiEnc1" component={AiEnc1} durationInFrames={AIENC1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AiEnc2" component={AiEnc2} durationInFrames={AIENC2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AiEnc2Personal" component={AiEnc2} defaultProps={{ cta: "personal" as const }} durationInFrames={AIENC2_CTA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AiEnc2Groundcrew" component={AiEnc2} defaultProps={{ cta: "groundcrew" as const }} durationInFrames={AIENC2_CTA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AiEnc2CoverPersonal" component={AiEnc2Cover} defaultProps={{ brand: "personal" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="AiEnc2CoverB" component={AiEnc2CoverAlt} defaultProps={{ v: "B" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="AiEnc2CoverC" component={AiEnc2CoverAlt} defaultProps={{ v: "C" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="AiEnc2CoverD" component={AiEnc2CoverAlt} defaultProps={{ v: "D" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="AiEnc2LinkedIn" component={AiEnc2LinkedIn} durationInFrames={1} fps={30} width={1080} height={1350} />
    <Composition id="AiEnc2CoverGroundcrew" component={AiEnc2Cover} defaultProps={{ brand: "groundcrew" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="CrewReel" component={CrewReel} durationInFrames={crewReelFrames("personal")} fps={30} width={1080} height={1920} />
    <Composition id="CrewReelCover" component={CrewReelCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="CrewReelGC" component={CrewReel} defaultProps={{ variant: "groundcrew" as const }} durationInFrames={CREWREEL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CrewReelGCCover" component={CrewReelCover} defaultProps={{ variant: "groundcrew" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);

import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { BangMau, bangKho, bangKieuChu, bangMau, bangPhoi, kichThuocBang, type BangMauProps } from "./Gallery";
import { KeywordPopup, type KeywordPopupProps } from "./KeywordPopup";
import { layPreset } from "./dang-ky";
import { cueAmKeyword } from "./am-thanh";
import { SfxTrack } from "../sfx/SfxTrack";
import { DEMO_KK_FPS, DEMO_KK_FRAMES, DemoKeyword } from "./DemoKeyword";
import { KiemTraBoCuc } from "./KiemTraBoCuc";

// Xem một preset theo ID, có âm, ở 3 tỷ lệ. Đổi preset/chữ/màu trong ô Props của Studio.
type XemProps = KeywordPopupProps & { soundEnabled?: boolean; soundId?: string; event?: string; gainDb?: number };
const Xem: React.FC<XemProps> = ({ soundEnabled = true, soundId, event, gainDb, ...p }) => {
  const fps = 30;
  const cue = cueAmKeyword({ id: "xem", presetId: p.presetId, batDauFrame: 0, fps, durationInFrames: p.durationInFrames, soundEnabled, soundId, gainDb, event: event as never });
  return (
    <AbsoluteFill>
      <KeywordPopup {...p} />
      {cue ? <SfxTrack cues={[cue]} /> : null}
    </AbsoluteFill>
  );
};
const metaXem = ({ props }: { props: XemProps }) => ({
  durationInFrames: props.durationInFrames ?? Math.ceil((layPreset(props.presetId).durationMs * 30) / 1000),
});
const macDinhXem: XemProps = { presetId: "K001", textByRole: {}, cuongDo: "balanced", transparent: false, soundEnabled: true };

type TyLe = BangMauProps["tyLe"];
const BangPhoiComp: React.FC<{ tyLe: TyLe }> = ({ tyLe }) => <BangMau {...bangPhoi(tyLe)} />;
const BangMauComp: React.FC<{ tu: number }> = ({ tu }) => <BangMau {...bangMau(tu)} />;
const BangKieuChuComp: React.FC = () => <BangMau {...bangKieuChu()} />;
const BangKhoComp: React.FC<{ tyLe: TyLe }> = ({ tyLe }) => <BangMau {...bangKho(tyLe)} />;
const meta = (f: (p: never) => BangMauProps) => ({ props }: { props: never }) => ({ ...kichThuocBang(f(props)), durationInFrames: 1 });

export const KeywordKitCompositions: React.FC = () => (
  <>
    <Composition id="KeywordKitDemo" component={DemoKeyword} durationInFrames={DEMO_KK_FRAMES} fps={DEMO_KK_FPS} width={1080} height={1920} />
    <Composition id="KeywordPopup-Doc" component={Xem as React.FC<Record<string, unknown>>} width={1080} height={1920} fps={30} durationInFrames={120}
      defaultProps={macDinhXem} calculateMetadata={metaXem as never} />
    <Composition id="KeywordPopup-Ngang" component={Xem as React.FC<Record<string, unknown>>} width={1920} height={1080} fps={30} durationInFrames={120}
      defaultProps={macDinhXem} calculateMetadata={metaXem as never} />
    <Composition id="KeywordPopup-Vuong" component={Xem as React.FC<Record<string, unknown>>} width={1080} height={1080} fps={30} durationInFrames={120}
      defaultProps={macDinhXem} calculateMetadata={metaXem as never} />
    <Composition id="KK-BangPhoi" component={BangPhoiComp} width={1080} height={1080} fps={30} durationInFrames={1}
      defaultProps={{ tyLe: "doc" as TyLe }} calculateMetadata={meta((p: { tyLe: TyLe }) => bangPhoi(p.tyLe) ) as never} />
    <Composition id="KK-BangMau" component={BangMauComp} width={1080} height={1080} fps={30} durationInFrames={1}
      defaultProps={{ tu: 0 }} calculateMetadata={meta((p: { tu: number }) => bangMau(p.tu)) as never} />
    <Composition id="KK-BangKieuChu" component={BangKieuChuComp} width={1080} height={1080} fps={30} durationInFrames={1}
      calculateMetadata={meta(() => bangKieuChu()) as never} />
    <Composition id="KK-BangKho" component={BangKhoComp} width={1080} height={1080} fps={30} durationInFrames={1}
      defaultProps={{ tyLe: "doc" as TyLe }} calculateMetadata={meta((p: { tyLe: TyLe }) => bangKho(p.tyLe)) as never} />
    <Composition id="KK-KiemTraBoCuc" component={KiemTraBoCuc} width={1920} height={2400} fps={30} durationInFrames={1} />
  </>
);
export { bangKho, bangMau, bangPhoi };

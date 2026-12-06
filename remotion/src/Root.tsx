import { Composition } from "remotion";
import { AUDITION_EXT_FRAMES, AUDITION_FRAMES, SfxAudition, SfxAuditionExternal } from "./sfx/SfxAudition";
import { DEMO_FPS, DEMO_FRAMES, KeywordSfxDemo } from "./sfx/KeywordSfxDemo";
import { DEMO2_FPS, DEMO2_FRAMES, KeywordSfxDemo2 } from "./sfx/KeywordSfxDemo2";
import { KeywordKitCompositions } from "./keyword-kit/Compositions";
import { FPS as GDTV_FPS, GoiDienTuVan, TONG_FRAME as GDTV_FRAMES } from "./GoiDienTuVan/GoiDienTuVan";
import { FPS as HADL_FPS, HoiAnDenLong, HoiAnDenLongKhongNhac, TONG_FRAME as HADL_FRAMES } from "./HoiAnDenLong/HoiAnDenLong";
import { FPS as FMS_FPS, FuramaMegaSale, FuramaMegaSaleKhongNhac, TONG_FRAME as FMS_FRAMES } from "./FuramaMegaSale/FuramaMegaSale";
import { Apartment9, Apartment9KhongNhac, FPS as A9_FPS, TONG_FRAME as A9_FRAMES } from "./Apartment9/Apartment9";
import { FPS as SC_FPS, SunCosta, SunCostaKhongNhac, TONG_FRAME as SC_FRAMES } from "./SunCosta/SunCosta";
import { BST_FPS, BST_FRAMES, BoSuuTapPhongCach } from "./keyword-mix/BoSuuTap";

// Mỗi video mới: tạo thư mục src/<TenVideo>/ rồi đăng ký thêm một <Composition> ở đây.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Apartment9" component={Apartment9} durationInFrames={A9_FRAMES} fps={A9_FPS} width={1080} height={1920} />
      <Composition id="Apartment9-KhongNhac" component={Apartment9KhongNhac} durationInFrames={A9_FRAMES} fps={A9_FPS} width={1080} height={1920} />
      <Composition id="SunCosta" component={SunCosta} durationInFrames={SC_FRAMES} fps={SC_FPS} width={1080} height={1920} />
      <Composition id="SunCosta-KhongNhac" component={SunCostaKhongNhac} durationInFrames={SC_FRAMES} fps={SC_FPS} width={1080} height={1920} />
      <Composition id="FuramaMegaSale" component={FuramaMegaSale} durationInFrames={FMS_FRAMES} fps={FMS_FPS} width={1080} height={1920} />
      <Composition id="FuramaMegaSale-KhongNhac" component={FuramaMegaSaleKhongNhac} durationInFrames={FMS_FRAMES} fps={FMS_FPS} width={1080} height={1920} />
      <Composition id="HoiAnDenLong" component={HoiAnDenLong} durationInFrames={HADL_FRAMES} fps={HADL_FPS} width={1080} height={1920} />
      <Composition id="HoiAnDenLong-KhongNhac" component={HoiAnDenLongKhongNhac} durationInFrames={HADL_FRAMES} fps={HADL_FPS} width={1080} height={1920} />
      <Composition id="GoiDienTuVan" component={GoiDienTuVan} durationInFrames={GDTV_FRAMES} fps={GDTV_FPS} width={1080} height={1920} />
      <KeywordKitCompositions />
      <Composition id="PhongCach-BoSuuTap" component={BoSuuTapPhongCach} durationInFrames={BST_FRAMES} fps={BST_FPS} width={1080} height={1920} />
      <Composition id="KeywordSfxDemo2" component={KeywordSfxDemo2} durationInFrames={DEMO2_FRAMES} fps={DEMO2_FPS} width={1080} height={1920} />
      <Composition id="KeywordSfxDemo" component={KeywordSfxDemo} durationInFrames={DEMO_FRAMES} fps={DEMO_FPS} width={1080} height={1920} />
      <Composition id="SfxAudition" component={SfxAudition} durationInFrames={AUDITION_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="SfxAuditionExternal" component={SfxAuditionExternal} durationInFrames={AUDITION_EXT_FRAMES} fps={30} width={1920} height={1080} />
    </>
  );
};

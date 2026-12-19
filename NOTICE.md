# NOTICE · 素材来源与致谢

## 公开音效包：罐头笑声（`packs/canned-laughter`）

- 26 条真实观众笑声录音均来自 **Freesound**，并在各自的声音页面核验为 **Creative Commons Zero 1.0 Universal (CC0 1.0)**。
- CC0 允许复制、修改、发行、表演和商业使用，**无需署名或另行许可**。我们仍在此致谢：

  - **ShangusBurger / GameSoundCon 2024 Walla Recording Session（18 条）**  
    Voice Director / Recording Engineer / Sound Editor: **Shane Vincent**；录于 2024-10-30 美国 Burbank GameSoundCon 2024，上传者明确写明整场录制专门以 CC0 在线免费发布。  
    来源包：<https://freesound.org/people/ShangusBurger/packs/42101/>
  - **schroedel — audience laughing（8 条）**  
    2016-02-22 上传的礼堂观众笑声：从很轻到很响、带女声咯咯笑、带掌声和加长版。  
    来源包：<https://freesound.org/people/schroedel/packs/19116/>

- 包内保留了完整出处与许可证据：
  - `packs/canned-laughter/SOURCE-来源与许可.md`
  - `packs/canned-laughter/SOURCE-素材清单.csv`
  - `packs/canned-laughter/SOURCE-许可核验.json`
  - `packs/canned-laughter/SOURCE-原始manifest.json`
  - `packs/canned-laughter/BUILD.json`（原始 MP3 哈希、生成 WAV 哈希、时长、响度与增益记录）
- 使用的源文件为 Freesound 公开 **HQ 预览 MP3**；`tools/import_cc0_canned_laughter.py` 将其解码为 44.1 kHz / 16-bit / stereo PCM WAV，并仅做响度增益归一（目标约 -20 dBFS RMS，峰值上限 -1 dBFS）。未做剪接、EQ 或降噪。CC0 允许此类修改与再分发。
- 如需 Freesound 的原始高规格 WAV，可登录对应声音页面从原始条目下载（同属 CC0）；相关页面链接见来源文档。
- 许可核验基于上传者在 Freesound 页面作出的 CC0 声明及包内留存的页面证据（核验日期 2026-12-19），不等同于独立的法务权属担保；正式商业使用建议保留证据并做常规法务确认。

## 字体／图标／代码

- 插件代码与公开仓库内随附资源采用 MIT 许可，见 `LICENSE`。
- `icon.png` / `icon.svg` 由即梦 Dreamina 按维护者提供的参考生成，随插件一并提供。

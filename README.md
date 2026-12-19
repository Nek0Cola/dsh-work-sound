# dsh工作音效

给 DeepSeek Harness 的侧边栏工作音效台：随机音效池、随机变调、分板块与单动作静音、随机试听。公开仓库自带 **CC0 1.0「罐头笑声」音效包**：26 条真实观众笑声录音，覆盖经典观众席、咯咯轻笑、爆笑反应、哄堂大笑、假笑整活等随机池。

> 非 DeepSeek 官方插件，仅个人娱乐用途。当前针对 DSH `0.3.0-rc.4` 的 Web / Desktop profile 接口实现，DSH 升级后可能需要适配。

## 音效包：罐头笑声

- 26 条真实观众笑声，**26/26 在各自 Freesound 页面核验为 CC0 1.0 Universal**，可复制、修改、发行、表演和商业使用，无需署名或另行许可。
- 两组来源：
  - **ShangusBurger / GameSoundCon 2024（18 条）**：现场 Walla 录制，上传者明确写明整卷专门以 CC0 免费发布；致谢 Voice Director / Recording Engineer / Sound Editor **Shane Vincent**。
  - **schroedel — audience laughing（8 条）**：礼堂观众席笑声，从很轻到很响、带女声咯咯笑、带掌声和加长版。
- 音频由 Freesound 公开 HQ 预览 MP3 解码为 **44.1 kHz / 16-bit / stereo PCM WAV**，仅做响度增益归一（目标约 -20 dBFS RMS，峰值上限 -1 dBFS），未剪接、未做 EQ／降噪。CC0 允许此类修改与再分发。
- 6 个池：`audience` 经典观众席(8)、`giggle` 咯咯轻笑(11)、`burst` 爆笑反应(10)、`roar` 哄堂大笑(9)、`fake` 假笑整活(2)、`all` 全部罐头笑声(26)。
- 默认映射：任务开始→`giggle`，任务完成→`roar`，执行命令→`burst`，改文件→`fake`，读取查询→`giggle`，联网检索→`roar`，委派协作→`audience`，其他工具→`all`。
- 完整来源、逐条许可证据、原始哈希与转换记录见 `packs/canned-laughter/SOURCE-*`、`BUILD.json` 与根目录 [NOTICE.md](NOTICE.md)。

## 功能

| 模块 | 说明 |
|---|---|
| 音效包接口 | `packs/index.json` → `packs/<id>/manifest.json`；Host 校验后提供只读清单 `/dsh-site-soundscape/packs.json`、白名单 WAV 路由 `/dsh-site-soundscape/packs/<packId>/<soundId>.wav` 和图标 `/dsh-site-soundscape/icon.png`。 |
| 随机音效池 | 每个动作在 manifest 中指向一个池；每次从该池均匀抽取，连续两次不会重复同一片段；可选多个主题池与一个 `all` 池。 |
| 随机变调 | 每次实际播放（含预览）在 `[-pitchRange, +pitchRange]` 半音内独立随机，`playbackRate = 2^(半音/12)`；默认 ±4，可调 0–12，0 关闭且不消耗音高随机数。 |
| 静音与预览 | 总开关、开工/工具两个板块各自的一键静音、每个动作独立静音；静音立即停掉对应自动声部且不出现在音效下拉里；预览仍可点播并高亮。 |
| 事件桥 | 订阅当前对话的 `turn/start`、`tool/call`、`turn/end`，按工具类别派发；历史/回放/重复 `seq` 不触发；后台会话与子代理自身调用不配音。 |
| 音频实现 | 纯浏览器 Web Audio，无第三方 npm 运行时依赖；空闲 60 秒自动挂起，下一次手势或事件自动恢复；拦截自动播放时显示唤醒入口。 |
| 图标 | `icon.png`（512×512）与内嵌同图的 `icon.svg`；由即梦 Dreamina 按维护者提供的参考生成。 |

## 再添加音效包

1. 准备可公开再分发的素材（原创合成／自录，或 CC0、公共领域等并保留来源证据）。
2. 新建 `packs/<pack-id>/`，放 `audio/<ascii>.wav` 与 `manifest.json`。结构与 `packs/canned-laughter/manifest.json` 相同：
   - `sounds[]`：`{ id, name, file: "audio/<ascii>.wav", gain }`；
   - `pools[]`：非空音效 id 列表，可设多个主题池与 `all`；
   - `defaults`：`taskStart`、`taskEnd`、`tool.shell`、`tool.write`、`tool.read`、`tool.research`、`tool.delegate`、`tool.other` 均指向有效池。
3. 把 `<pack-id>` 加入 `packs/index.json` 的 `packs` 数组，重载插件即可出现在音效包下拉。
4. 更新 `NOTICE.md`、素材来源文档、README 截图与 `tests/scaffold.test.mjs`。

Host 校验：包 id `^[a-z0-9][a-z0-9-]*$`；音效/池 id `^[a-zA-Z0-9][a-zA-Z0-9_-]*$` 且不重复；`file` 只能 `audio/<ascii>.wav`、存在且不逃出包目录；每个池非空且只引用已声明音效；`defaults` 覆盖 8 个动作并指向已声明池；`gain` 限制 0.05–2。只为通过校验的 `(packId,soundId)` 注册精确只读路由，默认沿用 DSH `auth: required`。清单一律 `no-store`，WAV 与图标 `max-age=3600, immutable`。支持同时注册多个音效包，在面板下拉中切换。

## 安装（DSH）

本地目录安装，由 DSH 插件管理器链接到本目录，**不要直接复制进 `node_modules`**：

```text
plugin_manager action="install_bundle" target="<本目录的绝对路径>"
```

安装后即可使用自带「罐头笑声」包。若更新的是同路径文件，可调用 `plugin_manager action="set_plugin" target="include:site-soundscape" enabled=true` 重新组合；刷新 DSH 窗口/右侧栏即可。

## 仓库结构

```
.
├── .gitattributes / .gitignore
├── package.json                 插件清单（DSH bundle + Web client）
├── cordis.patch.yml             注册 @local/site-soundscape 行
├── index.js                     Host：清单校验、只读静态路由
├── client.js                    Client：随机池/变调/静音引擎、事件桥、右侧栏 UI
├── icon.png / icon.svg          插件图标
├── locale/{zh,en}.json          插件管理器标题与说明
├── NOTICE.md                    CC0 来源、署名致谢与内容说明
├── packs/
│   ├── index.json               公开注册表 ["canned-laughter"]
│   └── canned-laughter/
│       ├── manifest.json        26 条、6 个池、默认映射
│       ├── BUILD.json           原始/输出哈希、时长、响度与增益记录
│       ├── SOURCE-*             来源与许可、素材清单、逐条 CC0 核验、原始 manifest
│       └── audio/001.wav…026.wav
├── tools/import_cc0_canned_laughter.py  从 CC0 素材包重建罐头笑声 WAV/manifest
├── tests/scaffold.test.mjs      离线测试
├── README.md / AGENT_INSTALL.md
└── LICENSE                      MIT（代码与公开仓库资源）
```

## 开发者检查

```powershell
node --test tests/scaffold.test.mjs
```

## 许可

- 插件代码与公开仓库内随附资源采用 MIT 许可，详见 [LICENSE](LICENSE)。
- `packs/canned-laughter/` 的 26 条观众笑声录音为 **CC0 1.0 Universal**；虽无署名义务，完整来源与致谢见 [NOTICE.md](NOTICE.md) 及 `packs/canned-laughter/SOURCE-来源与许可.md`。

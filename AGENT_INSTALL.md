# 给安装 Agent：dsh工作音效（自带 CC0 罐头笑声）

你是帮助用户安装本地 DSH 插件的编码 Agent。此仓库/Release 是一个完整 DSH bundle：

- 包名 `@local/site-soundscape`，显示名 **dsh工作音效**
- 自带公开音效包 **罐头笑声**（`packs/canned-laughter`）：26 条真实观众笑声，全部在 Freesound 对应页面核验为 CC0 1.0；6 个随机池，已包含 44.1 kHz / 16-bit / stereo WAV
- 无第三方 npm 运行时依赖、无 install/build 脚本、不请求外部网络、不读取凭据
- 仅个人娱乐用途，非 DeepSeek 官方插件；针对 DSH 0.3.0-rc.4 的 Web/Desktop profile 测试

## 安装步骤

1. 把仓库或 Release 源码包解压/克隆到用户可读、不会被清理的位置。目录里应直接看到 `package.json`、`index.js`、`client.js`、`cordis.patch.yml`、`packs/index.json`、`packs/canned-laughter/manifest.json`、`locale/` 与 `icon.*`。
2. 在可修改 DSH profile 的会话/权限下调用：

   ```text
   plugin_manager action="install_bundle" target="<目录的绝对路径>"
   ```

   读取返回结果，确认 `application` 为 `applied`。如果提示 `already-installed`：更新的是同一路径文件时，用 `plugin_manager action="set_plugin" target="include:site-soundscape" enabled=true` 重新组合；若是另一份新目录，先按 DSH 插件管理流程移除旧包再安装。
3. 让用户刷新/重新打开 DSH 窗口（Desktop 可 `Ctrl+R`）。旧页签可能缓存旧标题/旧音效，必要时关掉右侧栏页签后再点对话顶栏小喇叭重新打开。

## 验收清单

- **插件管理页 → 已安装插件**：出现「dsh工作音效」，版本与 `package.json` 一致；图标是蓝发鲸鱼娘大耳朵闭眼享受音乐；**没有**「包元信息错误」。
- **右侧栏 → 音效包下拉**：有「罐头笑声」。选中后任务开始显示「咯咯轻笑」、任务完成显示「哄堂大笑」、执行命令显示「爆笑反应」、改文件显示「假笑整活」、读取查询显示「咯咯轻笑」、联网检索显示「哄堂大笑」、委派协作显示「经典观众席」、其他工具显示「全部罐头笑声」。
- **池内名单**：展开可看到 `001 观众笑声·突出女声咯咯笑` 等共 26 条；`真实哄堂大笑` 应出现在多个池中。
- **首次无声**：提醒用户点任意一行 ▶ 随机试听或点击一次页面以解除浏览器自动播放限制；状态应变绿色「扩声已就绪」。
- **Node 自检（可选）**：在目录运行 `node --test tests/scaffold.test.mjs`（预期全部通过）。

## 许可与内容

- 代码 MIT；罐头笑声录音 CC0 1.0，来源与致谢见根目录 `NOTICE.md` 和 `packs/canned-laughter/SOURCE-来源与许可.md`。
- 部分录包含少量人群交谈、突然爆笑或搞怪假笑；在办公室/夜间使用建议先调低音量。

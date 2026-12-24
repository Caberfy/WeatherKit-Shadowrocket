<h1 align="center">WeatherKit for Shadowrocket</h1>

<p align="center">
  <strong>v6.4.0 正式版</strong> · iPhone + Apple Watch · 2026-12-24<br>
  <a href="https://github.com/Caberfy/WeatherKit-Shadowrocket/releases/tag/v6.4.0">GitHub Release</a> · <a href="https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/WeatherKit-Watch.srmodule">模块直链</a> · <a href="https://github.com/Caberfy/WeatherKit-Shadowrocket/tree/native-v6/watch">手表安装说明</a> · <a href="CHANGELOG.md">更新日志</a> · <a href="LICENSE">Apache-2.0</a>
</p>

中国大陆城市默认显示彩云美标 AQI，保留苹果实况和气温。支持分钟降水卡片、原生降水地图和 Apple Watch 联动。新加坡空气质量沿用当地数据。

默认关闭天气、功能列表、解码提示和地图进度等诊断通知。无需关闭 Shadowrocket 的系统通知权限，其他模块的通知设置保持不变。

## 扫码安装

已订阅 **Watch v6.3 或 v6.3.1** 的用户，在小火箭「配置 → 模块」中更新原模块，确认名称含 **v6.4.0**。重新使用或编译当前配置，再重新连接。无需重新扫码或重装已正常工作的证书。

首次安装或从 v4、v5、v6.2 切换时，先停用旧天气模块，再扫码或添加下方地址。只启用一份天气模块。请先了解 HTTPS 解密范围和数据来源。 [查看解密范围与数据使用说明](https://github.com/Caberfy/WeatherKit-Shadowrocket/blob/native-v6/README.md#数据与实现)

<p align="center"><a href="https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/install.png"><img src="https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/install.png" alt="用 Shadowrocket 扫码添加 iPhone 和 Apple Watch 联动版" width="250"></a></p>

```text
https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/WeatherKit-Watch.srmodule
```

地图色带由 Open-Meteo 区域模型预报生成，非实测雷达。城市页的分钟降水柱状图与地图使用不同数据，显示情况取决于地点、雨势和系统。

**手表实测**　国行 iPhone 搭配港版 Apple Watch，在手表上单独安装与手机相同的 Shadowrocket CA 证书后，气温、国内城市美标 AQI 和降水信息均正常显示。v6.3.1 已有手机和手表真机反馈。v6.4.0 的静音改动通过离线回放，实机复测结果待补充。 [查看证书检查步骤](https://github.com/Caberfy/WeatherKit-Shadowrocket/blob/native-v6/watch/README.md#先检查证书)

[正式版源码与测试](https://github.com/Caberfy/WeatherKit-Shadowrocket/tree/native-v6) · [完整更新日志](https://github.com/Caberfy/WeatherKit-Shadowrocket/blob/native-v6/CHANGELOG.md) · [反馈问题](https://github.com/Caberfy/WeatherKit-Shadowrocket/issues/new?template=problem.md)

---

<details>
<summary>旧版 v4 · 仅需国标 AQI 的 iPhone 用户可展开查看</summary>

以下说明及二维码仅对应 main 分支保留的 v4 国标订阅。请勿与联动版同时启用。

## v4 国标版扫码安装

用 Shadowrocket 扫描下方二维码，确认添加远程模块。点击二维码可查看原图。

<p align="center">
  <a href="https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/main/assets/shadowrocket-install.png"><img src="assets/shadowrocket-install.png" width="285" height="285" alt="使用 Shadowrocket 扫码安装 WeatherKit 长期订阅模块"></a>
</p>

**在同一台手机上安装**时，复制下方地址，在「配置 → 模块 → ＋」中粘贴。

```text
https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/main/WeatherKit-WK3.srmodule
```

二维码和上方地址都指向 `main` 分支。这份订阅只跟随 v4 国标版。安装前请确认设备已配置 HTTPS 解密，并了解下方的[数据使用说明](#数据使用说明)。

## v4 更新与启用

1. **已安装 GitHub 版**，在「配置 → 模块」中选择「更新模块」。从旧临时链接迁移时，先停用旧模块，再扫码添加。
2. **确认版本**，模块名称末尾应为 `GitHub v4`。只启用一份处理同一天气接口的模块。
3. **刷新脚本**，回到「配置」，点击当前配置，选择「使用配置」或「编译配置」。重新连接后打开天气 App，查看城市详情。

默认启用诊断通知。看到以 **WK3 v4** 开头的通知，说明新版响应脚本已运行。需要回退时，参见[历史版本与固定链接](CHANGELOG.md)。

## v4 功能

| 功能 | GitHub v4 的行为 |
| --- | --- |
| 空气质量 | 中国大陆默认使用彩云国标 AQI 和污染物浓度。境外 v3 请求保留当地空气质量。 |
| 分钟降水 | 优先保留有效的原始预报，在彩云支持的地区补查缺失数据，包括新加坡。 |
| 降水通知 | 显示未来 60 分钟内预计有降水的分钟数，以及预计多久后开始。 |
| 地图点位 | 尝试向大陆地点响应补入空气质量，沿用兼容的国标刻度版本。地图圆点仍待真机确认。 |

### 怎样看降水通知

- **未来60分钟降水 0 分钟** 表示当前一小时的 60 个分钟点都没有预测到降水。
- **仅覆盖 20/60 分钟** 表示只有部分时段有有效数据，余下时段未知。
- **彩云无有效分钟数据** 表示未能取得可用序列。请结合通知中的网络状态判断。

统计从当前整分钟起，逐分钟计算降水强度大于零的时间，雨雪都计入。弱降水时，天气 App 可能不展示降水卡片。旧版的「分钟回读 85」仅代表写回的记录数。

### 怎样检查空气质量地图

在天气 App 内切换到「空气质量」图层，点选一个大陆城市，分别查看空气质量卡片、地图圆点和通知。

- 「单点 AQ」表示单独请求空气质量。「实况补点」和「综合补点」表示脚本尝试向其他天气响应补入空气质量。这类请求也可能来自天气列表或小组件。
- 通知同时显示「已写入并回读」和「国标 AQI」数值时，脚本已验证响应内的指数。地图圆点是否显示该值还取决于客户端。
- [苹果的空气质量地图](https://support.apple.com/zh-cn/105038)继续使用原有图层，底色与卡片的来源及更新时间可能不同。

## v4 参数

WeatherKit v3 的默认参数为 `Notify=1&Index=CN&Rain=1&Pin=1`。可以在自己的模块副本中调整。更新远程模块时，本地修改可能被覆盖。

| 参数 | 设置 |
| --- | --- |
| `Index=CN` | 彩云中国 AQI，刻度为 `HJ6332012`。可改用 `EU` 计算欧盟 EAQI，或用 `US` 取彩云美国 AQI。 |
| `Pin=0` | 关闭未显式请求空气质量时的地点补齐。 |
| `Rain=0` | 关闭分钟预报处理。 |
| `Notify=0` | 关闭 WK3 诊断通知。 |

## 数据使用说明

- 模块将 `weatherkit.apple.com` 加入 HTTPS 解密范围。v3 脚本在设备上处理天气响应，向彩云查询时会发送所查地点的经纬度和语言，可能涉及当前位置、收藏城市及后台刷新地点。
- 本仓库分发模块和脚本，不接收上述天气请求或定位信息。请勿在公开文件或反馈中提交个人令牌、含定位的 URL、完整请求头或抓包原件。
- 模块包含四条网络规则，其中一条限制部分 Apple 网络的 QUIC 流量。启用前可查看[完整模块](WeatherKit-WK3.srmodule)。第三方服务的覆盖范围、配额和可用性可能变化。

## v4 测试与来源

在仓库根目录使用 Node.js 运行离线回放测试，无需个人密钥或网络连接。

```sh
node tests/replay.cjs
```

[测试](tests/replay.cjs)覆盖 WK3 二进制与 JSON、地点补齐、国标刻度、分钟统计和异常处理。真机显示问题可通过[问题模板](https://github.com/Caberfy/WeatherKit-Shadowrocket/issues/new?template=problem.md)反馈。

本项目基于 [NSRingo/WeatherKit v4.0.0-beta5](https://github.com/NSRingo/WeatherKit/releases/tag/v4.0.0-beta5)。本仓库的 GitHub v4 是模块版本。WeatherKit v3 是苹果接口版本。模块固定引用本仓库的 [WK3 响应脚本](WK3Local.js)，其余五条脚本规则引用上游 beta5。

感谢 VirgilClyne、WordlessEcho、001、hhh2210 及其他上游贡献者。修改说明见[更新日志](CHANGELOG.md)和脚本文件头，沿用 [Apache-2.0 许可证](LICENSE)。

</details>

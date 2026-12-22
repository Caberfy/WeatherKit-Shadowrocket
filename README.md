# WeatherKit for Shadowrocket · v5 Preview

为 iPhone 天气补充分钟降水和国标 AQI。预览版增加了一个在 Safari 中使用的降水地图，还会尝试在苹果原生天气地图上标注地点读数。

[安装预览版](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/preview-v5/WeatherKit-WK3-Preview.srmodule) · [更新日志](CHANGELOG.md) · [返回 v4 正式版](https://github.com/Caberfy/WeatherKit-Shadowrocket/releases/tag/v4) · [反馈问题](https://github.com/Caberfy/WeatherKit-Shadowrocket/issues/new?template=problem.md)

## 安装

请先停用 v4 和其他处理同一天气接口的模块，再用 Shadowrocket 扫码。预览版有独立的订阅地址，现有 v4 订阅不会自动切换。

<p><a href="https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/preview-v5/assets/v5-preview.png"><img alt="Shadowrocket v5 预览版安装二维码" width="228" src="assets/v5-preview.png"></a></p>

在同一台手机上可复制下面的地址，粘贴到「配置 → 模块 → ＋」。

```text
https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/preview-v5/WeatherKit-WK3-Preview.srmodule
```

1. 确认模块名末尾为 **v5 Preview**，使用已配置 HTTPS 解密的 Shadowrocket。重新使用或编译当前配置，再连接。
2. 打开天气 App，查看想测试的城市，等待天气刷新。
3. 点开 **WK3 v5** 通知，或在 Safari 地址栏完整输入 `http://wk3.test/`。该地址由本机模块响应，保留开头的 `http://`。可以加入收藏。
4. 通过右上角的地点菜单选择最近查询的点位。下方可查看本机分钟曲线。点击「加载周边地图」后，用播放键或滑块观察变化。

**回退**　停用预览版，重新启用 [v4 订阅](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/main/WeatherKit-WK3.srmodule) 并重新连接。请只启用一个版本。

## 地图怎么看

| 内容 | 数据来源及时间 |
| --- | --- |
| 未来一小时 | Open-Meteo 周边 7 × 7 个采样点，色带按相邻网格插值。每一帧的数字是该 15 分钟时段的累计量，单位为毫米。首尾时段可能跨出一小时边界。 |
| 雷达回放 | RainViewer 最近约一小时的历史雷达观测。深色遮罩表示缺少雷达覆盖。 |
| 本机分钟预报 | 苹果的有效原预报优先，缺失时尝试用彩云补齐。用时间戳统计每分钟的降水，空缺时段不计入干燥分钟。彩云强度单位为毫米/小时。 |
| 空气质量 | 大陆默认使用彩云中国 AQI，并在可用时单列 PM₂.₅ 浓度。境外 WK3 空气质量保留原数据。 |

在地点菜单中直接选预设城市，或展开「搜索更多城市」查找其他地点，可独立查看区域图。查看本地分钟数据时，请选带国家代码和坐标的最近地点。不同来源的分辨率和更新时间不同，局部网格有降水时，所选点仍可能是干燥的。

## 苹果原生地图试验

在天气 App 打开一个城市，再进入空气质量或降水地图。回到 Safari，重新载入本地页面并展开「苹果地图试验记录」。

- 预览版尝试在匹配的 PNG 瓦片上叠加大陆国标 AQI 或彩云分钟降水强度。降水图需要可识别的帧时间。仅标注有对应本地读数的地点，保留苹果底图与时间轴。
- 页面显示最近一次处理结果。如果一直显示「尚未遇到匹配的苹果图块请求」，说明没有匹配到脚本支持的请求，或使用了缓存图块。
- 已用模拟 PNG 和浏览器画布验证标注逻辑。苹果实际请求格式、Shadowrocket 脚本画布能力及真机地图显示仍待验证。安装本模块不会为苹果地图新增官方的一小时时间线。

## 开关和数据使用

`WK3 weather v3` 的参数为 `Notify=1&Index=CN&Rain=1&Pin=1&Chart=1`。需要自定义时，请修改本机副本。

| 参数 | 作用 |
| --- | --- |
| `Notify=1` | 同一国家或地区代码的带地图通知在 90 秒内减少重复推送。有降水的预报优先。设为 `0` 关闭通知，设为 `2` 保留逐条通知。 |
| `Chart=0` | 停止写入本地点位缓存。已有数据可能继续显示至过期。 |
| `Rain=0` | 停止处理 WK3 分钟降水。 |
| `Pin=0` | 关闭在未明确请求空气质量时的补齐尝试。 |
| `Index=CN` | 彩云中国 AQI。还可选择 `US` 或 `EU`，原生地图试验只标注国标 AQI。 |

- [预览模块](WeatherKit-WK3-Preview.srmodule) 在 v4 的 `weatherkit.apple.com` 外增加 `weather-map.apple.com` 和 `weather-map2.apple.com` 两个 HTTPS 解密域名。保留 v4 的四条网络规则，包括针对部分 Apple 流量的 QUIC 限制。
- 使用彩云补查天气时会向彩云提供所查地点的经纬度及语言。本机缓存最多保存 10 个地点，坐标保留两位小数。仅展示一小时内更新的地点，后续写入时淘汰过期记录。缓存位于 Shadowrocket 的持久存储中。通知链接只含随机地点编号。
- 加载周边地图会向 Open-Meteo 请求约 0.1 度取整位置附近的预报网格，向 OpenStreetMap 请求底图。雷达回放会请求 RainViewer 图块。搜索词会提交给 Open-Meteo。预设城市和搜索结果在选中后直接加载。仓库不会接收个人天气数据。
- 模块内的本地页面由 [RainPage.js](RainPage.js) 提供。[rain.html](rain.html) 可单独保存，适合在桌面浏览器查看区域预报和雷达，不读取手机缓存。

## 验证与来源

在分支根目录运行 `node tests/replay.cjs`。安装了 Python Playwright 和 Chrome 时，还可运行 `python tests/map_preview.py` 检查本地页面和模拟瓦片。

基于 [NSRingo/WeatherKit v4.0.0-beta5](https://github.com/NSRingo/WeatherKit/releases/tag/v4.0.0-beta5)，遵循 [Apache-2.0](LICENSE)。感谢 VirgilClyne、WordlessEcho、001、hhh2210 及其他上游贡献者。

[彩云分钟预报](https://docs.caiyunapp.com/weather-api/v2/v2.6/2-minutely.html) · [Open-Meteo](https://open-meteo.com/) · [Weather data by RainViewer](https://www.rainviewer.com/) · [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)

# WeatherKit for Shadowrocket · v6.4.0 正式版

[模块直链](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/WeatherKit-Watch.srmodule) · [安装与手表证书说明](watch/README.md) · [更新日志](CHANGELOG.md) · [GitHub Release](https://github.com/Caberfy/WeatherKit-Shadowrocket/releases/tag/v6.4.0)

中国大陆城市默认显示彩云美标 AQI，保留苹果实况和气温。支持分钟降水卡片、原生降水地图和 Apple Watch 联动。新加坡空气质量沿用当地数据。

> [!IMPORTANT]
> 地图色带由 Open-Meteo 区域模型预报生成，非实测雷达。城市页的分钟降水柱状图与地图使用不同数据，显示情况取决于地点、雨势和系统。

## 安装与更新

已订阅 **Watch v6.3 或 v6.3.1** 的用户，在小火箭「配置 → 模块」中更新原模块，确认名称含 **v6.4.0**。重新使用或编译当前配置，再重新连接。无需重新扫码或重装已正常工作的证书。

首次安装或从 v4、v5、v6.2 切换时，先停用旧天气模块，再扫码或添加下方地址。只启用一份天气模块。请先了解 HTTPS 解密范围和数据来源。 [数据与实现](#数据与实现)

<p align="center"><a href="https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/install.png"><img src="watch/install.png" alt="用 Shadowrocket 扫码添加 iPhone 和 Apple Watch 联动版" width="250"></a></p>

```text
https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/WeatherKit-Watch.srmodule
```

默认关闭天气、功能列表、解码提示和地图进度等诊断通知。无需关闭 Shadowrocket 的系统通知权限，其他模块的通知设置保持不变。 打开手机「天气」的城市详情，查看 AQI (US) 和分钟预报。要播放降水动画，请进入全屏降水地图，在支持的区域选择「1 小时」并点播放。手表端请看[安装和复测步骤](watch/README.md)。

**旧版入口**　[v6.2 手机预览版](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/WeatherKit-Native.srmodule) · [v5 网页版](https://github.com/Caberfy/WeatherKit-Shadowrocket/tree/preview-v5) · [v4 国标版](https://github.com/Caberfy/WeatherKit-Shadowrocket/releases/tag/v4)。以上订阅保持独立，更新旧版地址不会切换到联动版。

v6.3.1 已有手机和手表真机反馈。v6.4.0 的静音改动通过离线回放，实机复测结果待补充。

## 真机测试记录

以下是 2026-12-23 在 iPhone（iOS 27.3）上记录的结果。[Apple Watch 的测试记录](watch/README.md#真机验证)单独列出。

| 功能 | 中国大陆 | 新加坡 |
| --- | --- | --- |
| 分钟降水柱状图 | 两处地点均显示，能看出雨势变化 | 已显示 |
| 停雨提示 | 已显示预计停雨时间，也能同时提示短暂停雨和再次开始的时间 | 已显示预计停雨时间 |
| 空气质量卡片 | 已显示 AQI (US) 数值、等级和色带指针 | 保留原有数据源 |
| 原生一小时降水地图 | 仍待确认全屏播放 | 已有播放成功的反馈 |

以上记录只确认界面显示和播放情况。降水卡片和空气质量卡片的测试不涵盖地图图层，预报时间的准确性也需另行核对。

## 空气质量与降水

**中国大陆的空气质量卡片默认使用彩云美标 AQI**。数据来自[彩云实况](https://docs.caiyunapp.com/weather-api/v2/v2.6/1-realtime.html)同一份响应。模块将 `aqi.usa` 和对应的 `EPA_NowCast` 标尺写入天气，开启诊断后通知同时给出 `aqi.chn` 和 PM₂.₅ 浓度（如有）。美标字段缺失时保留原空气质量数据。通知标题里的 CN 代表地点。其他地区沿用原有空气质量数据。

- 若仍需国标，可使用[国标模块](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/WeatherKit-Native-CN.srmodule)。两版只启用一份。原生地图上的空气质量底色仍由苹果提供，兼容的彩色 PNG 可以叠加带 US 或 CN 的点位读数。
- 不同站点、预报模型、时间和统计方法可能给出不同数值。模块不对指数加权，也不按大小选取读数。主污染物信息取决于数据源能提供的字段。
- **下雨时也能测分钟图**。在城市详情看未来一小时降水强度，柱高反映雨势。想看一小时以后的降水概率，可轻点每小时天气预报，选择「降水概率」。模块保留苹果原有的逐小时预报。新加坡和中国大陆均未列入[苹果官方的未来一小时预报地区](https://support.apple.com/zh-cn/105038)，地图能播放也可能没有分钟图。
- **诊断通知里的四个百分比**取自[彩云分钟预报](https://docs.caiyunapp.com/weather-api/v2/v2.6/2-minutely.html)。例如 `彩云每30分 90% 70% | 20% 5%`，从预报起点开始，依次对应 0–30、30–60、60–90、90–120 分钟。竖线分开两个小时。只有写入并读回彩云预报且四段概率齐全、预报足够新时才显示。原有苹果分钟数据可用时优先保留。

## 如何判读通知

本版默认静音。排查时可在本地副本中仅将相关规则的 `Notify=0` 改为 `Notify=1`，重新应用配置后重连。天气 v2、v3，功能列表及两条地图规则分别控制。排查完改回 `0`。只想日常使用时无需修改。

看到 **A✓ B– C✓ D✓ · 3 时刻**，表示脚本已经给这片区域生成过三个不同时刻的图块。**不用等 B**。各字母独立记录，横线只表示最近 10 分钟未记录到对应事件。应用使用缓存时，屏幕有画面也可能没有新请求。

| 标记 | 最近 10 分钟内记录到的事件 |
| --- | --- |
| A✓ | 模块已把区域加入一小时地图的覆盖响应。 |
| B✓ | 收到常规预报图请求，原样放行。直接请求一小时图时可能没有 B。 |
| C✓ | 至少为一个地图时刻生成了有效的 KTX 图块。 |
| D✓ | 已为至少三个不同时刻生成图块。同一时刻的多块拼图和重复请求只计一次。 |

- **错过通知时**，回到刚才的城市详情。下次带分钟预报的天气请求完成、网格就绪后，城市通知也会带上地图进度。若使用缓存，可能需要等下一次刷新。此前 v6 的记录不会导入。
- **判断是否能播放时**，请看全屏降水地图有没有「1 小时」，再看播放或拖动时色块是否随时间变化。地图通知的时间范围是已生成图块的最早和最晚时刻（北京时间）。播放器可能提前加载，D✓ 无法证明已显示动画或数据连续覆盖整小时。
- **看到彩色方框时**，方框边缘可能是模型网格边界。框外斜纹不表示无雨。彩云的「未来 60 分钟降水 X 分钟」是单点统计，与地图使用的区域预报来源不同。
- **看到 A0 或 C0 时**，覆盖编码、图块参数、格式或时间字段尚未匹配。普通 12 小时时间轴保留原样。

同一预报区域内的重复提醒会合并。多个区域同时更新时可收到合并提示。地图状态只保存在小火箭本机，通知不显示经纬度、原始链接或请求头。反馈时只需说明版本、进度行、能否选「1 小时」以及画面是否变化。

## 数据与实现

- 中国大陆和新加坡的 WK3 分钟预报请求会触发区域预报准备。大陆按 0.25 度取整，新加坡使用固定城市中心，在约 130 公里的范围内向 [Open-Meteo](https://open-meteo.com/en/docs) 请求 7 × 7 个逐小时预报点。包含常用城市和后台刷新，最多缓存 6 个区域，按需刷新。向彩云查询分钟或空气质量数据时仍会发送查询地点的坐标和语言。
- 保留苹果原有图层和播放器。模块针对 `weatherkit.apple.com`、`weather-map.apple.com` 和 `weather-map2.apple.com` 启用解密，仅对这三个天气域名限制 QUIC，另拦截天气分析事件。天气和地图脚本不上传苹果鉴权信息。短时缓存地理位置和预报数据位于小火箭本地。
- [NativeRadar.js](NativeRadar.js) 尝试扩展识别到的 GeoJSON 雷达覆盖范围。对符合条件的 `precipitationRadarMap` 请求，基于实际 `frameTime` 和 Web Mercator 瓦片坐标生成 KTX 1 格式的 ASTC 8×8 图块。遇到陌生格式、过期网格或时间范围以外的请求时保留原请求。常规预报图只用于判断播放路径。
- 时间插值以逐小时累计降水为约束，使用单调三次 Hermite 曲线的导数估计强度，在空间上对网格做双线性插值。以 [Marshall–Palmer 关系](https://training.weather.gov/nwstc/NEXRAD/RADAR/3-1.htm)近似换算为显示强度。不能从这些数据还原真实雨团的精确边缘、移动速度或雨雪相态。
- 中国大陆默认使用彩云美标 AQI。空气质量试验只在兼容的彩色 PNG 上标注，数值型图块直接放行。没有引入 Safari 页面。

## 解码示例

下图用新加坡周边的 Open-Meteo 数据和模拟的 7 个时间点生成，再用独立 ASTC 解码器读取后着色。它演示脚本的输出，未使用 iPhone 录屏。所有时间均为 UTC+8。

<p><img src="assets/sg-model.gif" alt="新加坡区域模型预报图块的解码回放" width="390"></p>

## 测试

在分支根目录运行以下三个离线测试，无需密钥或实机。

```sh
node watch/replay.cjs
node tests/replay.cjs
node tests/native.cjs
```

测试覆盖默认静音、手机与手表天气、双标 AQI、连续降雨、第二小时降水概率、遗漏通知后的状态恢复、不同区域独立计数、重复时刻去重、十分钟过期、天气产品回读、区域网格准备失败时的单点预报、覆盖文件局部修改、时序插值守恒、256 与 512 像素图块、过期处理和普通图层透传。

可选测试 `python tests/map_labels.py` 使用 Playwright 与 Chrome，验证兼容 PNG 的国标和美标标记。

参考 [苹果天气地图说明](https://support.apple.com/zh-cn/guide/iphone/iph0960651f5/ios)、[苹果地区支持范围](https://support.apple.com/zh-cn/105038)、[公开的地图请求格式](https://github.com/DainisGorbunovs/hover-calendar/blob/main/Sources/MenuCalendar/WeatherMapEndpoint.swift) 与 [KTX 规范](https://registry.khronos.org/KTX/specs/1.0/ktxspec.v1.html)。本项目由社区维护，没有苹果官方兼容性保证。

本项目基于 [NSRingo/WeatherKit v4.0.0-beta5](https://github.com/NSRingo/WeatherKit/releases/tag/v4.0.0-beta5)，感谢 VirgilClyne、WordlessEcho、001、hhh2210 等上游贡献者，沿用 [Apache-2.0](LICENSE)。区域天气数据来自 [Open-Meteo](https://open-meteo.com/)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 标明来源，经过空间采样、时序插值及图块编码。

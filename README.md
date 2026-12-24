# WeatherKit for Shadowrocket · v6.2 Native

**原生降水动画试验**　目标是在 iPhone 天气的降水图层上使用现有的「1 小时」播放器。打开天气 App 即可测试，无需另开网页。

[预览模块](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/WeatherKit-Native.srmodule) · [更新日志](CHANGELOG.md) · [返回 v4 正式版](https://github.com/Caberfy/WeatherKit-Shadowrocket/releases/tag/v4) · [v5 网页版](https://github.com/Caberfy/WeatherKit-Shadowrocket/tree/preview-v5)

> [!IMPORTANT]
> 本模块生成的是区域模型降水预报。地图里的色带来自 Open-Meteo 逐小时预报的计算结果，无法代表真实雷达观测，也不适合用作灾害预警。地图播放、城市页分钟图和空气质量卡片是三个独立功能，具体呈现受地点和系统版本影响。

## Apple Watch 联动版

**2026-12-24 · v6.3.1 已有真机验证。** 国行 iPhone 搭配港版 Apple Watch 的测试中，手表最初能看到城市，却提示“当前天气不可用”。在手表上单独安装与 iPhone 相同的 Shadowrocket CA 证书后，测试者确认气温、国内城市美标 AQI 和降水信息均正常显示。

[查看手表安装说明与二维码](watch/README.md) · [查看更新记录](CHANGELOG.md)

手表版已包含手机功能。使用手表版时，请先停用下方的 v6.2 模块，两份订阅只启用一份。

## 安装与试用

**已安装 v6**　订阅地址和二维码沿用旧版。进入小火箭「配置 → 模块 → 更新模块」，确认名称含 v6.2。对当前配置点「使用配置」或「编译配置」，再重新连接。无需添加第二份模块。

1. 在 Shadowrocket 里先停用 v4、v5 和其他匹配相同天气接口的模块，再扫码或添加下方预览版地址。
2. 确认启用的是 **v6.2 Native**，保持 HTTPS 解密开启，重新使用或编译当前配置后重连。
3. 完全退出再打开苹果天气，先进入**新加坡**或**成都**的城市详情。收到「网格已就绪」后再打开全屏天气地图。确保 Shadowrocket 能显示通知。
4. 选「降水」，放大至城区。轻点地图底部显示时间轴，若显示「12 小时」，点它尝试切换到「1 小时」，然后点播放。只看当前定位的点可能看不到雨区，建议看整个城区和周边。

<p><a href="https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/assets/v6-native.png"><img alt="安装 v6.2 Native 预览版" src="assets/v6-native.png" width="228"></a></p>

```text
https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/WeatherKit-Native.srmodule
```

若要恢复原生数据，停用本模块并重新连接。需要切回原模块时，仅启用 v4 或 v5 中的一个。系统可能继续使用已缓存的覆盖范围，直到下次刷新。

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

**中国大陆的空气质量卡片默认使用彩云美标 AQI**。数据来自[彩云实况](https://docs.caiyunapp.com/weather-api/v2/v2.6/1-realtime.html)同一份响应。模块将 `aqi.usa` 和对应的 `EPA_NowCast` 标尺写入天气，通知同时给出 `aqi.chn` 和 PM₂.₅ 浓度（如有）。美标字段缺失时保留原空气质量数据。通知标题里的 CN 代表地点。其他地区沿用原有空气质量数据。

- 若仍需国标，可使用[国标模块](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/WeatherKit-Native-CN.srmodule)。两版只启用一份。原生地图上的空气质量底色仍由苹果提供，兼容的彩色 PNG 可以叠加带 US 或 CN 的点位读数。
- 不同站点、预报模型、时间和统计方法可能给出不同数值。模块不对指数加权，也不按大小选取读数。主污染物信息取决于数据源能提供的字段。
- **下雨时也能测分钟图**。在城市详情看未来一小时降水强度，柱高反映雨势。想看一小时以后的降水概率，可轻点每小时天气预报，选择「降水概率」。模块保留苹果原有的逐小时预报。新加坡和中国大陆均未列入[苹果官方的未来一小时预报地区](https://support.apple.com/zh-cn/105038)，地图能播放也可能没有分钟图。
- **通知里的四个百分比**取自[彩云分钟预报](https://docs.caiyunapp.com/weather-api/v2/v2.6/2-minutely.html)。例如 `彩云每30分 90% 70% | 20% 5%`，从预报起点开始，依次对应 0–30、30–60、60–90、90–120 分钟。竖线分开两个小时。只有写入并读回彩云预报且四段概率齐全、预报足够新时才显示。原有苹果分钟数据可用时优先保留。

## 如何判读通知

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
- 保留苹果原有图层和播放器。模块针对 `weatherkit.apple.com`、`weather-map.apple.com` 和 `weather-map2.apple.com` 启用解密，保留 v4 的四条网络规则。天气和地图脚本不上传苹果鉴权信息。短时缓存地理位置和预报数据位于小火箭本地。
- [NativeRadar.js](NativeRadar.js) 尝试扩展识别到的 GeoJSON 雷达覆盖范围。对符合条件的 `precipitationRadarMap` 请求，基于实际 `frameTime` 和 Web Mercator 瓦片坐标生成 KTX 1 格式的 ASTC 8×8 图块。遇到陌生格式、过期网格或时间范围以外的请求时保留原请求。常规预报图只用于判断播放路径。
- 时间插值以逐小时累计降水为约束，使用单调三次 Hermite 曲线的导数估计强度，在空间上对网格做双线性插值。以 [Marshall–Palmer 关系](https://training.weather.gov/nwstc/NEXRAD/RADAR/3-1.htm)近似换算为显示强度。不能从这些数据还原真实雨团的精确边缘、移动速度或雨雪相态。
- 中国大陆默认使用彩云美标 AQI。空气质量试验只在兼容的彩色 PNG 上标注，数值型图块直接放行。没有引入 Safari 页面。

## 解码示例

下图用新加坡周边的 Open-Meteo 数据和模拟的 7 个时间点生成，再用独立 ASTC 解码器读取后着色。它演示脚本的输出，未使用 iPhone 录屏。所有时间均为 UTC+8。

<p><img src="assets/sg-model.gif" alt="新加坡区域模型预报图块的解码回放" width="390"></p>

## 测试

在分支根目录运行以下两个离线测试，无需密钥或实机。

```sh
node tests/replay.cjs
node tests/native.cjs
```

测试覆盖双标 AQI、连续降雨、第二小时降水概率、遗漏通知后的状态恢复、不同区域独立计数、重复时刻去重、十分钟过期、天气产品回读、区域网格准备失败时的单点预报、覆盖文件局部修改、时序插值守恒、256 与 512 像素图块、过期处理和普通图层透传。

可选测试 `python tests/map_labels.py` 使用 Playwright 与 Chrome，验证兼容 PNG 的国标和美标标记。

参考 [苹果天气地图说明](https://support.apple.com/zh-cn/guide/iphone/iph0960651f5/ios)、[苹果地区支持范围](https://support.apple.com/zh-cn/105038)、[公开的地图请求格式](https://github.com/DainisGorbunovs/hover-calendar/blob/main/Sources/MenuCalendar/WeatherMapEndpoint.swift) 与 [KTX 规范](https://registry.khronos.org/KTX/specs/1.0/ktxspec.v1.html)。预览版属于社区试验，没有苹果官方兼容性保证。

本项目基于 [NSRingo/WeatherKit v4.0.0-beta5](https://github.com/NSRingo/WeatherKit/releases/tag/v4.0.0-beta5)，感谢 VirgilClyne、WordlessEcho、001、hhh2210 等上游贡献者，沿用 [Apache-2.0](LICENSE)。区域天气数据来自 [Open-Meteo](https://open-meteo.com/)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 标明来源，经过空间采样、时序插值及图块编码。

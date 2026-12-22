# WeatherKit for Shadowrocket · v6 Native

**原生降水动画试验**　目标是在 iPhone 天气的降水图层上使用现有的「1 小时」播放器。打开天气 App 即可测试，无需另开网页。

[预览模块](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/WeatherKit-Native.srmodule) · [更新日志](CHANGELOG.md) · [返回 v4 正式版](https://github.com/Caberfy/WeatherKit-Shadowrocket/releases/tag/v4) · [v5 网页版](https://github.com/Caberfy/WeatherKit-Shadowrocket/tree/preview-v5)

> [!IMPORTANT]
> 本模块生成的是区域模型降水预报。地图里的色带来自 Open-Meteo 逐小时预报的计算结果，无法代表真实雷达观测，也不适合用作灾害预警。已验证请求回放、图块格式和独立解码。iOS 27.3 是否启用一小时时间轴以及是否接受这些图块，尚待真机验证。

## 安装与试用

1. 在 Shadowrocket 里先停用 v4、v5 和其他匹配相同天气接口的模块，再扫码或添加下方预览版地址。
2. 确认启用的是 **v6 Native**，保持 HTTPS 解密开启，重新使用或编译当前配置后重连。
3. 完全退出再打开苹果天气，先进入**新加坡**或**成都**的城市详情。收到「原生预报网格已就绪」后再打开全屏天气地图。确保 Shadowrocket 能显示通知。
4. 选「降水」，放大至城区。轻点地图底部显示时间轴，若显示「12 小时」，点它尝试切换到「1 小时」，然后点播放。只看当前定位的点可能看不到雨区，建议看整个城区和周边。

<p><a href="https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/assets/v6-native.png"><img alt="安装 v6 Native 预览版" src="assets/v6-native.png" width="228"></a></p>

```text
https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/WeatherKit-Native.srmodule
```

若要恢复原生数据，停用本模块并重新连接。需要切回原模块时，仅启用 v4 或 v5 中的一个。系统可能继续使用已缓存的覆盖范围，直到下次刷新。

## 如何判读通知

| 通知 | 能确认的事情 |
| --- | --- |
| 原生预报网格已就绪 | 已取得附近 49 个预报采样点。与「未来 60 分钟降水」的单点统计分开。 |
| A · 已补入一小时预报区域 | 遇到可识别的雷达覆盖文件或地图元数据，已在本地响应里加入可绘制区域。 |
| B · 收到常规预报图 | 看到了普通预报图请求。放大到城区检查时间轴开关。 |
| C · 已返回首个 KTX 雷达图块 | 苹果播放器请求了带时间的对应图块，脚本已构造首个响应。 |
| D · 已返回 3 个不同时刻的预报图块 | 脚本已为至少三个时间点构造响应。播放器可能提前加载，仍需直接观察画面。 |

A0、C0 表示覆盖编码、图块格式或时间字段尚未匹配。通知会去重，顺序可能不同。若只有 B 或一直停留在 12 小时，可能是缓存、系统的地区判断或接口不同。**本模块不会把 12 小时的时间刻度强行改成一小时。**

反馈时只需说明模块版本、是否出现「1 小时」、出现过的提示字母以及画面能否播放。不要上传定位、完整 URL、原始请求头或抓包。

## 数据与实现

- 中国大陆和新加坡的 WK3 分钟预报请求会触发区域预报准备。大陆按 0.25 度取整，新加坡使用固定城市中心，在约 130 公里的范围内向 [Open-Meteo](https://open-meteo.com/en/docs) 请求 7 × 7 个逐小时预报点。包含常用城市和后台刷新，最多缓存 6 个区域，按需刷新。向彩云查询分钟或空气质量数据时仍会发送查询地点的坐标和语言。
- 保留苹果原有图层和播放器。模块针对 `weatherkit.apple.com`、`weather-map.apple.com` 和 `weather-map2.apple.com` 启用解密，保留 v4 的四条网络规则。天气和地图脚本不上传苹果鉴权信息。短时缓存地理位置和预报数据位于小火箭本地。
- [NativeRadar.js](NativeRadar.js) 尝试扩展识别到的 GeoJSON 雷达覆盖范围。对符合条件的 `precipitationRadarMap` 请求，基于实际 `frameTime` 和 Web Mercator 瓦片坐标生成 KTX 1 格式的 ASTC 8×8 图块。遇到陌生格式、过期网格或时间范围以外的请求时保留原请求。常规预报图只用于判断播放路径。
- 时间插值以逐小时累计降水为约束，使用单调三次 Hermite 曲线的导数估计强度，在空间上对网格做双线性插值。以 [Marshall–Palmer 关系](https://training.weather.gov/nwstc/NEXRAD/RADAR/3-1.htm)近似换算为显示强度。不能从这些数据还原真实雨团的精确边缘、移动速度或雨雪相态。
- 中国大陆默认保留彩云国标 AQI。空气质量试验只在兼容的彩色 PNG 上标注，数值型图块直接放行。没有引入 Safari 页面。

## 解码示例

下图用新加坡周边的 Open-Meteo 数据和模拟的 7 个时间点生成，再用独立 ASTC 解码器读取后着色。它演示脚本的输出，未使用 iPhone 录屏。所有时间均为 UTC+8。

<p><img src="assets/sg-model.gif" alt="新加坡区域模型预报图块的解码回放" width="390"></p>

## 测试

在分支根目录运行以下两个离线测试，无需密钥或实机。

```sh
node tests/replay.cjs
node tests/native.cjs
```

测试覆盖天气产品回读、区域网格准备失败时的单点预报、覆盖文件局部修改、时序插值守恒、256 与 512 像素图块、过期处理和普通图层透传。

参考 [苹果天气地图说明](https://support.apple.com/zh-cn/guide/iphone/iph0960651f5/ios)、[苹果地区支持范围](https://support.apple.com/zh-cn/105038)、[公开的地图请求格式](https://github.com/DainisGorbunovs/hover-calendar/blob/main/Sources/MenuCalendar/WeatherMapEndpoint.swift) 与 [KTX 规范](https://registry.khronos.org/KTX/specs/1.0/ktxspec.v1.html)。预览版属于社区试验，没有苹果官方兼容性保证。

本项目基于 [NSRingo/WeatherKit v4.0.0-beta5](https://github.com/NSRingo/WeatherKit/releases/tag/v4.0.0-beta5)，感谢 VirgilClyne、WordlessEcho、001、hhh2210 等上游贡献者，沿用 [Apache-2.0](LICENSE)。区域天气数据来自 [Open-Meteo](https://open-meteo.com/)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 标明来源，经过空间采样、时序插值及图块编码。

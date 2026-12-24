# iPhone 与 Apple Watch 联动 · v6.4.0 正式版

[模块直链](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/WeatherKit-Watch.srmodule) · [GitHub Release](https://github.com/Caberfy/WeatherKit-Shadowrocket/releases/tag/v6.4.0) · [更新日志](../CHANGELOG.md)

中国大陆城市默认显示彩云美标 AQI，保留苹果实况和气温。支持分钟降水卡片、原生降水地图和 Apple Watch 联动。新加坡空气质量沿用当地数据。

默认关闭天气、功能列表、解码提示和地图进度等诊断通知。无需关闭 Shadowrocket 的系统通知权限，其他模块的通知设置保持不变。

## 安装和更新

已订阅 **Watch v6.3 或 v6.3.1** 的用户，在小火箭「配置 → 模块」中更新原模块，确认名称含 **v6.4.0**。重新使用或编译当前配置，再重新连接。无需重新扫码或重装已正常工作的证书。

首次安装或从 v4、v5、v6.2 切换时，先停用旧天气模块，再扫码或添加下方地址。只启用一份天气模块。请先了解 HTTPS 解密范围和数据来源。 [查看数据使用说明](../README.md#数据与实现)

<p align="center"><a href="https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/install.png"><img src="install.png" alt="用 Shadowrocket 扫码添加 iPhone 和 Apple Watch 联动版" width="250"></a></p>

```text
https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/WeatherKit-Watch.srmodule
```

在手机「天气」打开一个中国大陆城市，等空气质量卡片显示 AQI (US)。手机和手表保持连接，五分钟内在手表上打开同一城市，核对气温并切换到空气质量视图。两端位置和刷新时间可能不同。表盘小组件可能稍后才刷新。

## 真机验证

**2026-12-24 · v6.3.1 联动测试通过。** 测试组合为国行 iPhone 14 Pro（iOS 27.3）与港版 Apple Watch Series 12。此前手表能同步城市列表，经手机联网时却提示“当前天气不可用”。在手表上单独安装与 iPhone 当前使用的同一张 Shadowrocket CA 证书后，测试者反馈以下三项均正常显示。

| 手表「天气」App | 复测结果 |
| --- | --- |
| 当前天气和气温 | 正常显示 |
| 中国大陆城市的美标 AQI | 正常显示 |
| 降水信息 | 正常显示 |

本次结果来自这组设备的实际使用反馈。不同地区和系统版本可提供的视图可能不同。手表若通过独立网络直接获取天气，手机模块可能无法处理该请求。

## 先检查证书

若手机正常、手表只显示城市，先在手表的「设置 → 通用 → 描述文件」中检查是否有与手机匹配的证书。iPhone 上的「系统已信任」只说明手机端的状态。参见 [iRingo 手表说明](https://nsringo.github.io/guide/apple-watch.html)和 [Apple 关于手表证书的说明](https://developer.apple.com/library/archive/qa/qa1948/_index.html)。

1. 确认手表已与手机配对。在小火箭当前配置的「HTTPS 解密 → 证书」中核对现有 CA，无需删除或重新生成。
2. 如果手表缺少该证书，且你接受扩大系统信任范围，可使用已有证书的安装入口。若页面只有「导出 CA 证书」，仅在能确认导出的是**不含私钥的公共证书**时才保存到本机并打开。系统出现设备选择时，选择 Apple Watch，按提示完成安装。
3. 若无法确认文件内容、只提供私钥包，或系统没有提供手表安装选项，请停止这一步。请勿分享证书文件、私钥或密码，也无需关闭 TLS 校验。

## 用原生天气检查结果

- **手机分钟图**　未来一小时预计有明显降水时，查看城市页上方的雨势柱状图。干燥或微雨时系统可能隐藏卡片。
- **手机地图**　先看城市详情，再点开降水地图。切换到「1 小时」，播放或拖动时间轴，看色块是否随时间变化。地图色带由 Open-Meteo 区域模型预报生成，非实测雷达。城市页的分钟降水柱状图与地图使用不同数据，显示情况取决于地点、雨势和系统。
- **手表天气**　直接看手表「天气」里的气温和空气质量。若只看到城市或「当前天气不可用」，在手表上打开一个未缓存的城市，检查手机小火箭里是否出现新的 `weatherkit.apple.com` 连接和证书错误。可暂时停用本模块作对照。
- **独立网络**　若手表单独连接 Wi-Fi 或蜂窝网络，天气请求可能绕过手机。此时可能仍有温度和当地空气质量，无法保证显示相同的美标数值。

## 可选诊断

本版默认静音。排查时可在本地副本中仅将相关规则的 `Notify=0` 改为 `Notify=1`，重新应用配置后重连。天气 v2、v3，功能列表及两条地图规则分别控制。排查完改回 `0`。只想日常使用时无需修改。

通知中的「设备未标明」表示请求头未明确标注设备。「原列表含 AQ」只表明功能列表中有空气质量。天气数据「已写入并回读」表示脚本已处理响应，最终显示请以手表为准。开启诊断可能在锁屏显示气温、空气质量和降水信息。请勿分享定位、完整请求、证书或密钥。

## 与 v6.2 的差别

- 保留 iPhone 端国别判断、美标 AQI、分钟降水和原生地图脚本。取消对 `tthr.apple.com` 及 `tether.edge.apple` 的整域拦截，将 QUIC 限制缩小到天气接口和两个天气地图域名。若手机上原有功能受影响，停用本模块并重新启用 v6.2 即可。
- WeatherKit v2、v3 分别使用对应的数据格式。中国大陆统一采用彩云美标，不根据硬件销售地切换。针对能识别的手表请求以及简短实况请求，跳过地图预取，新增取数最多等待约 3 秒，取数失败时保留已有内容。其他请求保持手机处理方式。
- 先保留苹果已有实况。手表或简短请求缺少整块实况时，仅在请求明确包含实况、接口版本和地区相同、地点四舍五入到小数点后两位相同，且近期苹果实况仍在有效期内时，才尝试补回。仅适用于中国大陆和新加坡的兼容 FlatBuffer 数据。可用实况不会被覆盖。美标 AQI 允许在 v2 和 v3 间复用。
- 新增缓存仅存在小火箭本地，每组最多 8 条，5 分钟后停止复用。保存约略位置、天气数据和时间等，日志不输出请求头、完整网址或经纬度。沿用[原有数据服务](../README.md#数据与实现)，不会将天气数据发送至 GitHub。

v6.3.1 已有手机和手表真机反馈。v6.4.0 的静音改动通过离线回放，实机复测结果待补充。

在仓库根目录使用 `node watch/replay.cjs` 做离线回放。参考[苹果手表天气说明](https://support.apple.com/zh-cn/guide/watch/apd07ec24f9e/watchos)、[苹果开发者关于手表联网的说明](https://developer.apple.com/documentation/watchos-apps/keeping-your-watchos-app-s-content-up-to-date)及[上游同类问题](https://github.com/orgs/NSRingo/discussions/6)。本版基于本项目 v6.2 与 NSRingo/WeatherKit beta5，沿用 [Apache-2.0](../LICENSE)。

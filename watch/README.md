# Apple Watch 联动试验 · v6.3

[安装试验版](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/WeatherKit-Watch.srmodule) · [返回 iPhone 版](../README.md) · [更新记录](../CHANGELOG.md)

这是独立的 Shadowrocket 模块。已完成两版天气响应的模拟回放和一次彩云实况联网核对，**尚未确认手表真机显示**。只在天气请求实际经过这台 iPhone 的 Shadowrocket 并完成 HTTPS 连接时生效。无法写入 watchOS 的系统数据库，也无法代替手表信任证书。

## 建议先做一次对照

1. 暂停旧的 WeatherKit 模块，其他设置保持原样。对当前配置选择「使用配置」或「编译配置」，重新连接。在手表上直接打开「天气」App，查看一个未打开过的城市。
2. 如果气温恢复，说明原模块或它的网络设置可能有关。若仍为空，先检查手表能否正常联网。城市列表会单独同步，不能据此确定天气数据已下载。
3. 保持旧版关闭，在小火箭中扫码或添加下方链接。**不要同时启用两份天气模块。** 重新应用配置并连接。不要为了试用而重建、导出或发送证书。

<p><a href="install.png"><img src="install.png" width="228" alt="安装 Watch v6.3 试验版"></a></p>

```text
https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/WeatherKit-Watch.srmodule
```

先在手机「天气」打开一个中国大陆城市，等到有美标 AQI 的通知。五分钟内，手机和手表保持连接，在手表「天气」打开同一城市。先确认气温、天气状况能显示，再轻点屏幕切换到空气质量视图。表盘小组件可能稍后才刷新。手机与手表查询坐标不一定完全相同。

## 判断连接情况

- **WK3 v6.3 · Watch · v2 或 v3** 表示小火箭收到了带手表标识的天气响应。看通知里有无温度、AQI 和「已写入并回读」。这只能验证脚本处理了数据，不能确认手表已经显示。
- **设备未标明** 表示请求头里没有明确的设备标识。不能由此断定是手表或手机。重复的相同提示在 90 秒内会合并。
- **没有新通知** 可能来自缓存、手表独立联网，或 HTTPS 连接未完成。保持手机天气关闭，在手表上打开另一个城市。查看小火箭连接记录里是否有新的 `weatherkit.apple.com` 连接和 TLS 或证书错误。无需分享完整网址、请求头或定位。
- **停用后恢复，开启又空白且出现证书错误** 时，先停用本模块恢复天气。[iRingo 的手表说明](https://nsringo.github.io/guide/apple-watch.html)提到走解密路径时手表也要信任同一证书。只有决定接受这项系统信任变更时，才考虑在小火箭当前配置的「HTTPS 解密 → 证书」中使用已有 CA 的安装入口。若系统提供 Apple Watch 目标，核对来源后才选择。安装信任根会影响其他由该 CA 签发的连接。请勿安装第三方根证书、上传证书私钥或关闭 TLS 校验。若没有 Apple Watch 选项，不要强行操作。
- 若单独连接 Wi-Fi 或蜂窝网络时恢复，说明独立连接能取得苹果数据。这一路径可能完全绕过手机，无法保证显示相同的美标数值。

## 与 v6.2 的差别

- 保留 iPhone 端国别判断、美标 AQI、分钟降水和原生地图脚本。取消对 `tthr.apple.com` 及 `tether.edge.apple` 的整域拦截，将 QUIC 限制缩小到天气接口和两个天气地图域名。若手机上原有功能受影响，停用本模块并重新启用 v6.2 即可。
- WeatherKit v2、v3 分别使用对应的数据格式。中国大陆统一采用彩云美标，不根据硬件销售地切换。针对能识别的手表请求、旧版接口以及简短实况请求，跳过地图预取，新增取数最多等待约 3 秒，取数失败时保留已有内容。其他请求保持手机处理方式。
- 先保留苹果已有实况。手表或简短请求缺少整块实况时，仅在请求明确包含实况、接口版本和地区相同、地点四舍五入到小数点后两位相同，且近期苹果实况仍在有效期内时，才尝试补回。仅适用于中国大陆和新加坡的兼容 FlatBuffer 数据。可用实况不会被覆盖。美标 AQI 允许在 v2 和 v3 间复用。
- 新增缓存仅存在小火箭本地，每组最多 8 条，5 分钟后停止复用。保存约略位置、天气数据和时间等，日志不输出请求头、完整网址或经纬度。沿用[原有数据服务](../README.md#数据与实现)，不会将天气数据发送至 GitHub。
- 通知可包含温度和 AQI，通知镜像与手表原生天气卡片是独立功能。若不想在锁屏看到这些数值，请关闭小火箭的通知预览。

在仓库根目录使用 `node watch/replay.cjs` 做离线回放。参考[苹果手表天气说明](https://support.apple.com/zh-cn/guide/watch/apd07ec24f9e/watchos)、[苹果开发者关于手表联网的说明](https://developer.apple.com/documentation/watchos-apps/keeping-your-watchos-app-s-content-up-to-date)及[上游同类问题](https://github.com/orgs/NSRingo/discussions/6)。本版基于本项目 v6.2 与 NSRingo/WeatherKit beta5，沿用 [Apache-2.0](../LICENSE)。

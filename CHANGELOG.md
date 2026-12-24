# 更新日志

联动正式版沿用 Watch 订阅。v4、v5 和 v6.2 的地址保持独立。日期按北京时间记录。

## v6.4.0 · iPhone 与 Apple Watch 正式版 · 2026-12-24

[发布页](https://github.com/Caberfy/WeatherKit-Shadowrocket/releases/tag/v6.4.0) · [订阅模块](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/WeatherKit-Watch.srmodule) · [扫码安装](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/install.png) · [安装说明](https://github.com/Caberfy/WeatherKit-Shadowrocket/tree/native-v6/watch)

- 默认关闭天气、功能列表、解码提示和地图进度等诊断通知。无需关闭 Shadowrocket 的系统通知权限，其他模块的通知设置保持不变。
- 中国大陆城市默认显示彩云美标 AQI，保留苹果实况和气温。支持分钟降水卡片、原生降水地图和 Apple Watch 联动。新加坡空气质量沿用当地数据。
- 已订阅 **Watch v6.3 或 v6.3.1** 的用户，在小火箭「配置 → 模块」中更新原模块，确认名称含 **v6.4.0**。重新使用或编译当前配置，再重新连接。无需重新扫码或重装已正常工作的证书。
- 地图色带由 Open-Meteo 区域模型预报生成，非实测雷达。城市页的分钟降水柱状图与地图使用不同数据，显示情况取决于地点、雨势和系统。
- v6.3.1 已有手机和手表真机反馈。v6.4.0 的静音改动通过离线回放，实机复测结果待补充。开关诊断前后的天气响应与七个不同时刻的地图图块一致。

## v6.3.1 Watch 独立试验 · 2026-12-24

[安装与分设备排查](watch/README.md) · [原订阅二维码](watch/install.png)

- **Apple Watch 真机验证通过**。手表单独安装与 iPhone 相同的 Shadowrocket CA 证书后，测试者确认当前天气、气温、国内城市美标 AQI 和降水信息均正常显示。补充了[手表证书检查与复测说明](watch/README.md#真机验证)。
- 手机完整预报请求不再因使用 v2 而跳过分钟预报和地图网格准备。手机与手表仍使用各自的处理逻辑。
- 兼容下划线分隔的设备标识。为带手表标识的大陆逐小时天气请求尝试补入美标 AQI，修改功能列表后移除旧长度、校验和缓存头。
- 通知区分功能列表、AQ 请求或补入、分钟雨势和网格状态。保留 v6.2 地图脚本与订阅。

## v6.3 Watch 独立试验 · 2026-12-24

[安装及诊断方法](watch/README.md) · [二维码](watch/install.png)

- 分离出 Apple Watch 试验模块，保留原有 v6.2 订阅及脚本。收窄 QUIC 规则，移除两个额外的域名拦截。
- v2 和 v3 共用彩云美标 AQI。轻量请求复用同地点近期读数，实况缺失时可尝试补回有效的同版本苹果数据。已存在的温度、风、湿度等字段保持原值。
- 增加设备标识与接口版本提示。该版通过离线回放和真实彩云数据核对。手表真机结果见上方 v6.3.1 记录。手表独立联网或 HTTPS 连接失败时，手机端模块无法直接同步数据。

## v6.2 Native · 2026-12-23

[美标模块](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/WeatherKit-Native.srmodule) · [安装二维码](assets/v6-native.png) · [可选国标模块](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/WeatherKit-Native-CN.srmodule)

- 原生试验版原订阅切换至彩云美标 AQI。大陆城市通知并列显示同一份实况里的美标、国标与 PM₂.₅ 浓度。新增保留国标的独立订阅，两版请勿同时启用。
- 兼容的彩色空气质量图块显示带有 US 或 CN 的点位读数。苹果原有底色保持不变。
- 彩云分钟预报通知增加前后两个小时的四段降水概率。保留原生一小时地图动画与逐小时预报，分钟图仍由系统决定是否显示。
- 补充两种标尺的回读、连续降雨、第二小时降雨与图块标记测试。
- 补充[真机测试记录](README.md#真机测试记录)。中国大陆已确认分钟降水柱状图、短暂停雨后再次降雨的时间提示，以及 AQI (US) 数值、等级和色带指针。新加坡已确认分钟降水柱状图和停雨提示。

## v6.1 Native · 2026-12-23

[更新模块](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/WeatherKit-Native.srmodule) · [安装二维码](assets/v6-native.png) · [判读通知](README.md#如何判读通知)

- 地图进度合并为一行。错过某次提醒后，可在后续地图通知或带有网格数据的城市刷新通知中查看最近 10 分钟的记录。
- 按预报区域分别统计。常规图 B 不再受其他区域的图块请求影响。C 和 D 只计入实际参与渲染的网格，每个地图时刻仅计一次。
- 地图进度提示附上生成图块的时间范围。三个时刻、跨度达到一小时分别提示，系统预加载也能触发提示。
- 新增通知无法送达、跨区域切换、重复图块和过期回放测试。保留原有模型、图块编码和原生时间轴，未确认真机全程播放。

## v6 Native · 2026-12-22

[模块](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/WeatherKit-Native.srmodule) · [二维码](assets/v6-native.png) · [安装与验证](README.md)

- 直接处理原生降水地图请求，移除网页入口和网页跳转通知。保留 v5 的分钟时间校正、重复通知抑制以及国标 AQI。
- 新增地图覆盖范围处理、带 `frameTime` 的雷达图块响应和阶段提示。常规 12 小时预报继续使用苹果原始响应。
- 增加中国大陆与新加坡的 Open-Meteo 网格预报，基于每小时累计量生成区域模型动画。它不提供真实未来雷达观测。
- 增加覆盖范围和图块回放测试。已对成都、新加坡公开坐标的样本做独立解码，尚未确认 iPhone 的时间轴开关和渲染结果。

## v5 Preview · 2026-12-22

[独立网页预览版和更新日志](https://github.com/Caberfy/WeatherKit-Shadowrocket/tree/preview-v5)保留了 Safari 地图、雷达回放和本地分钟曲线。

## GitHub v4 · 2026-12-22

[固定版模块](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/a20ea5fe31f4a047899b0e0175bc89b294273e4e/WeatherKit-WK3.srmodule) · [版本源码](https://github.com/Caberfy/WeatherKit-Shadowrocket/tree/a20ea5fe31f4a047899b0e0175bc89b294273e4e) · [与 v3 比较](https://github.com/Caberfy/WeatherKit-Shadowrocket/compare/7af9699c9e98a7e80ecb4307fe0d4428fd760179...a20ea5fe31f4a047899b0e0175bc89b294273e4e)

### 空气质量

- 中国大陆默认改用彩云提供的中国 AQI 和污染物浓度，使用 `HJ6332012` 刻度。原响应如果带有同一刻度的版本后缀，保留该后缀。仍可用 `Index=EU` 切回欧盟 EAQI。
- WeatherKit v2 规则也指定彩云中国指数。v3 在境外保留当地空气质量数据。
- 新增 `Pin=1`。在大陆地点仅请求实况，或同时请求实况和逐时预报时，尝试补齐缺少的空气质量。通知可区分「单点 AQ」「实况补点」和「综合补点」。
- 地图继续使用苹果的原有图层。已通过模拟地点响应的读写测试，尚未在 iPhone 上确认地图圆点是否采用补齐后的数值。

### 分钟降水

- 取消 v3 分钟预报仅限中国大陆的限制，扩展至上游彩云适配器支持的地区，包括新加坡。优先保留有效的原始分钟预报。
- 通知从显示写回记录数改为统计未来 60 分钟内的降水分钟数。预计稍后开始降水时，显示距离首个降水分钟的时间。雨雪均计入。
- 按时间去重并排除窗口外的记录。数据覆盖不足时显示覆盖分钟数，缺失或无效的序列不会被当作整小时无降水。

### 兼容性与验证

- 优先使用请求的 `country`，缺少时读取响应里的地点国家代码，避免将界面语言误当成地点。无法确定地区时保留原响应。
- 新增[离线回放测试](https://github.com/Caberfy/WeatherKit-Shadowrocket/blob/v4/tests/replay.cjs)，覆盖二进制与 JSON 回读、国标刻度、地点补齐、地区隔离、降水时间窗口和单项失败。
- 使用公开城市中心坐标验证了大陆彩云 AQI 和新加坡分钟预报的取数与回读。降水卡片、地图圆点的实际显示仍取决于设备和天气 App。

## GitHub v3 · 2026-12-22

[固定版模块](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/7af9699c9e98a7e80ecb4307fe0d4428fd760179/WeatherKit-WK3.srmodule) · [版本源码](https://github.com/Caberfy/WeatherKit-Shadowrocket/tree/7af9699c9e98a7e80ecb4307fe0d4428fd760179)

- 首次将模块及修改后的 WK3 响应脚本托管到本仓库。模块使用长期地址，脚本按 Git 提交固定版本，解除对临时下载地址的依赖。
- 接入六条脚本规则，在中国大陆补充 WeatherKit v3 空气质量和分钟降水，默认以彩云污染物浓度计算欧盟 EAQI。
- 兼容 Shadowrocket 的二进制响应，分别校验空气质量和分钟预报的写回结果。增加诊断通知，显示 AQ 指数和分钟记录数。
- 兼容小数和百分数两种概率格式，改进降水描述识别和结束时间处理。

## 回退方法

停用现有 WeatherKit 模块，在「配置 → 模块 → ＋」中粘贴对应版本的固定版模块链接。确认仅启用一个版本，再重新使用或编译当前配置。要恢复跟随更新，请改回[长期订阅地址](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/main/WeatherKit-WK3.srmodule)。

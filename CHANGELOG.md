# 更新日志

版本号与上游 iRingo 独立，日期按北京时间记录。首页推荐联动版，main 分支原有的 v4 国标订阅地址保留。

## v6.4.0 · iPhone 与 Apple Watch 正式版 · 2026-12-24

[发布页](https://github.com/Caberfy/WeatherKit-Shadowrocket/releases/tag/v6.4.0) · [订阅模块](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/WeatherKit-Watch.srmodule) · [扫码安装](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/native-v6/watch/install.png) · [安装说明](https://github.com/Caberfy/WeatherKit-Shadowrocket/tree/native-v6/watch)

- 默认关闭天气、功能列表、解码提示和地图进度等诊断通知。无需关闭 Shadowrocket 的系统通知权限，其他模块的通知设置保持不变。
- 中国大陆城市默认显示彩云美标 AQI，保留苹果实况和气温。支持分钟降水卡片、原生降水地图和 Apple Watch 联动。新加坡空气质量沿用当地数据。
- 已订阅 **Watch v6.3 或 v6.3.1** 的用户，在小火箭「配置 → 模块」中更新原模块，确认名称含 **v6.4.0**。重新使用或编译当前配置，再重新连接。无需重新扫码或重装已正常工作的证书。
- 地图色带由 Open-Meteo 区域模型预报生成，非实测雷达。城市页的分钟降水柱状图与地图使用不同数据，显示情况取决于地点、雨势和系统。
- v6.3.1 已有手机和手表真机反馈。v6.4.0 的静音改动通过离线回放，实机复测结果待补充。开关诊断前后的天气响应与七个不同时刻的地图图块一致。

## 分支动态 · 2026-12-24

[v6.3.1 Apple Watch 联动版](https://github.com/Caberfy/WeatherKit-Shadowrocket/tree/native-v6/watch) 收到真机验证反馈。手表安装与 iPhone 相同的 Shadowrocket CA 证书后，气温、国内城市美标 AQI 和降水信息均正常显示。详见[联动分支更新日志](https://github.com/Caberfy/WeatherKit-Shadowrocket/blob/native-v6/CHANGELOG.md)。主分支 v4 的模块和订阅地址保持不变。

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
- 新增[离线回放测试](tests/replay.cjs)，覆盖二进制与 JSON 回读、国标刻度、地点补齐、地区隔离、降水时间窗口和单项失败。
- 使用公开城市中心坐标验证了大陆彩云 AQI 和新加坡分钟预报的取数与回读。降水卡片、地图圆点的实际显示仍取决于设备和天气 App。

## GitHub v3 · 2026-12-22

[固定版模块](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/7af9699c9e98a7e80ecb4307fe0d4428fd760179/WeatherKit-WK3.srmodule) · [版本源码](https://github.com/Caberfy/WeatherKit-Shadowrocket/tree/7af9699c9e98a7e80ecb4307fe0d4428fd760179)

- 首次将模块及修改后的 WK3 响应脚本托管到本仓库。模块使用长期地址，脚本按 Git 提交固定版本，解除对临时下载地址的依赖。
- 接入六条脚本规则，在中国大陆补充 WeatherKit v3 空气质量和分钟降水，默认以彩云污染物浓度计算欧盟 EAQI。
- 兼容 Shadowrocket 的二进制响应，分别校验空气质量和分钟预报的写回结果。增加诊断通知，显示 AQ 指数和分钟记录数。
- 兼容小数和百分数两种概率格式，改进降水描述识别和结束时间处理。

## 回退方法

停用现有 WeatherKit 模块，在「配置 → 模块 → ＋」中粘贴对应版本的固定版模块链接。确认仅启用一个版本，再重新使用或编译当前配置。要恢复跟随更新，请改回[长期订阅地址](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/main/WeatherKit-WK3.srmodule)。

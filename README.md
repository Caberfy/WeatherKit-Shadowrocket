# WeatherKit for Shadowrocket

基于 [NSRingo/WeatherKit v4.0.0-beta5](https://github.com/NSRingo/WeatherKit/releases/tag/v4.0.0-beta5) 的非官方适配，沿用 Apache-2.0 许可证。只适用于自行配置 HTTPS 解密的设备。

## 使用

1. 在 Shadowrocket 的「配置 → 模块 → ＋」中粘贴下方地址。
2. 停用其他匹配同一天气接口的模块，启用本模块并重新连接。
3. 打开天气 App 的中国大陆城市详情，查看空气质量来源和分钟降水通知。

[https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/main/WeatherKit-WK3.srmodule](https://raw.githubusercontent.com/Caberfy/WeatherKit-Shadowrocket/main/WeatherKit-WK3.srmodule)

## 功能和数据

本仓库提供模块和修改后的 v3 响应脚本。另五条规则使用上游 beta5 固定版本的请求和响应脚本。v3 脚本只处理中国大陆请求中指定的空气质量和分钟降水产品。彩云会收到所查询地点的经纬度和语言。脚本在设备上处理响应，不向本仓库上传天气请求或定位信息。不要把自己的令牌写入公开文件。

- 空气质量默认采用彩云污染物数据和 iRingo 欧盟 EAQI 算法。有效新数据使用新元数据。Index=CN 或 Index=US 可切换口径。
- 分钟降水默认开启。脚本按数组数值处理百分数与小数概率，尝试保留原有有效分钟序列。Rain=0 可关闭补齐。
- Notify=1 启用诊断通知。分钟回读数量反映脚本编码后重新读取的记录数，无法表明是否有雨或手机是否显示。Notify=0 可关闭诊断通知。
- 第三方天气服务的覆盖范围、接口、配额及系统兼容性可能变化。无法解码或生成有效数据时，脚本尝试保留对应原始产品。

脚本中的改动和许可说明见 [WK3Local.js](WK3Local.js) 与 [LICENSE](LICENSE)。上游贡献者包括 VirgilClyne、WordlessEcho、001、hhh2210 等。

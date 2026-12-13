# dsh-balance-chip

DeepSeek Harness（DSH）Web 桌面端插件：在会话输入框的工具行里显示 DeepSeek 账号余额，并按可调周期自动刷新。

## 效果

- 显示位置：「完全权限」右侧（插槽 `conversation.input.left`），形如 `¥500.22 ▾`。
- 悬停提示：充值余额、赠送余额（大于 0 时）、最近更新时间。
- 点击打开面板：余额明细、立即刷新按钮、刷新周期选择（30 秒 / 1 分钟 / 5 分钟 / 15 分钟 / 30 分钟 / 1 小时 / 关闭）。
- 默认 5 分钟刷新；切回前台且距上次刷新超过 60 秒会补刷一次。
- 未登录账号显示 `余额 --`；读取失败标红，若曾读到金额则保留上次金额并在面板内给出原因。

## 数据来源

DSH 已登录 DeepSeek 账号的客户端安全 Remote：`remote.account.getBalance`（充值钱包 + 赠送余额），与设置页「账号与余额」同源。不读取 API Key，不需要额外配置。

## 安装

这是普通的 DSH bundle，安装到当前 profile 即可：

1. 把本目录放到本机任意位置。
2. 在 DSH 的「插件」页选择「添加插件 / 安装本地目录」，或用插件管理工具安装该目录。
3. 安装后浏览器端会自动热加载，新开会话即可在输入框工具行看到余额芯片。

安装会把包以 `link:` 形式加入 profile，因此**不要删除或移动本目录**，否则插件失效。需要跟随 profile 持久保存时，把周期偏好改为写进插件 config 即可（当前为浏览器 `localStorage`，见「限制」）。

## 限制

- 只有已有会话的输入框会渲染该插槽；空白「新会话」首页需等会话开始后才出现。
- 刷新周期保存在浏览器 `localStorage`（键 `dsh.balance-chip.refresh-seconds`），只对同一来源生效；换端口、换浏览器、换设备或清空站点数据会回到默认 5 分钟。
- 依赖 `@deepseek-ai/dsh-client-ui-settings-account` 提供的账号 Remote（默认桌面配置已启用）；该包缺失时芯片不会出现。

更多说明见 [docs/DETAIL.md](docs/DETAIL.md)。

## 文件

| 文件 | 作用 |
|---|---|
| `index.js` | Host 半，空实现（只让 Client 入口进入 profile） |
| `client.js` | 浏览器半：余额轮询 store、芯片与设置面板 |
| `cordis.patch.yml` | bundle 的 Loader 插入行 |
| `locale/en.json`、`locale/zh.json` | 插件管理页标题与描述 |
| `docs/DETAIL.md` | 插件详情文档 |
| `icon.svg` | 插件图标 |

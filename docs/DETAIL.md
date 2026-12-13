# 余额显示（Balance chip）

在会话输入框的工具行里显示当前模型所走 DeepSeek 路由的余额，点击芯片可以设置自动刷新周期。

## 显示位置

芯片注册在 `conversation.input.left`，即输入框底部工具行左侧、权限（完全权限 / 只读等）与计划控件的右侧，与它们同一行。

## 显示规则

余额跟着当前会话选中的模型路由走：

- 选中 `deepseek-account`（账号额度）：显示账号钱包（充值余额 + 赠送余额），芯片形如 `¥12.34`。
- 选中 `deepseek-official`（API Key）：显示该 Key 的平台余额，芯片形如 `Key ¥110.00`。
- 选中其他 provider（如 SCNet 等非 DeepSeek 模型）：芯片不显示。

主余额为空时，账号未登录显示 `余额 --`，Key 未配置显示 `Key --`，读取失败显示 `余额 !` 并标红；如果之前读到过金额，失败时保留上次金额并在面板里说明原因。多个币种钱包用 ` · ` 连接；小额显示 `<¥0.01`，负数前带 `-`。

## 刷新周期

点击芯片打开面板：

- 面板顶部是刷新按钮，可立即刷新。
- 刷新周期选项：30 秒、1 分钟、5 分钟、15 分钟、30 分钟、1 小时、关闭。
- 默认 5 分钟。

周期设置保存在浏览器 `localStorage`（键 `dsh.balance-chip.refresh-seconds`），只影响本机当前浏览器来源，不会写入 DSH 配置。切换页面回到前台时，如果距上次刷新超过 60 秒会自动补一次刷新。

## 数据来源

- 账号路由：通过客户端安全的 `remote.account.getBalance` 读取已登录账号的充值余额与赠送余额。
- API Key 路由：插件 Host 半边注册只读路由 `/balance-chip/key-balance`，用 `ctx.deepseekAuth` 解析 API Key 并请求 DeepSeek 平台 `GET /user/balance`。Key 只存在于 Host 进程内，浏览器只拿到归一化后的钱包金额；路由默认要求已认证的 Peer。

## 限制

- 适用 DSH 版本：`^0.3.0-rc.1`（0.3.x）。
- 只有打开某个会话、输入框处于工具行状态时才会显示（输入框被展开为活动条时随工具行一起隐藏）。
- 空白「新会话」首页没有会话 id，插槽不渲染，需要会话开始后出现。
- 账号余额依赖 `@deepseek-ai/dsh-client-ui-settings-account`；Key 余额依赖 `@deepseek-ai/dsh-deepseek-auth` 与可用的 DeepSeek 凭据。
- 刷新周期偏好按浏览器来源保存，更换端口或清空站点数据后回到默认 5 分钟。

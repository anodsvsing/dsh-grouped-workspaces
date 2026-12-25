# 工作区分组（dsh-grouped-workspaces）

[English](README.en.md) | 中文

DeepSeek Harness（DSH）插件：在侧边栏的工作区列表之上增加一层用户自定义分组，并提供「关注工作区」快捷入口。

- **分组**：默认分组 + 任意自定义组；支持折叠、重命名、拖动排序、跨组移动
- **关注**：在工作区的「⋯」菜单里选择「关注工作区」，关注区显示在侧边栏顶部；点击关注项直接打开该工作区最近更新的**未归档**会话（没有可用会话时新建）
- **关注管理**：关注项右侧的 `×` 取消关注；菜单中不重复提供取消入口
- **运行状态**：关注的工作区里只要有会话（含子智能体）正在运行，工作区名称末尾就显示转圈；名称过长时自动省略，转圈始终保留；等待审批或回答不算运行中
- **快捷键**：`Ctrl+↑` / `Ctrl+↓` 在关注的工作区之间循环浏览；按住 `Ctrl` 时只预览，松开才切换到选中的工作区，`Esc` 取消
- **空组与删除**：空组直接删除；删除非空组会提示「组内所有工作区将转入默认组」并显示数量
- **归档**：当视图选项的「筛选会话」为「全部会话」时，已归档会话排在未归档会话之后

> 当前实现内嵌了 DSH 内置 `@deepseek-ai/dsh-client-ui-workspace` 0.2.2-rc.1 的客户端实现（见 `vendor/`），只在其上增加分组与关注逻辑；工作区行及其以下的原版行为（菜单、时间、会话上限、拖拽排序、悬停卡片）尽量保持原样。

## 安装

要求：DSH 的版本与内置工作区实现兼容（当前验证版本：**0.2.2-rc.1**）。升级 DSH 后需要重新同步内嵌实现，见下文。

### 手动安装（推荐）

1. 克隆仓库到任意本地目录：

   ```powershell
   git clone https://github.com/anodsvsing/dsh-grouped-workspaces.git
   ```

2. 在使用的 profile（`<DSH_HOME>/profiles/<profile>/package.json`）的 `dependencies` 中加入本地路径依赖（把路径替换为自己的绝对路径）：

   ```json
   "@anodsvsing/dsh-grouped-workspaces": "link:D:/path/to/dsh-grouped-workspaces"
   ```

3. 把 `"@anodsvsing/dsh-grouped-workspaces"` 加入同一文件的 `dsh.profile.bundles` 数组。
4. 在 profile 目录执行 `pnpm install`，然后**完全重启 DSH**（客户端 bundle 在宿主启动时加载，刷新页面不够）。

### 通过插件管理器安装

如果当前 DSH 插件管理器支持从 GitHub 安装 bundle，也可以安装仓库地址；安装后确认 bundle 列表里出现 `@anodsvsing/dsh-grouped-workspaces`，并完全重启 DSH。

### 回退

从 `dsh.profile.bundles` 移除 `@anodsvsing/dsh-grouped-workspaces` 并重启；插件自带的 patch 会把内置 `ui-workspace` 恢复为原来的条目。

## 数据与存储

- 分组、关注列表等数据保存在浏览器 `localStorage` 的 `dsh.grouped-workspaces.v1` 中。
- 侧边栏视图选项（分组/排序/归档筛选）使用 DSH 内置的 `dsh.workspace.view.v5`。
- 清理浏览器站点数据或更换浏览器后，分组与关注数据会丢失。

## 开发

```powershell
node --check client.js
node scripts/smoke.mjs
```

`scripts/smoke.mjs` 默认从 `%USERPROFILE%/.dsh/profiles/node_modules` 加载 `react` 等 DSH 依赖；也可以用 `DSH_HOME` 指定 DSH home 目录。

修改 `client.js` 后需要**重启 DSH 宿主进程**，因为客户端 bundle 的地址带有启动时计算的 rev 哈希，仅刷新页面不会重新加载。

### 文件

| 文件 | 作用 |
|---|---|
| `client.js` | 浏览器半边：内嵌的工作区浏览器实现 + 分组/关注层 |
| `index.js` | 宿主半边：空的 `apply()` |
| `cordis.patch.yml` | 插入本插件，并禁用内置 `ui-workspace` 条目 |
| `package.json` | 插件清单（`dsh.bundle.patch`、`dsh.client`） |
| `vendor/` | 0.2.2 上游客户端 bundle、README 和 MIT 许可证 |
| `scripts/smoke.mjs` | 模块加载与注册形状的冒烟测试 |
| `scripts/asar-extract.mjs` | 从 `app.asar` 提取单个文件（升级 DSH 时同步 vendored 实现） |
| `scripts/asar-list.mjs` | 列出 `app.asar` 内文件 |

## 与 DSH 版本的关系

`client.js` 基于 DSH **0.2.2-rc.1** 的 `@deepseek-ai/dsh-client-ui-workspace` 客户端实现（`vendor/ui-workspace-0.2.2.client.js`）。不同版本的 DSH 内部模块、slot 和 CSS module 类名可能变化，升级 DSH 后需要：

1. 用 `scripts/asar-extract.mjs` 从新版本 `app.asar` 重新抽取对应文件；
2. 将本插件的分组/关注改动移植到新实现；
3. 在测试 profile 里验证后再启用。

## 样式注意事项

- 分组层注入的 CSS 以 `gw-` 前缀命名，避免与内置类冲突。
- 为容纳区头新增图标，有两处对内置样式的覆盖，必须限定在 `.GAkraW_*` 类上：
  `.GAkraW_sectionLabel { max-width: 34% }`、`.GAkraW_headerActions:not(.GAkraW_headerActionsHidden) { max-width: 120px }`。
- 不要改回 `[class*=...]` 这类全局属性选择器：对话区顶部等其它组件也可能带同名词，会被误伤。

## 许可证与来源

- 本项目代码：MIT，见 `LICENSE`。
- `client.js` 内嵌并修改了上游 `@deepseek-ai/dsh-client-ui-workspace` 0.2.2-rc.1 的 MIT 代码；上游许可证见 `vendor/LICENSE`，来源与修改说明见 `NOTICE.md`。

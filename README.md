# LocalTrack · 本地时间投入分析

> 本地优先（local-first）的时间追踪与投入分析应用 —— 把日程与时间记录变成关于**目标、身份职责与节奏**的洞察。视觉沿用 Toggl Track 设计系统。

这是把 `design/` 下的静态原型实现为**可运行的真实全栈应用**：

- **后端**：Node + Express + **SQLite**（`better-sqlite3`），数据存储在本机数据库文件，提供完整 REST API。
- **前端**：**Vite + React**，构建期编译，通过 REST 与后端对接（不再是浏览器内 Babel + localStorage）。

所有统计（项目/标签分布、目标进度、身份职责匹配、AI 周报）都由真实数据实时计算，各页彼此一致。

<p>
  <img src="design/.thumbnail" width="1" height="1" alt="" />
</p>

---

## 快速开始

```bash
# 1) 安装依赖（workspaces：同时安装 server 与 web）
npm install

# 2) 开发模式：同时启动后端(:4178) 与前端(:5178，/api 代理到后端)
npm run dev
#   浏览器打开 http://localhost:5178

# —— 或 ——

# 生产模式：构建前端并由后端静态托管（单端口 :4178）
npm run serve
#   浏览器打开 http://localhost:4178
```

其它脚本：

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 并行启动后端与前端开发服务器（热更新） |
| `npm run build` | 构建前端到 `web/dist` |
| `npm start` | 仅启动后端（若存在 `web/dist` 则一并静态托管） |
| `npm run seed` | 将数据库重置为初始演示数据（一周示例） |

首次启动会自动在 `server/data/track.db` 建库，并创建演示账户 **`demo@test.com` / `demo1234`**（含一周演示数据）。打开后用它登录，或注册任意 `@test.com` 邮箱。

### 账户系统

- **登录 / 注册**：邮箱 + 密码，**仅允许 `@test.com` 域名**；每个账户拥有**完全独立**的项目 / 标签 / 记录 / 目标 / 身份 / 设置（注册即播种一份演示数据）。
- **验证码**：登录与注册均需通过验证码 —— 服务端生成失真文本 SVG，答案不出服务端，用 HMAC 签名 token 做无状态校验（无外部依赖 / 密钥）。
- **会话**：登录后下发 httpOnly cookie 会话；密码以 scrypt 加盐哈希存储。
- 安全说明：SVG 文本型验证码可抵御图像 OCR，但不防源码解析；生产级可替换为路径字形或第三方服务。

环境变量：`PORT`（后端端口，默认 4178）、`LT_DB_PATH` / `LT_DATA_DIR`（数据库位置）、`LT_API_TARGET`（前端 dev 代理目标）。

---

## 架构

```
local-track/
├── server/                 # 后端：Express + SQLite
│   └── src/
│       ├── index.js        # REST API + 生产静态托管
│       ├── db.js           # SQLite 建表 / 行↔对象映射 / 播种
│       ├── seedData.js     # 初始演示数据（从设计稿迁移）
│       └── lib/
│           ├── domain.js   # 纯计算：时长 / 聚合 / 目标进度 / 范围匹配
│           ├── classify.js # 关键词自动分类引擎
│           ├── aiReport.js # 本地 AI 周报生成器（确定性启发式）
│           ├── ics.js      # iCalendar(.ics) 解析
│           └── calendar.js # 日历同步 diff / apply 引擎
├── web/                    # 前端：Vite + React
│   └── src/
│       ├── main.jsx        # 入口
│       ├── App.jsx         # 应用根（侧边栏 + 顶栏 + 页面路由 + 外观）
│       ├── DataContext.jsx # 启动 bootstrap，所有变更经 REST 持久化
│       ├── api.js          # REST 客户端
│       ├── lt.js           # 客户端领域层（镜像设计稿 window.LT）
│       ├── ds.jsx          # Toggl Track 设计系统组件（ProjectDot/Dialog/Button/Switch）
│       ├── icons.jsx       # 图标集
│       ├── tweaks.jsx      # 外观面板（强调色 / 侧边栏 / 密度）
│       ├── components/     # Shell（侧边栏/计时器）、EntryEditor
│       ├── pages/          # Calendar / Records / Goals / Identity / Analytics / Projects / Settings
│       └── styles/         # 设计系统 tokens + 应用样式（自 design/ 迁移）
└── design/                 # 原始设计原型（保留作参考）
```

**数据流**：前端启动时 `GET /api/bootstrap` 拉取 projects/tags/entries/goals/identities/accounts/settings；写操作经 REST 持久化到 SQLite，并乐观更新本地状态。纯展示计算（聚合、目标进度、身份匹配）在客户端实时进行，保证交互流畅且各页一致。

---

## 数据模型（SQLite）

`projects` · `tags` · `entries` · `goals` · `identities` · `calendar_accounts` · `reports` · `settings`。

- 时间记录采用与设计稿一致的“演示周”模型：`day`（0=周一…6=周日）+ `start`/`end`（当天分钟数），自洽且便于演示。
- 复合字段（`keywords` / `tags` / `scope` / `responsibilities` / `trend`）以 JSON 存储，API 输出与设计稿对象同形。

---

## REST API 一览

| 方法 & 路径 | 说明 |
| --- | --- |
| `GET /api/auth/captcha` | 获取验证码（签名 token + 失真 SVG） |
| `POST /api/auth/register` / `login` | 注册 / 登录（@test.com + 验证码，发放会话 cookie） |
| `POST /api/auth/logout`、`GET /api/auth/me` | 退出 / 当前用户 |
| `GET /api/bootstrap` | 一次性拉取当前用户全部数据 + 周元信息 |
| `GET/POST/PATCH/DELETE /api/entries[/:id]` | 时间记录 CRUD |
| `GET/POST/PATCH/DELETE /api/projects[/:id]` | 项目 CRUD |
| `GET/POST/PATCH/DELETE /api/tags[/:id]` | 标签 CRUD |
| `GET/POST/PATCH/DELETE /api/goals[/:id]` | 目标 CRUD（含启用/停用、区间/最低/最高） |
| `GET/PATCH /api/identities[/:id]` | 身份职责（启用、期望占比） |
| `GET/PUT /api/settings` | 设置（深合并） |
| `POST /api/classify` | 文本 → 项目/标签建议 + 可信度 |
| `GET /api/reclassify/suggestions`、`POST /api/reclassify/apply` | 智能分类预览 / 应用 |
| `POST /api/ai/report`、`GET /api/ai/reports` | 生成本地 AI 周报 / 历史报告 |
| `GET/PATCH /api/calendar/accounts[/:id]` | 日历账号（连接/启用） |
| `POST /api/calendar/sync/{preview,run}` | 示例提供方同步（diff / 应用） |
| `POST /api/calendar/ics/{preview,apply}` | **真实 .ics 导入**（解析 → diff → 应用） |
| `GET /api/export` | 导出 CSV |
| `GET /api/data/backup`、`POST /api/data/restore` | 备份 / 恢复 |
| `POST /api/data/reset` | 重置为演示数据 |

---

## 功能说明（“真实”到什么程度）

- **时间记录 / 日历**：拖拽新建、移动、改时长（15 分钟吸附）、跨天记录，周/日视图 —— 全部经 API 持久化。
- **自动分类**：基于项目/标签关键词的命中引擎，给出项目、标签、命中原因与可信度；记录页“智能分类”可批量预览并应用。
- **目标**：最低 / 最高 / 区间三类，多维 scope（项目 / 标签 / 身份 / 组合），启用停用与近 4 周趋势 —— 进度实时计算并持久化。
- **身份职责**：期望占比 vs 实际投入，角色匹配度与失衡洞察。
- **AI 周报**：**本地确定性分析器**，从真实的时间记录、项目、标签、目标、身份职责计算关键发现与行动建议 —— 数据不离开设备（设置页“外部服务”选项为占位，本版本所有分析均本地生成）。
- **日历同步**：
  - **示例提供方**（企业微信 / Gmail / Outlook）：模拟连接器返回最近 14 天日程，演示 新增/更新/无变化/冲突 与 Dry-run。
  - **真实 .ics 导入**：上传任意日历导出的 `.ics`，解析 VEVENT → 与本地记录 diff（按 uid / 同时段 + 标题相近）→ 预览 → 应用，支持冲突策略与 Dry-run。
- **数据与安全**：CSV 导出、JSON 备份/恢复、一键重置演示数据；SQLite 本地存储。

---

## 测试

```bash
npm test          # 后端单元 + 接口集成测试（node --test，51 个用例）
npm run test:e2e  # 端到端（构建前端 → 临时库起服务 → Playwright 跑全部交互）
npm run test:all  # 两者一起跑
```

- **后端单元/集成**（`server/test/`）：`domain`（时长/聚合/目标进度/范围匹配）、`classify`（自动分类/建议）、`aiReport`、`ics` 解析、`calendar` diff/apply、`auth`（密码哈希 / 验证码签名校验 / @test.com 允许名单），以及对真实 Express+SQLite 实例的 `api` 集成测试（含登录、鉴权 401、验证码、按用户数据隔离）。
- **端到端**（`e2e/`，Playwright 无头 Chromium，覆盖全部页面与动作 **48 项断言**）：登录页 + 验证码、拒绝非 @test.com、demo 登录、注册新账户与数据隔离、退出登录；日历周/日视图切换、拖拽新建/编辑/拖动/删除；记录搜索与筛选、智能分类预览+应用、新增/删除；目标启用停用（含刷新后持久化）；身份职责开关；统计 KPI + 后端 AI 周报 + CSV 导出下载；项目/标签改名/改色/关键词/增删；设置里账号连接断开、同步设置、AI 外部告警、示例同步预览+应用、`.ics` 导入预览+应用、重置演示数据；外观 Tweaks（强调色/侧栏/密度）；顶栏计时器起停建记录。截图输出到 `e2e/screenshots/`。

> 端到端首次运行前需安装浏览器：`npx playwright install chromium`。
>
> 依赖审计：仅 `vite`/`esbuild` 的**开发服务器**存在 advisory（需 vite 8 的破坏性升级修复），不影响生产后端、已构建前端与运行时。

---

## 设计来源

视觉与组件取自 `design/_ds/` 的 Toggl Track 设计系统（公开品牌资料的高保真复刻，字体以 Plus Jakarta Sans / JetBrains Mono / Noto Sans SC 替代）。

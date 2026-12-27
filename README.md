# WJ 武库 · dsh-skills-wj

![license](https://img.shields.io/badge/license-MIT-green) ![npm](https://img.shields.io/npm/v/@tinyforge/dsh-skills-wj?label=npm) ![downloads](https://img.shields.io/npm/dm/@tinyforge/dsh-skills-wj?label=downloads) ![DSH Web Plugin](https://img.shields.io/badge/DSH_Web_Plugin-yes-brightgreen) ![DSH tested up to](https://img.shields.io/badge/DSH_tested_up_to-0.2.2--rc.5-blue)

## Listing statement

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.

> 《尉缭子·战威》：「凡兵，有以道胜，有以威胜，有以力胜。」《孙子·虚实》：「兵无常势，水无常形。」武库不执一胜，亦无定势——官定条目、自有、引入，同库版本化，按需而取。

版本化的 DeepSeek Harness skill 源目录，整仓库可作为一个 DSH bundle 安装。`official/` 放官方目录条目（14 个）：`figma-design-skill` 与另外 6 条为上游全文，剩余 7 条因上游无源、无许可或体积过大仍是摘要条。`skills/` 放自有与引入的 skill（7 个）。

| | |
| --- | --- |
| 仓库 | <https://github.com/phoenixlucky/dsh-skills-wj>（公开） |
| 包 | npm [`@tinyforge/dsh-skills-wj`](https://www.npmjs.com/package/@tinyforge/dsh-skills-wj) |
| 版本 | `1.2.14` |
| 许可 | 自有内容 MIT；`figma-design-skill` 上游 MIT；`chrome-extensions`、`modern-web-guidance` 上游 Apache-2.0（GoogleChrome/modern-web-guidance） |
| 最近更新 | 2026-12-27 |

## 结构

```
official/                        官方目录：由 @deepseek-ai/dsh-skill-official 读取（14 个，平铺）
  figma-design-skill/            SKILL.md（v2.16.0）+ references/ 3 篇（自带 LICENSE、source-url）
  <name>/SKILL.md                6 个已是上游全文（含 reference/、scripts/、LICENSE）；7 个仍是摘要条
skills/                          bundle 根：SKILL.md + 可选 references/、guides/
  zuowang-skill/                 自有（v3.0.0：SKILL.md + references/instruction-audit.md + evals/ 评测套件 + LICENSE）
  chrome-extensions/             外部引入（SKILL.md + 19 篇 references/extensions + 4 篇 webstore）
  modern-web-guidance/           外部引入（SKILL.md + 217 篇 guides/**）
  mcp-builder/                   外部引入 anthropics/skills（SKILL.md + reference/ 5 篇 + scripts/ 4 个，11 个文件）
  webapp-testing/                外部引入 anthropics/skills（SKILL.md + scripts/with_server.py + examples/ 3 个，6 个文件）
  frontend-design/               外部引入 anthropics/skills（SKILL.md + LICENSE.txt，2 个文件）
  pdf/                           外部引入 anthropics/skills（SKILL.md + REFERENCE.md、FORMS.md + scripts/，12 个文件）
scripts/check-skills.mjs         提交前校验：缺文件、缺 frontmatter、name 与目录不符、重名
.githooks/pre-commit             调用上面的校验，坏文件不许进仓库
cordis.patch.yml                 挂载层：host 级 skill-filesystem（bundledSkillDir 指向 skills/）+ tool-skill
icon.webp                         插件图标（300×300、webp、带 alpha），由 package.json 的 icon 字段引用
locale/en.json、locale/zh.json    插件显示名与描述（meta.title / meta.description），英文 / 中文
package.json                     dsh.bundle 声明与 check:skills 脚本
```

## 两个根的分工

| | `official/` | `skills/` |
| --- | --- | --- |
| 谁读 | `@deepseek-ai/dsh-skill-official`（通过 assetRoot） | `@deepseek-ai/dsh-skill-filesystem` 的 `bundledSkillDir` |
| 数量 | 当前 14 个（平铺，无子分组） | 当前 7 个，可随时增删 |
| 能否改名/移动 | 不能。目录名即 provider 的 `SKILL_DIRS` | 可以，目录名与 frontmatter `name` 保持一致即可 |
| 来源 | 上游镜像，改动应回到上游仓库 | 本仓库自有或明确引入 |

## `official/` 的 14 个 skill

`figma-design-skill` 是完整正文并标注 `version`。**另有 6 条已由摘要条升级为上游全文镜像**：`superpowers`（15 个 skill 归档在 `reference/`）、`ponytail`、`officecli`、`ui-ux-pro-max`、`weiliaozi-skill`、`vision-liao-memory`（cognee `cognee-recall` 作正文 + `reference/cognee-improve-sessions.md`）；这些目录带 `synced-from` 记录上游提交。**仍是摘要条的 7 条**：`taste-skill`（上游 35 MiB）、`zerotoken-skill`（上游 GPL-3.0）、`moon-lovers`（上游无 LICENSE）、`bug-hunt` / `code-review` / `release-notes`（上游无源）、`github`（clawhub 非仓库），各目录内 `source-note` / `source-url` 记明原因。

| skill | 来源 | 上游版本 | 上游更新 | 本地 |
| --- | --- | --- | --- | --- |
| `figma-design-skill` | [phoenixlucky/figma-design-skill](https://github.com/phoenixlucky/figma-design-skill) | **2.16.0** | 2026-10-15 | 已同步（正文 411 行 + references 208 / 211 / 228 行） |
| `bug-hunt` | 来源未明（原标 [anthropics/skills](https://github.com/anthropics/skills)，该仓库无此 skill） | 未知 | 未知 | 摘要条，`source-note` 记待补 |
| `code-review` | 同上 | 未知 | 未知 | 摘要条，`source-note` 记待补 |
| `release-notes` | 同上 | 未知 | 未知 | 摘要条，`source-note` 记待补 |
| `superpowers` | [obra/superpowers](https://github.com/obra/superpowers) | **v7.1.0** | 2026-12-12 | 全文：15 个 skill 归档于 `reference/`（rev `522986da`，81 文件） |
| `ponytail` | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | **v5.4.0** | 2026-12-15 | 全文（`skills/ponytail/` 自 `ebd8654c` 起未变；上游更新在 hooks 与新增 skill） |
| `taste-skill` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | **v2.5.1** | 2026-11-27 | 摘要条（上游 1631 文件 / 34.9 MiB，未镜像；11-27 那批提交未触及 skill 正文） |
| `ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | **v2.15.0** | 2026-12-15 | 全文：89 文件 / 3.7 MiB（rev `527fd5e8`） |
| `officecli` | [iOfficeAI/OfficeCLI](https://github.com/iOfficeAI/OfficeCLI) | **v1.0.165** | 2026-12-15 | 全文（SKILL.md 25.8 KiB，与上游一致；12-15 的提交只动 CLI 与版本号） |
| `vision-liao-memory` | [topoteretes/cognee](https://github.com/topoteretes/cognee) · `.agents/skills/` | 无 tag | 2026-12-14 | 全文：`cognee-recall` 作正文 + `reference/cognee-improve-sessions.md`（rev `7b4d0345`，12-15 两条一并重取） |
| `github` | [clawhub.ai/steipete/github](https://clawhub.ai/steipete/github) | 无版本号 | 2026-06-17 | 摘要条（非 GitHub 仓库，无法核对） |
| `moon-lovers` | [phoenixlucky/moon-lovers-skill](https://github.com/phoenixlucky/moon-lovers-skill) | **v1.4.5** | 2026-06-18 | 摘要条（上游仓库**无 LICENSE**，未获再分发授权） |
| `zerotoken-skill` | [phoenixlucky/zerotoken-skill](https://github.com/phoenixlucky/zerotoken-skill) | **v2.0.0** | 2026-12-15 | 摘要条（上游 **GPL-3.0**，与本库 MIT 不兼容，未镜像；摘要已按 2.0.0 重写，含能力披露） |
| `weiliaozi-skill` | [phoenixlucky/weiliaozi-skill](https://github.com/phoenixlucky/weiliaozi-skill) | **v2.2.1** | 2026-09-24 | 全文：8 文件 / 2.9 MiB（rev `0f96cdcd`） |

> 「上游更新」取上游默认分支最新提交时间（Asia/Shanghai）；有 tag 的写 tag，无 tag 的写最新提交。摘要条只跟版本，不携带上游正文。来源未确认的三个标「未知」，不做推测。

## `skills/` 的 3 个 skill

| skill | 来源 | 版本 | 上游更新 | 本地 |
| --- | --- | --- | --- | --- |
| `zuowang-skill` | [phoenixlucky/zuowang-skill](https://github.com/phoenixlucky/zuowang-skill) | 无 tag（skill 内 `package.json` 为 **3.0.0**；rev `eaf446c2`） | 2026-12-15 | 与上游一致（SKILL.md + `references/instruction-audit.md` + `evals/` 12 文件 + LICENSE，共 15 文件） |
| `chrome-extensions` | [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) · `skills/chrome-extensions` | 仓库 tag **v1.0.5** | 2026-12-14 | 与上游一致（24 个文件，v1.0.5 内该目录无变化） |
| `modern-web-guidance` | 同上 · `skills/modern-web-guidance` | 仓库 tag **v1.0.5**；skill 内标识 **`2026_12_03-43a3eefc`** | 2026-12-14 | 与上游一致（17 个 guides 主题 / 217 篇） |
| `mcp-builder` | [anthropics/skills](https://github.com/anthropics/skills) · `skills/mcp-builder` | 无 tag（rev `c82f95bc`） | 2026-12-05 | 与上游一致（11 个文件） |
| `webapp-testing` | 同上 · `skills/webapp-testing` | 无 tag（rev `c82f95bc`） | 2026-12-05 | 与上游一致（6 个文件） |
| `frontend-design` | 同上 · `skills/frontend-design` | 无 tag（rev `c82f95bc`） | 2026-12-05 | 与上游一致（2 个文件） |
| `pdf` | 同上 · `skills/pdf` | 无 tag（rev `c82f95bc`） | 2026-12-05 | 与上游一致（12 个文件） |

## 提交前校验

任何 SKILL.md 的缺失或格式错误都会让整份目录解析失败，所以改完先跑校验再交付：

```sh
npm run check:skills      # 等价于 node scripts/check-skills.mjs
```

校验内容：文件存在、能读到 YAML frontmatter、`name` 为 kebab-case 且与目录名一致、`description` 非空、全仓库无重名；`official/` 里多出或缺少目录只报警告，`skills/` 下没有 SKILL.md 的目录也会提示。

启用提交钩子（一次即可）：

```sh
git config core.hooksPath .githooks
```

退出码非 0 表示不要重启、不要发布。

## 发布

改完 skill 或说明后按这个顺序走，命令都在仓库根执行：

```sh
npm run check:skills                          # 1. 校验不过就停
npm version minor --no-git-tag-version        # 2. 只改 package.json 版本
#   再手工同步本文件「版本」行与「版本与变更」节
git add -A && git commit -m "x.y.z: <一句话>"
git push origin main
git tag -a vx.y.z -m "x.y.z: <一句话>" && git push origin vx.y.z
gh release create vx.y.z --title "vx.y.z - <一句话>" --notes-file <说明文件>
npm publish                                   # 3. prepublishOnly 会再跑一次校验
```

要点：

- `main` 是唯一发布分支。远端最初是网页端建库（与本地历史无共同祖先），已用 `git merge -s ours --allow-unrelated-histories` 合并过，**不要再强推**。
- tag 必须与 `package.json` 版本一致；`npm publish` 成功后该版本号只能升不能改。
- 发布后 `npm view @tinyforge/dsh-skills-wj version` 有 1–5 分钟注册表延迟，此时 404 不代表失败：先看 npm 日志目录里那次 publish 的 `http fetch PUT` 状态码（201/202 即已被接受），再等 packument 生成。
- 首次发布会自动出现占位版本 `0.0.0-stage`（`"stub": true`，2 个文件），那是 npm 的分阶段发布占位，不是别人发的包，`latest` 指向真实版本。

## 安装与更新

### 方式一：作为 bundle 安装（推荐）

从 npm 装（不落源码树）：

```sh
dsh plugin --profile desktop add @tinyforge/dsh-skills-wj
```

或从 git 装（能拿到 `official/`、`scripts/`、`.githooks/`）：

```sh
git clone https://github.com/phoenixlucky/dsh-skills-wj.git
dsh plugin --profile desktop add file:<克隆目录>
```

npm 包里只有 `cordis.patch.yml` + `icon.webp` + `locale/*.json` + `skills/` + `README.md`（即 `package.json` 的 `files`），因为 bundle 只挂 `skills/`；`official/` 由官方 provider 自己按 assetRoot 读，不需要随包分发。`icon.webp`（300×300、带 alpha、约 35 KiB）由宿主按 `package.json.icon` 读取，用来在插件列表里显示图标；`locale/zh.json` 的 `meta.title` 为「WJ 武库」，插件列表与详情页按宿主语言取用，`locale/en.json` 是英文回落（Skill arsenal）。

安装后确认 profile 的 `package.json` 同时出现依赖与 bundles 条目：

```json
"dependencies": { "@tinyforge/dsh-skills-wj": "file:<克隆目录>" },
"dsh": { "profile": { "bundles": ["...", "@tinyforge/dsh-skills-wj"] } }
```

更新：在克隆目录 `git pull`，新会话即读到新内容；改过 skill 的 frontmatter 名称时重启 DSH 最稳妥。

### 方式二：只在 profile 里挂目录（不装 bundle）

```yaml
- id: skill-filesystem
  name: '@deepseek-ai/dsh-skill-filesystem'
  disabled: false
  config:
    bundledSkillDir: '<本仓库检出路径>/skills'
- id: tool-skill
  name: '@deepseek-ai/dsh-tool-skill'
  disabled: false
```

仓库内的 `cordis.patch.yml` 使用 DSH Loader 支持的 `!!js` 表达式：加载时从 `baseUrl` 解析本包已安装的 `package.json`，再把相邻的 `skills/` 目录交给 `skill-filesystem`。npm、链接安装或换目录后的副本都按各自安装位置解析，不再需要手改本机绝对路径。注意这一行只挂随包分发的 `skills/`，`official/` 由官方 provider 自己按 assetRoot 读，两者互不影响。

## 新增或调整 skill

1. `skills/` 下建 `<name>/SKILL.md`：frontmatter 必须有 `name`（kebab-case，与目录同名）与 `description`（写“什么时候该用它”）。
2. 子资料放同目录（`references/`、`guides/`），SKILL.md 内用相对路径引用。
3. 跑 `npm run check:skills`，通过后再提交。
4. `official/` 不要手改：要更新就先改上游仓库，再整体镜像回来。

## 版本与变更

语义化版本。`1.0.0` 起以下约定保持不变：`skills/<name>/SKILL.md` 布局、bundle 挂载方式、`package.json` 的 `dsh.bundle` 声明。

- **1.2.14**（2026-12-27）放宽宿主版本上限，支持 DSH 0.4.0 系列：`engines.dsh` 与两个 peer（`@deepseek-ai/dsh-skill-filesystem`、`@deepseek-ai/dsh-tool-skill`）的区间由 `>=0.2.2-rc.1 <0.4.0-0` 改为 **`>=0.2.2-rc.1 <0.5.0-0`**，其余一律不动，`skills/`、`official/` 内容与挂载方式不变。0.4.0-rc.1 侧仅做静态核对：npm 上 `@deepseek-ai/dsh-base@0.4.0-rc.1`／`dsh-web-app@0.4.0-rc.1` 仍声明 `skill-filesystem`、`tool-skill` 两个 id；两个 peer 包在 0.4.0-rc.1 的入口导出与 `.d.ts` 签名和 0.3.0-rc.5 相同；`engines.dsh` 的宿主判定仍是 `semver.satisfies(runtimeVersion, range, { includePrerelease: true })`（`dsh-app-boot/src/plugin-compatibility.ts` 两版逐字相同），新区间覆盖 `0.4.0-alpha.1`、`0.4.0-rc.1`、`0.4.0`、`0.4.x`，对 `0.5.0-0` 起不成立。本版**未在 0.4.0-rc.1 宿主里实际装载或实跑技能页**，所以标题下「DSH 实测上限」徽章仍标 `0.2.2-rc.5`，待真实宿主实测后再动。
- **1.2.13**（2026-12-15）同步上游最新：`zuowang-skill` → **v3.0.0**（`eaf446c2`：`SKILL.md` 重写为「三忘三守」+「静、观、行」框架并收窄触发条件，`references/instruction-audit.md` 更新，新增 `evals/` 12 文件——Node 24 内置模块的行为评测套件；仓库级 `.gitignore`/`README.md`/`package.json` 不镜像）；`official/ui-ux-pro-max` → `527fd5e8`（仅 2 文件：`data/data-provenance.json` 的 ref 去 `s2.` 子域与 `scripts/validate_data.py` 白名单同步，89 文件不变）；`official/zerotoken-skill` 摘要按上游 **v2.0.0** 重写（任务 A–E + 环境 F/G 独立叠加、「不得用固定调用次数限制必要验证」、无 Python 回退、按项目隔离的记忆标签与清理入口，能力披露照旧）。`chrome-extensions`、`modern-web-guidance` v1.0.5、`superpowers` v7.1.0、cognee 7b4d0345、`ponytail`、`officecli` 均无变化。
- **1.2.12**（2026-12-15）修复已发布 bundle 的不可移植技能路径：`cordis.patch.yml` 的 `bundledSkillDir` 不再硬编码 `E:/home/dsh-skills-wj/skills`，改为在 Loader 求值 `!!js` 时从 profile 配置的 `baseUrl` 解析已安装的 `@tinyforge/dsh-skills-wj/package.json`，取其所在目录下的 `skills/`。在全新隔离 `DSH_HOME` 安装打包产物后，DSH `0.3.0-rc.2` 的 Web profile 可成功启动；`official/`、各 skill 正文与打包 `files` 范围不变。
- **1.0.0**（2026-11-18）首个稳定版本：`zuowang-skill` 定稿，README 与 MIT 许可证补齐，发布公开仓库并打 `v1.0.0` Release。
- **1.1.x**：引入 `official/` 官方目录、`chrome-extensions` 与 `modern-web-guidance`；新增 `scripts/check-skills.mjs` 与 `.githooks/pre-commit`。
- **1.2.0**（2026-11-18）首个 npm 版本：将 `official/wj-forge/<name>/` 拍平为 `official/<name>/`（14 条全部保留在同一层），`figma-design-skill` 同时由 2.4.2 升级到 **2.16.0**（正文 411 行 + references 208/211/228 行）；`check-skills.mjs` 的 `OFFICIAL_SKILLS` 同步为 14 个平铺目录；`package.json` 新增 `publishConfig`（public）与 `prepublishOnly`（发布前强制跑 `check:skills`）；本机仓库首次接上 `origin`，与网页端建库历史合并后统一推到 `main`。
- **1.2.1**（2026-11-19）skill 内容升级 + 插件图标：`zuowang-skill` 同步到上游 `28a90409`（坐忘×尉缭子版，148 行）；`modern-web-guidance` 由仓库 tag v1.0.0 升到 **v1.0.1**（45 篇 guides 改写 + 新增 `guides/js/js.md`，skill 内版本标识 `2026_11_09-5bcc021b` → `2026_11_10-47b4c80e`，共 210 篇）；`chrome-extensions` 与 `figma-design-skill`（2.16.0）逐字节核验与上游一致；`official/figma-design-skill/LICENSE` 补回上游的结尾换行。新增包根 `icon.webp`（512×512 VP8X 带 alpha，51,822 B）并在 `package.json` 声明 `"icon": "./icon.webp"`、`files` 补 `icon.webp`。
- **1.2.2**（2026-11-20）插件显示名：新增 `locale/zh.json`（`meta.title` = **武库**）与 `locale/en.json`（`meta.title` = `Skill arsenal`），`package.json` 的 `exports` / `files` 补 `./locale/*.json`。此前缺 locale 时插件列表按宿主规则回落到包名 `@tinyforge/dsh-skills-wj`，装上本版后中文界面显示「武库」、英文界面显示 `Skill arsenal`。
- **1.2.3**（2026-11-20）换图标、改显示名：`icon.webp` 换成新图（300×300 VP8X 带 alpha，35,466 B；源图圆角外是不透明深藏青 `#18376C`，已从四边连通域去成透明），`locale/zh.json` 的 `meta.title` 由「武库」改为 **WJ 武库**，`package.json` 的 `description` 前缀同步；英文回落仍为 `Skill arsenal`。
- **1.2.4**（2026-11-21）README 徽章：标题下新增一排五枚 shields 徽章——许可证（取自 `package.json` 的 MIT）、npm 版本、npm 月下载、DSH Web Plugin、DSH 实测上限 **0.2.2-rc.5**（本包在 rc.5 宿主下挂载、`skills/` 三个 skill 已进会话目录）。纯文档改动，`skills/` 内容与挂载方式不变；npm 页面的 README 随本版同步。
- **1.2.5**（2026-11-24）`modern-web-guidance` 同步上游 v1.0.2 + 摘要条来源事实修正：`modern-web-guidance` 同步到上游 tag **v1.0.2**——共 33 项差异：新增 `guides/ui-components/context-menu.md`、`guides/visual-design/teaser.md`，删除 `guides/visual-design/soft-edge-content-fade.md`，改写 31 项（30 篇 guides + `SKILL.md` 的检索版本标识 `2026_11_10-47b4c80e` → `2026_11_16-268fb9ea`）；现 212 文件 / 211 篇 guides，与上游 v1.0.2 逐 blob 比对 0 差异。`chrome-extensions` 在 v1.0.2 里该目录无变化，仍 24 文件一致。README 上游版本列同步：`officecli` v1.0.162 → **v1.0.163**，`ponytail` / `taste-skill` / `ui-ux-pro-max` / `vision-liao-memory` 的上游更新日期改为各自 HEAD（11-22 / 11-23 / 11-24 / 11-20）。**来源事实修正**：`bug-hunt`、`code-review`、`release-notes` 撤掉无效的 `source-url`（实测 anthropics/skills 的 `skills/` 下无这三个，改为 `source-note` 记待补）；`vision-liao-memory` 改指 cognee 的 `.agents/skills/` 并注明对应 `cognee-recall` / `cognee-improve-sessions`。纯内容与文档变更，`package.json` 版本随之升到 **1.2.5** 并随本版发布到 npm。
- **1.2.6**（2026-11-24）新增 4 个 skill + `official/` 6 条升级为上游全文：从 <https://github.com/anthropics/skills>（rev `e4bb5d96`）**全文镜像** 4 个 skill 到 `skills/`——`mcp-builder`（11 文件 / 160 KiB，MCP 服务器开发指南，DSH 侧此前无对应能力）、`webapp-testing`（6 文件 / 22 KiB，Playwright 本地应用测试 + `scripts/with_server.py`）、`frontend-design`（2 文件 / 19 KiB，审美方向）、`pdf`（12 文件 / 69 KiB，pypdf / 表单 / OCR）。四者均按上游逐 blob 校验一致（共 31 文件 / 270 KiB），目录内保留 Apache-2.0 `LICENSE.txt`，**不生成摘要条**；`check:skills` → 21 篇通过，`skills/` 由 3 个增到 7 个。
  - 同轮把 `official/` 里 6 条摘要条升级为**上游全文**（原位替换，目录名仍与 provider `SKILL_DIRS` 一致，`check:skills` 不变）：`superpowers`（上游无单体 skill，15 个 skill 全文归档 `reference/`，索引由 frontmatter 自动生成，80 文件 / 436 KiB）、`ponytail`（`ebd8654c`）、`officecli`（`fecece3e`）、`ui-ux-pro-max`（`f2f7266b`，81 文件 / 3.6 MiB）、`weiliaozi-skill`（`0f96cdcd`，8 文件 / 2.9 MiB）、`vision-liao-memory`（cognee `1961133d`）。**未镜像的 7 条及原因**：`taste-skill` 上游 34.9 MiB、`zerotoken-skill` 上游 GPL-3.0、`moon-lovers` 上游无 LICENSE、`bug-hunt`/`code-review`/`release-notes` 上游不存在、`github` 非 GitHub 仓库。
  - 本版只改内容与文档：`skills/` 3→7 个、`official/` 6 条换全文；`official/` 不进 npm，包体增量全部来自 `skills/`（275 文件 / 827,952 B）。版本号随本版升到 **1.2.6** 并发布到 npm。
- **1.2.7**（2026-12-01）同步上游最新：`modern-web-guidance` 同步上游 tag **v1.0.3**（30 项：新增 `custom-ml-model-inference.md`、`data-parallel-computation.md`、`large-scene-rendering.md` 三篇 WebGPU 主题，改写 27 项含 `SKILL.md`；212 → **215 文件 / 214 篇**，检索标识 `2026_11_16-268fb9ea` → **`2026_11_26-0b45137d`**，逐 blob 比对 0 差异）；`official/ui-ux-pro-max` 同步上游 `8dcc92c1`（13 项：新增 `data/stacks/pyside6-qss.csv`、`scripts/tests/test_ambient_motion.py`，改写 `SKILL.md`、`data/*`、`scripts/*` 与 3 个 fixture；81 → **83 文件**，0 差异）。**`official/zerotoken-skill` 摘要按上游 v1.18.0 校正**：补 ripgrep 优先的检索方式与 `scripts/zt.py` 入口，并改掉原来「不授予任何工具与文件访问」的表述——1.18.0 在上游 frontmatter 声明了 filesystem-read/write、batch-edit、编码转换等能力，旧表述与事实不符。`chrome-extensions` 在 v1.0.3 内无变化。本版随内容更新升到 **1.2.7** 并发布到 npm。
- **1.2.11**（2026-12-15）同步上游最新：`modern-web-guidance` → **v1.0.5**（新增 `guides/forms/rating.md` +260 行、`guides/visual-design/element-shape.md` +404 行，改写 14 篇含 6 篇安全相关——后量子 ML-DSA passkey、`X25519MLKEM768` 混合 TLS；216 → **218 文件 / 217 篇**，标识仍 `2026_12_03-43a3eefc`）；`superpowers` → **v7.1.0**（80 → **81 文件**，新增 `subagent-driven-development/references/branch-guard.md`，40 文件改写，索引表重生成）；`official/ui-ux-pro-max` → `8b1c5264`（12 文件改写：`SKILL.md`、`jetpack-compose.csv`、`threejs.csv`、`pro-rules.md`、`quick-reference.md`、`core.py`/`design_system.py`/`search.py` 与 3 个测试；仍 89 文件）；`official/vision-liao-memory` → cognee `7b4d0345`（`cognee-recall` 与 `cognee-improve-sessions` 两条一并重取）。`officecli` 记 **v1.0.165**、`ponytail` 记 **v5.4.0**（两者 skill 正文未变）。`chrome-extensions` 在 v1.0.5 内无变化。
- **1.2.10**（2026-12-13）放宽宿主版本上限，支持 DSH 0.3.0 系列：`engines.dsh` 与两个 peer（`@deepseek-ai/dsh-skill-filesystem`、`@deepseek-ai/dsh-tool-skill`）的区间由 `>=0.2.2-rc.1 <0.3.0-0` 改为 **`>=0.2.2-rc.1 <0.4.0-0`**，其余一律不动，`skills/`、`official/` 内容与挂载方式不变。之所以只改区间：本包对宿主只依赖 `cordis.patch.yml` 里的两条 host 级行——`id: skill-filesystem` 配 `bundledSkillDir`（指向本包 `skills/`）与 `id: tool-skill`——三个标识与配置键在 0.3.0 侧仍在：`@deepseek-ai/dsh-base@0.3.0-rc.1` 的 patch 里这两行同名同 id，`@deepseek-ai/dsh-skill-filesystem@0.3.0-rc.1` 的 `name = 'skill-filesystem'`、`Config` 仍收 `bundledSkillDir: z.string()`（`roots.push({ path, source: 'bundled', … })` 语义未变），`@deepseek-ai/dsh-tool-skill@0.3.0-rc.1` 的 `name = 'tool-skill'`，两个 peer 的 `exports` 面（`.`、`./src/*`、`./package.json`、`./locale/*.json`）与 0.2.2-rc.5 全等；技能正文本身与宿主版本无关。旧区间 `<0.3.0-0` 会让 0.3.0 宿主在宿主层判定 `engines.dsh` 不满足并**拒绝装载**本包；0.3.0 侧的求值是 `semver.satisfies(runtimeVersion, range, { includePrerelease: true })`（`app-boot` 的 `plugin-compatibility.ts`，0.3.0-rc.1 与 0.2.2 同一实现），新区间对 `0.3.0-alpha.1`、`0.3.0-rc.1`、`0.3.0`、`0.3.x` 均成立，对 `0.4.0-0` 起不成立，`0.2.2-rc.1`～`0.2.3-alpha` 仍成立。本版在 0.3.0-rc.1 上只做到「宿主接受装载 + 配置合成正确」（隔离 `DSH_HOME` 里 `dsh plugin add` 通过、`dsh --dump-config` 显示 `@deepseek-ai/dsh-base, patched by @tinyforge/dsh-skills-wj` 且 `bundledSkillDir` 落在本包 `skills/`）；技能页列全与一次实际调用需在 0.3.0 宿主里跑，故标题下的「DSH 实测上限」徽章**本版不动**，仍标 0.2.2-rc.5。
- **1.2.9**（2026-12-08）同步上游最新：`zuowang-skill` 同步上游 **v2.2.0**（`0cec60c9`，+53/−5：新增「守常」常驻指令层与 KEEP/MOVE/CUT 分箱，新增 `references/instruction-audit.md` 89 行、`LICENSE`）；`modern-web-guidance` 同步上游 tag **v1.0.4**（22 项：新增 `guides/ui-components/skeleton.md` 324 行，`interest-triggered-tooltips.md` **重命名为 `tooltip.md`** 并同步 3 处交叉引用，20 篇改写；215 → **216 文件 / 215 篇**，检索标识 → `2026_12_03-43a3eefc`）；`official/ui-ux-pro-max` 同步 `ad81b313`（15 项：新增 6 个测试，`design_system.py` +381/−59 等；83 → **89 文件**）；`official/vision-liao-memory` 重取 cognee `351fc327` 的 `cognee-recall` 正文（11820 字符）。四者均逐 blob 复核 0 差异；`chrome-extensions` 在 v1.0.4 内无变化。本版随内容更新升到 **1.2.9** 并发布到 npm。
- **1.2.8**（2026-12-01）README 导语换典：撤掉「杜预号『武库』，满腹兵甲」，改为并引《尉缭子·战威》「凡兵，有以道胜，有以威胜，有以力胜」与《孙子·虚实》「兵无常势，水无常形」，收句「武库不执一胜，亦无定势——官定条目、自有、引入，同库版本化，按需而取」：前者对三条来路，后者对按需取用。紧接的简介由一句长句拆成三句（先「整仓库可作为一个 DSH bundle 安装」，再 `official/` 14 个，再 `skills/` 7 个），数字与口径均未变。纯文档改动，`skills/`、`official/` 内容与挂载方式不变；npm 页面的 README 随本版同步。

## 第三方内容与许可

- `zuowang-skill`：本仓库自有，MIT。
- `skills/chrome-extensions`、`skills/modern-web-guidance`：来自 <https://github.com/GoogleChrome/modern-web-guidance>（Apache-2.0），本地内容与上游 tag **v1.0.2** 逐字节对齐；`modern-web-guidance` 运行时还依赖上游 npm 包检索。
- `skills/mcp-builder`、`skills/webapp-testing`、`skills/frontend-design`、`skills/pdf`：来自 <https://github.com/anthropics/skills>，**Apache-2.0**（每个目录内保留上游 `LICENSE.txt`），内容与上游 `c82f95bc`（2026-12-05）一致（该 rev 仅改动 claude-api，我们这 4 个未变）。四者上游均无 tag，只能跟提交。
- `official/figma-design-skill`：来自 <https://github.com/phoenixlucky/figma-design-skill>，MIT，v2.16.0。
- `official/` 里 6 条全文镜像的许可：`superpowers`（MIT）、`ponytail`（MIT）、`ui-ux-pro-max`（MIT）、`weiliaozi-skill`（MIT）、`officecli`（Apache-2.0，仓库根许可）、`vision-liao-memory`（Apache-2.0，cognee 仓库根许可）；`superpowers` 目录另存上游 `LICENSE`。
- `official/zerotoken-skill` 保持摘要条：上游 **GPL-3.0**，全文并入本 MIT 仓库会带来传染性授权问题，仅以链接引用。
- 其余 13 个 `official/<name>`：摘要条，上游与许可各见其 `source-url`（obra/superpowers、DietrichGebert/ponytail、Leonxlnx/taste-skill、nextlevelbuilder/ui-ux-pro-max-skill、iOfficeAI/OfficeCLI、topoteretes/cognee、clawhub.ai/steipete/github 及 phoenixlucky 自有仓库）。`bug-hunt`、`code-review`、`release-notes` 不在此列：它们原标注 anthropics/skills，经核实该仓库没有对应 skill，已撤掉无效的 `source-url`、改为 `source-note` 记待补，**来源未确认前不要当作 anthropics 内容分发**。

仓库根的 `LICENSE` 只覆盖自有内容，不自动覆盖以上第三方部分。

## 优先级

内置/打包根 rank 600；用户目录 `~/.dsh/skills` 为 400，同名 skill 会被用户目录**覆盖**（数字小者胜）。要临时压过版本源，放进用户目录即可。

`chrome-extensions`、`modern-web-guidance` 与内置 skill 同名、同为 rank 600 时谁生效未经验证；要确定压过内置版本，放用户目录（400）或改名，别依赖同 rank 的先后。

## 边界

只放提示词类 skill；需要工具或服务的分发走 plugin，而不是这里。

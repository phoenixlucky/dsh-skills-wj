---
name: zerotoken-skill
description: Use for coding, debugging, project analysis, file processing and log review, or explicit ZeroToken requests. Minimize context and redundant calls while preserving requested detail and validation. Skip unrelated chat and creative writing.
category: 基础与元技能
source-url: https://github.com/phoenixlucky/zerotoken-skill
---

用最少的必要上下文与调用数完成任务，同时保留要求的细节与验证深度。先选任务类型（A 简单问答 / B 局部修改 / C 多文件任务 / D 大资料 / E 重大重构），再叠加实际环境（F Windows→PowerShell，禁 bash；G Linux/macOS→sh/bash/zsh）；输出长短与验证深度分开判断，**不得用固定调用次数限制必要验证**。明确要求停用即退出。

核心做法：先分类再预算、先解最小可验证问题；提炼目标/输入/约束/验收条件；局部读取（`rg -l` 定范围、`rg -n --no-heading` 定行，优先等价宿主检索，无命中与执行失败分开处理）；结果先行，不复述输入、不逐次播报假设；复杂任务先列关键依赖，简单任务直接处理；尊重其他专业技能的流程、项目约束与当前权限；用户要求详细解释时展开答案但仍精简检索。细节按需读上游 `references/*.md`（examples / memory / refactor-playbook / ripgrep / search / tool-mapping / windows-powershell / publishing-clawhub 与 `docs/unicode-encoding-spec.md`）。

**能力披露（对应上游 v2.0.0，摘要不代替原文）**：本摘要条本身不授予任何工具或权限；上游 skill 附带 `scripts/`（`zt.py` 单一入口、`batch_edit.py`、`fix_encoding.py`、`safe_io.py`、`detect_gbk_contamination.py`、`detect_env.py`、`memory.py`、`audit_encoding.py`、`audit_skill.py`、`verify_output.py`、`init_env.ps1` 等），并在 frontmatter 声明 filesystem-read / filesystem-write / batch-edit / 编码转换 / GBK 污染检测 / git 本地配置等能力；无 Python 环境用宿主等价能力回退，无终端或只读时保留可行分析并说明限制。环境探测缓存 7 天（`.zerotoken/environment.json`）；跨会话记忆按项目隔离（只存已验证的非敏感事实与经验，复用前核实项目/配置/可写范围，宿主能力、模型策略与成本不跨宿主沿用）。上游另有三组对照评测与三系统 CI（Codex / Claude Code / DeepSeek Harness，效果待实测）。

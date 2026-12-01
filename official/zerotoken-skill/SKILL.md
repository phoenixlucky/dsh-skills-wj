---
name: zerotoken-skill
description: Token-efficient assistant discipline for concise, direct answers and minimal-context task execution. Use only when the user explicitly requests low-token / direct output (e.g. 省 token / 直接给结果) or invokes this skill by name.
category: 基础与元技能
source-url: https://github.com/phoenixlucky/zerotoken-skill
---

用最少的必要 token 完成任务：先给结论、去重重复细节、按范围读文件而不是整篇灌入。按请求类型走四档——简单问答（直接答，不跑工具）、单文件小改（`rg -n` 定位 → 局部读 → 精准改）、多文件任务（`rg -l` 定范围 → `rg -n` → 分批读）、大资料总结（head+tail 读 + `rg -n` 取关键行）。检索优先 ripgrep，细节按需读上游 `references/*.md`（Windows 陷阱 / 重构手册 / ripgrep 检索 / 搜索规范 / 发布手册 / 工具映射）。

**能力披露（对应上游 v1.18.0，摘要不代替原文）**：本摘要条本身不授予任何工具或权限；上游 skill 附带 `scripts/`（`zt.py` 单一入口、`batch_edit.py`、`fix_encoding.py`、`safe_io.py`、`detect_gbk_contamination.py`、`init_env.ps1`），并在 frontmatter 声明 filesystem-read / filesystem-write / batch-edit / 编码转换 / GBK 污染检测 / git 本地配置等能力，环境探测结果写入 `.zerotoken/environment.json`。启用前请按自身安全策略确认。

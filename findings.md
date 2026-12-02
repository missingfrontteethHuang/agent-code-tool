# 代码核对发现

- README：三类场景为 priority 筛选、逾期边界修复、废弃文件删除；AI 与 Replay 模式复用执行框架。
- package.json：TypeScript、NestJS、Vue、Vitest；目前未看到 Python 或 MCP SDK。
- AgentRuntime.createRun：初始步骤与完成标准来自 scenario，初始 Plan 并非由模型任意生成。
- 默认预算：30 轮、25 次工具调用、8 个变更文件、120 秒有效执行时间、相同 Action 最多 2 次（具体计数语义待核对）。
- AgentProviderService：按 run.mode 路由 DeepSeek 和 Replay，返回 ProviderResult。
- Runtime：先校验结构化 Decision，再执行；高风险工具暂停并持久化原 Action，审批后直接恢复原 Action，不再次向模型取新操作。AI 工具异常允许前两次恢复，之后人工接管。
- ToolRegistry：delete_file 与 install_dependency 标记高风险；依赖安装只有接口和审批示例，实际执行会抛错。
- 工具名 get_git_diff 实际通过初始快照与当前内容计算 diff，不调用 Git。
- CommandService：固定可执行程序与参数，execFile，单命令 20 秒超时，输出截断；Lint 仅检查行尾空格。
- 注意：固定命令与复制目录属于应用层控制，不能直接称为操作系统级沙箱。
- ResultValidator：测试失败 passed=false 仍是有效 Observation；工具异常或无效结果进入 failures，二者区分。
- Replan 校验：要求 1—3 个新增步骤、真实 Observation/Failure ID、步骤 ID 不冲突；不检查证据必须是失败，也未验证依赖是否存在/成环。
- PlanStep.dependsOn 已建模并发送给模型，但 DecisionValidator 仅检查步骤存在，未强制依赖先完成。
- 验收依赖 scenario.expected（预期变更/删除路径、测试、类型检查、计划版本、未完成步骤），completionCriteria 文本本身未逐条自动解释执行。
- 验证结果在修改后未失效；因此尚不能保证“最新代码版本通过验证”。
- 文件变更计数在 Diff/Final 时刷新，预算在下一轮开始检查；Final 刷新后未再次检查文件预算。
- Token/模型耗时已统计，但 RunLimits 没有总 Token 或金额预算。总时间在轮次边界检查，并非抢占式硬截止。
- 指纹使用工具名与 JSON.stringify(arguments)，排除随机 Action ID；尚未规范化参数键顺序，也不感知代码状态。
- RunStore 使用内存 Map 并写 run.json，无启动恢复扫描；不能宣称崩溃后自动续跑。
- Context 使用最近 14 条 Observation、5 条失败、8 条决策/恢复，单字符串 10000 字符截断；尚无基于 Token 的整体上下文预算。
- 仓库定向搜索未发现 Python 源码或 MCP 接入；面试应以本仓库版本为依据，如果另有 Python/MCP 版本需另行对应。
- Vue App.vue 已有真实审批弹窗，展示待执行工具和参数；controller 收 approved 布尔值。
- 2026-10-10 验证：npm test 7/7 通过（约 10.8 秒）；npm run check 通过。测试以 Replay 为主，AI Provider 请求被 mock，不代表真实模型端到端成功率。
- 核心 Replan 案例：初始假设为完成状态过滤错误，失败测试实际定位截止时间相等，取消旧调查/修复步骤，新增边界检查、修正比较符、回归步骤；保留 reproduce-failure。

# 2026-10-13 PtMind 官网调研
- 首页 https://cn.ptmind.com/：定位“用数据点燃你的增长引擎”，产品为 Ptengine（用户行为洞察、可视化、报告、转化）、灵蹊（智能落地页、个性化、A/B 测试、归因）、DataDeck（多渠道数据整合与可视化）。页面自述“180 个国家、超过 17 万用户”；尚未核实其统计时间与口径。
- 公司介绍 https://cn.ptmind.com/about/：核心使命为“数据普世化”，着重降低数据分析门槛；提及多元国际团队、中国、日本、北美办公室。
- 首页推荐阅读集中在 2019 年、页脚 copyright 2024；当前产品能力应继续查看产品站，面试建议用“官网显示”措辞。
- 官网招聘 https://cn.ptmind.com/join/：定位开放思维、数据洞察、跨领域技能、团队协作；岗位列表跳转 BOSS 直聘。
- Ptengine 官网 https://cn.ptmind.com/ptengine/：网站/App/小程序行为洞察；可视化编辑与 A/B 测试；JS/SDK、无埋点采集、API 对接会员/CRM 数据、用户细分。
- 用户提供 BOSS JD：https://m.zhipin.com/mpa/html/weijd/weijd-job/cd31e4c0e7bebf910nNy0ty6GFZU （原链接带 date8/sid 等参数）。职位 AI Agent 工程师；JD 称 Ptengine 服务 184 国家、20 万+ 企业账户，计划打造 AI Native Ptengine 并延伸 CRM；核心场景为用户洞察、客户运营、自动化触达、低代码编辑器。此规模和规划系 JD 自述，不同于公司中文首页旧数字，应避免当作独立核实。
- JD 职责：规划推理、记忆、工具调用、RAG、多 Agent、评估回归；MCP、Computer Use；前端热图、采集、客户视图、流程/低代码编辑器；必要后端与客户数据链路；AI 编程工作流。要求产品/业务思维、Python 或 JS、全栈、API/数据/知识库、英语；本科硬门槛；3-5 年职位标签；日语与 CRM/CDP 为加分。
- 当前 Ptengine 产品站 https://www.ptengine.com/cn/（页面页脚 2026）：主打 Insight + Experience。现有能力包括网站分析/热力图、无代码网页编辑、弹窗/悬浮条、A/B 测试与用户分组个性化。官网自述“200,000+，来自全球 180 多个国家的企业级客户”；统计口径仍未独立核实。页面有聊天机器人入口，因此不能泛泛建议“新增一个聊天框”，机会应围绕有证据的跨分析→决策→行动流程。
- JD 的关键产品战略原话可概述为：客户已把 Ptengine 数据接给外部 AI 分析，公司拟内建分析与决策能力，并向 CRM 产品延展；岗位强调 Agent as a Coworker，而非单一问答。
- DataDeck 介绍 https://cn.ptmind.com/datadeck/：多渠道数据整合、可视化、共享协作。网页自述 >150 数据渠道，与旧首页 >100 不一致，应避免具体数字或注明页面来源。
- 灵蹊 https://www.getlingxi.com/：智能落地页、无代码搭建、个性化、营销洞察；首页用户证言提及“AI 智能创意”，所以不能说公司完全没有 AI。页面页脚 2021，不代表当前产品路线。

## 机会假设（面试表述需说“建议先验证”）
- 方案 A：只读的 Ptengine 洞察助手。用户提问“为什么落地页转化下滑”，Agent 通过受权限约束的数据查询和热图/漏斗工具取证，输出时间窗口、分群、分母、对照和不确定性；先不自动改页面。较低风险，最契合现有 Runtime 的工具约束、Observation、轨迹和评估经验。
- 方案 B：实验共创助手。把已证实的洞察转为 A/B 假设与变体草稿、样本量/主要指标/护栏指标，低代码编辑草稿需要审核后发布；结果回收写入实验知识库。
- 方案 C：CRM Coworker。行为数据+客户视图驱动分群、运营策略与触达建议；外发/改客户状态等动作需权限、审批、审计、频控、回滚/撤销，先做建议再闭环执行。
- 方案 D（基础设施）：数据质量和指标语义层：埋点覆盖、事件命名、口径冲突、数据延迟/异常检查；否则 Agent 会对错误数据自信作答。RAG 适合文档/指标定义，真实数字应来自类型化实时数据工具，不让模型自由编造。
- 商业验证：先从单一高频用例和 20-50 条脱敏评测题做离线准确率/引用率；线上看任务完成率、用户采纳/纠错、耗时成本；最终看实验启动时间、被验证洞察转化率和增量业务指标（A/B/holdout）。数字均为建议，非公司现状。

# Agent 编程 Harness 面试复习笔记

本笔记依据当前仓库代码整理，准备方向按 Agent 应用开发／后端工程岗位。最重要的准备目标：每个简历关键词都能说明问题、执行链路、代码位置、验证方式和局限。以下参考话术需要按你实际参与的工作调整。

**1. 先把简历与代码对齐。**

| 简历表述 | 当前实现 | 建议说法 |
| --- | --- | --- |
| Python、MCP | 本仓库是 TypeScript、NestJS、Vue；未发现 Python 源码或 MCP 接入 | 如果面试展示此版本，改为实际技术栈；如果另有 Python/MCP 版本，准备对应代码 |
| 解决 Codex、CC 无法定制编码流程 | 这一绝对判断不宜作为项目动机 | 面向特定代码任务，实现可自定义计划、审批、工具权限和验收规则的编程 Harness |
| 自然语言需求转换为结构化 Plan | 需求进入 Plan.goal，初始步骤来自场景模板，执行中可 Replan | 场景模板初始化 Plan State，模型结合 Observation 做增量 Replanning |
| 维护依赖关系 | dependsOn 有建模并进入模型上下文，尚未强制依赖顺序或校验成环 | 建模步骤依赖；不要宣称已实现严格 DAG 调度 |
| 隔离工作区、安全执行 | 复制到独立目录，路径边界、写删白名单、固定命令 | 应用层隔离与权限控制；当前没有操作系统级沙箱 |
| 完成条件自动验收 | 检查场景预设路径、测试、类型检查、计划步骤和版本 | 基于场景配置执行验收；不是任意自然语言标准的自动判定器 |
| 保存执行轨迹 | 内存状态与工作区 run.json，逐步记录事件 | 可追踪和审计；当前没有进程重启后的自动恢复 |

建议技术栈：TypeScript、NestJS、Vue 3、LLM API、ReAct、Plan-and-Execute、Vitest、Human-in-the-loop。ReAct 等属于方法／机制，可以与框架分开介绍。

项目介绍可改为：面向受控代码任务开发可定制的 Agent 编程 Harness，将模型决策与工具执行解耦，支持结构化计划、基于失败证据的增量 Replanning、执行预算、独立工作区、文件权限控制、人工审批及执行轨迹，并以测试、类型检查和场景验收规则判断任务结果。

负责内容可以收敛为四项：统一 AI／Replay 决策协议与 Runtime；实现工具执行、Observation 校验和增量 Replan；实现工作区权限、预算与审批恢复；实现任务验收、运行轨迹和集成测试。面试时再展开细节。

**2. 练熟一段 90 秒项目介绍。**

“我做的是一个面向受控代码任务的 Agent 编程 Harness，重点是把模型决策接到可控、可验证的执行流程里。当前使用 TypeScript 和 NestJS，前端用 Vue 展示计划、工具结果、Diff 和审批。

“模型每轮返回 Action、Replan 或 Final，由 Runtime 校验后处理。Action 通过白名单工具读取或修改代码，工具结果被包装为 Observation，再进入下一轮模型上下文。初始计划来自场景模板，失败证据可以触发增量 Replan，保留已完成步骤。

“权限和结束条件由 Runtime 控制：每次运行复制独立工作区，限制可写和可删路径；删除前暂停，保存原 Action，批准后恢复执行；通过迭代次数、工具次数、时间和重复操作限制失控。模型返回 Final 后，Runtime 仍要检查测试、类型检查、Diff 和计划状态。

“我用需求实现、边界缺陷修复和审批删除三个场景验证流程，并提供 Replay 模式验证 Runtime 的确定性行为。当前主要边界是初始计划模板化和应用层隔离，下一步优先补验证结果与代码版本绑定、依赖校验及真正的执行沙箱。”

讲完后主动展开一个你最熟悉的失败修复案例。不要在开场把全部技术名词逐项念完。

**3. 能画出并沿代码解释执行链路。**

```text
需求 + 场景配置 → Run / Plan v1 / 独立工作区
                         ↓
                 Provider.next(run)
                         ↓
                  DecisionValidator
                    ↙     ↓      ↘
                 Replan  Action  Final
                    ↓     ↓       ↓
              更新计划  风险审批  Runtime 验收
                          ↓
                       Tool 执行
                          ↓
                    Observation 校验
                          ↓
                    更新状态、保存轨迹
                          ↓
                     下一轮决策
```

| 要讲的内容 | 代码入口 |
| --- | --- |
| Run 创建、模板计划与预算 | [agent-runtime.service.ts](/Users/songyiming/Documents/project/Agent--Code-main/Node/第四章/06-software-engineering-agent/server/src/agent/agent-runtime.service.ts:23) |
| 主循环与三类决策 | [agent-runtime.service.ts](/Users/songyiming/Documents/project/Agent--Code-main/Node/第四章/06-software-engineering-agent/server/src/agent/agent-runtime.service.ts:323) |
| 计划与决策数据结构 | [agent.types.ts](/Users/songyiming/Documents/project/Agent--Code-main/Node/第四章/06-software-engineering-agent/server/src/agent/agent.types.ts:1) |
| Provider 路由 | [agent-provider.service.ts](/Users/songyiming/Documents/project/Agent--Code-main/Node/第四章/06-software-engineering-agent/server/src/agent/agent-provider.service.ts:1) |
| 模型请求、重试及解析 | [deepseek-provider.service.ts](/Users/songyiming/Documents/project/Agent--Code-main/Node/第四章/06-software-engineering-agent/server/src/agent/deepseek-provider.service.ts:1) |
| 模型上下文组织 | [agent-context.service.ts](/Users/songyiming/Documents/project/Agent--Code-main/Node/第四章/06-software-engineering-agent/server/src/agent/agent-context.service.ts:28) |
| 工具参数与权限校验 | [decision-validator.service.ts](/Users/songyiming/Documents/project/Agent--Code-main/Node/第四章/06-software-engineering-agent/server/src/agent/decision-validator.service.ts:55) |
| Observation 校验 | [result-validator.service.ts](/Users/songyiming/Documents/project/Agent--Code-main/Node/第四章/06-software-engineering-agent/server/src/agent/result-validator.service.ts:1) |
| 审批暂停与恢复 | [agent-runtime.service.ts](/Users/songyiming/Documents/project/Agent--Code-main/Node/第四章/06-software-engineering-agent/server/src/agent/agent-runtime.service.ts:230) |
| Replan 与最终验收 | [agent-runtime.service.ts](/Users/songyiming/Documents/project/Agent--Code-main/Node/第四章/06-software-engineering-agent/server/src/agent/agent-runtime.service.ts:664) |
| 工作区与路径边界 | [workspace.service.ts](/Users/songyiming/Documents/project/Agent--Code-main/Node/第四章/06-software-engineering-agent/server/src/agent/workspace.service.ts:26) |
| 固定命令执行 | [command.service.ts](/Users/songyiming/Documents/project/Agent--Code-main/Node/第四章/06-software-engineering-agent/server/src/agent/command.service.ts:103) |
| 端到端测试与 mock Provider 测试 | [agent-runtime.test.ts](/Users/songyiming/Documents/project/Agent--Code-main/Node/第四章/06-software-engineering-agent/server/test/agent-runtime.test.ts:38) |

**4. 面试高频追问：为什么做这个项目？**

回答从具体规则开始：特定代码任务需要限制修改范围、保留过程证据、在删除前审批，并要求测试和类型检查后才算完成。因此将这些规则收敛到 Runtime，使它们能独立于模型提示词实施。

避免把动机建立在“某个现成产品完全不能定制”上。项目价值可以用你的规则和实现证明。准备说清你实际设计／改造了哪些模块，以及设计发生过哪些调整。

**5. ReAct、Plan-and-Execute 和普通工作流有什么区别？**

ReAct 在这里对应“依据当前状态选择动作 → 工具执行 → 获得 Observation → 再次决策”的多轮闭环。代码记录的一句 reasoning 是决策依据，不等于保存模型内部推理。Plan-and-Execute 为这条闭环提供目标、步骤、状态和依赖信息；Replan 用新证据调整执行方向。

AI 模式下一步可以随 Observation 改变，Replay 模式下一步来自预设轨迹。Replay 是用于验证相同 Runtime 的确定性流程，不能将其脚本化修复描述为模型自主发现。

**6. Provider 为什么抽象？Action、Replan、Final 为什么分开？**

Provider 负责产生决策，Runtime 负责执行决策。统一 ProviderResult 后，AI 和 Replay 共用权限、预算、审批、轨迹及验收逻辑，也便于在测试中使用预设决策定位 Runtime 问题。

Action 改变外部状态或收集信息，Replan 改变计划状态，Final 提出结束请求。区分三类结果便于分别校验、记录和测试。当前替换新模型仍需新增 Provider 并改路由，不要说成已经支持无配置热插拔。

**7. 模型返回非法 JSON、工具名或参数怎么办？**

当前请求使用 JSON 输出模式，Provider 解析决策，再由 DecisionValidator 检查工具、参数、计划步骤和文件权限。JSON 合法不代表语义合法，TypeScript 类型断言也不等于运行时校验。

模型请求对网络问题、部分 HTTP 错误和空响应有限重试，最多 3 次、指数退避；合法响应中的非法决策 JSON 当前会失败退出，不会自动给模型反馈修复。可以提出下一步使用完整 Schema 校验，并在有限次数内回传结构化错误，但这是改进方向。

**8. 为什么测试失败也是有效 Observation？**

工具执行是否返回完整结果，与被测代码是否通过测试是两回事。run_tests 返回完整结果且 passed=false，表示拿到了有效失败证据；ResultValidator 允许保存结果，模型可以据此定位问题。路径非法、补丁不匹配或工具抛错等则进入 failures。

AI 模式对工具异常允许前两次重新决策，超过后人工接管。失败测试本身不会消耗这项工具异常恢复次数。这个区别可以结合具体测试输出讲清。

**9. Replanning 到底怎样发生？**

使用 overdue-boundary 案例：初始计划怀疑完成状态过滤；第一次运行测试，完成状态用例通过，截止时间相等用例失败。新的证据改变了调查方向。

Replan 引用失败 Observation ID，取消三个尚未完成的旧步骤，新增边界检查、比较符修正和回归验证步骤，计划版本从 1 升为 2，保留已完成的 reproduce-failure。随后读取实现和测试，将 dueAt <= now 改为 dueAt < now，再运行测试、类型检查和 Diff。

当前校验要求真实证据 ID、新增 1—3 个步骤和 ID 不重复；没有强制证据必须是失败，也未校验 dependsOn 的完整性或环。Replay 的 Replan 来自模板，AI 的 Replan 来自模型返回。

**10. 有 dependsOn 就是 DAG 调度了吗？**

当前依赖是 Plan State 的数据，进入提示词供模型参考；运行时只检查步骤是否存在，尚未阻止前置步骤未完成时执行后续步骤，也未约束 completesStepIds 必须由匹配的成功证据完成。

若扩展为严格调度，要校验依赖存在、无环、取消步骤后的引用有效；执行前检查前置状态；步骤完成时核对证据。能说明目前边界及补齐位置，比声称已经严格保证更有说服力。

**11. 工具封装与 MCP 有什么区别？**

工具封装定义“能做什么、参数是什么、结果是什么”；模型的结构化调用机制定义“怎样提出调用”；MCP 提供工具等能力的标准交互协议。三者处于不同层次，封装一个 read_file 并不意味着接入 MCP。

当前项目是 JSON 决策协议 + 本地 ToolRegistry 分发，未看到 MCP 实现。若另有 MCP 版本，准备讲清 Client／Server、传输、工具发现、Schema，以及 MCP 工具如何仍经过 Runtime 的权限与审批。不要为保留关键词而临时虚构接入细节。

**12. 如何限制 Agent 权限？固定命令够安全吗？**

当前实现：独立复制目录；拒绝绝对路径并检查规范化路径边界；按场景限制可写、可删文件；不开放 Shell 工具；测试与类型检查通过固定程序和参数执行；精确替换要求原文唯一匹配。测试文件不在可写白名单中。

边界要主动理解：路径字符串检查没有处理符号链接真实目标；固定测试命令仍会运行模型修改过的代码，该代码可能访问文件、网络或子进程。子进程当前还继承服务端环境。因此“模型没有任意 Shell 工具”不能推导为“任何执行都无法越界”。

扩展时考虑真实路径校验、容器／其他执行沙箱、最小权限身份、环境变量白名单、网络策略和进程资源限制。来自代码与工具输出的文本也可能包含提示注入，不能让它修改 Runtime 的权限政策。

**13. 人工审批为什么不能只做弹窗？**

核心保证在后端：高风险 Action 校验后，保存 pendingApproval，切换 waiting_approval 并退出执行循环。前端显示工具与参数，用户批准后，Runtime 恢复保存的原 Action，不重新向模型请求另一条删除动作；拒绝则停止且不执行删除。

批准等待时间会累计到 approvalWaitMs，从执行预算中扣除；恢复原 Action 不重复累计操作指纹。当前高风险规则基于工具名称，主要演示删除；install_dependency 虽被注册为高风险，但决策校验器未开放且工具实现不执行安装。

生产化应考虑审批身份、Action 内容绑定、状态版本、重复请求和待审批期间文件变化。当前状态有 JSON 留档，但进程重启后没有自动加载恢复，不能承诺崩溃后审批流程自然续跑。

**14. 如何避免无限循环和失控消耗？**

当前默认值是 30 轮、25 次工具调用、8 个变更文件、120 秒执行预算，同一工具与参数的 Action 最多出现 2 次。工具／参数指纹排除随机 Action ID，命令单次还有 20 秒超时。超预算进入 human_handoff。

这些有取舍：指纹会误判“修改后再次执行测试”这样的合理重复，也可能因为 JSON 对象键顺序不同漏判。下一步可以规范化参数，并结合代码版本和是否获得新证据判断停滞。

总时间在轮次边界检查，是软预算；模型调用可能持续到单次超时或重试结束。文件变更计数在 Diff／Final 才刷新，尚非写入前的硬约束。Token 使用已有统计，没有总 Token 或费用限制；Provider 内重试的统计也不是全部请求实际消耗的精确账单。

**15. 模型说完成，为什么不直接结束？**

Final 是结束请求。Runtime 自己取最新 Diff，检查是否还有 pending／running 步骤、预期文件是否修改／删除、测试和类型检查是否通过、特定场景是否达到 Plan v2。不满足则人工接管，不记为 completed。

当前验收规则来自 scenario.expected，completionCriteria 的文字用于目标描述和最终报告，不是通用自然语言规则执行器。测试及类型检查提供明确证据，也不能证明未覆盖需求都正确。

非常值得准备的追问：“先测试通过，再改坏代码，最后 Final，会怎样？”当前 verification 没有在写删之后失效，可能引用旧代码的通过结果。优先改进是记录 workspaceRevision／内容哈希，每次写删提升版本，验收要求测试和类型检查证据对应最终版本。当前仅说明这个风险，没有在本次面试准备中修改实现。

**16. 状态、日志、并发与取消怎样管理？**

AgentRun 聚合计划、观察、失败、预算、审批、验证结果和停止原因。Trace 记录决策、执行、工具结果、校验、计划更新、审批及报告；Action／Observation ID 用于关联。这里的轨迹是执行事件与简短决策依据，不是模型完整内部推理。

RunStore 用内存 Map 读取，逐步写入 .agent/run.json。尚未实现启动恢复、事务日志或幂等副作用；文件执行与状态写入之间发生崩溃仍需设计恢复规则。同 Run 用 activeExecutions Set 防止单进程重复调度，不是跨进程锁。

取消会改 Run 状态，但已经发出的模型请求或子进程没有统一取消信号。未来需要在模型请求、工具执行及状态提交前传播取消和重新检查状态。上下文目前按最近 14 条 Observation、5 条失败、8 条决策／恢复截取，长字符串截断，尚无整体 Token 预算或关键证据摘要保留策略。

**17. 如何证明项目有效？**

截至 2026-10-10，本次运行 npm test 为 7/7 通过，npm run check 通过。测试覆盖 priority 实现、基于失败证据的 Plan v2、批准删除、审批时间扣除、拒绝保留文件、路径越界拒绝、mock 429 后重试。

这些证明当前流程在这些用例中的行为，不能证明真实模型在通用仓库上的成功率。Replay 结果与 mock Provider 结果要和真实模型端到端评测分开记录。

面试前自行补一组真实模型重复运行记录；包含每次成功／失败、失败位置、工具次数、Token、耗时、人工介入和最终 Diff。比较有／无 Replan 或只用提示词／加 Runtime 验收时，应使用同模型、同任务、同预算和明确验收标准，报告样本量。三类固定任务的结果不能外推到任意仓库。不要编造提效或成功率数字。

**18. 准备三段演示，每段控制在 2—3 分钟。**

需求实现：初始失败 → 读取类型、Service、Controller → 修改三个文件 → 测试、类型检查 → Diff → Runtime 验收。解释为什么测试文件不能修改。

缺陷修复：初始假设 → 失败用例推翻假设 → 证据 ID → Plan v2 取消旧步骤、保留完成步骤 → 比较符修改 → 回归通过。突出“为什么需要调整计划”，不要只展示 Plan 版本数字变化。

安全重构：搜索引用 → 读取目标 → 待审批时文件仍存在 → 批准后删除 → 回归验收；再展示拒绝时文件保留。解释后端暂停点及恢复原 Action。

现场稳定性可以用 Replay 展示，同时明确说明轨迹是预设的；另准备真实 AI 运行日志和屏幕录制，解释两类证据分别验证什么。启动方式：npm run dev，前端 http://localhost:5178。

**19. 五天复习安排。**

| 时间 | 工作 | 达标标准 |
| --- | --- | --- |
| 第 1 天 | 对齐简历，画链路，阅读 Runtime 和 types | 不看笔记讲完 90 秒介绍，解释各模块职责 |
| 第 2 天 | 复习 Provider、JSON 校验、ReAct、Observation、Replan | 能解释非法决策、失败测试、工具异常三种处理 |
| 第 3 天 | 复习路径权限、审批、预算和状态 | 能讲清后端保证与应用层隔离的边界 |
| 第 4 天 | 练三类演示，整理真实模型数据与局限 | 每项简历描述有代码位置和一个可展示证据 |
| 第 5 天 | 录一轮 30 分钟模拟面试，复盘卡顿问题 | 先直接答问题，再解释实现、案例、取舍；不靠术语堆叠 |

只剩一天时：优先对齐简历、练项目介绍、吃透 Replan 案例，再准备“旧验证结果”“MCP 未接入”“目录不等于沙箱”这三类边界追问。

**20. 自测题。**

不看代码回答：一条 Action 怎样从模型走到真实文件？失败测试怎样进入下一轮上下文？Replan 保留了哪个完成步骤？审批批准后执行的是哪个 Action？Final 前 Runtime 查了哪些字段？模型修改测试会在哪层被拒绝？120 秒是否硬截止？dependsOn 是否被强制执行？run.json 能否让重启自动续跑？测试通过后再次修改代码，旧证据是否失效？

每道题用“结论 → 代码机制 → 一个实例 → 当前局限”回答。最核心的准备成果，是能把项目里的规则讲成可验证的工程行为。

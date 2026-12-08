# 四门课程正文与来源覆盖

更新：2026-12-04。以下为按官方资料重新组织的教学讲义，不冒充原视频逐字转录。只有“课程”类型生成视频课件及三列白板；IDE实践、章节自测和正式认证继续独立分流。

| 课程 | 讲解课节 | 视频知识点 | 三列讲义段落 | 图表对 |
| --- | ---: | ---: | ---: | ---: |
| 大模型分布式训练 | 27 | 85 | 255 | 85 |
| 大模型推理服务部署 | 2 | 6 | 18 | 6 |
| 昇腾性能调优实战 | 2 | 6 | 18 | 6 |
| 从RAG到智能体应用 | 2 | 6 | 18 | 6 |

## 逐课对应

### 大模型分布式训练

| 课节 | 知识点 | 参考资料 |
| --- | --- | --- |
| 1-1 昇腾 NPU 与 Da Vinci 计算架构 | 从训练框架到昇腾 NPU；Da Vinci 架构中的计算单元；存储层级与数据驻留；数据搬运、计算与同步；把训练运算映射到硬件；多核任务与数据分块；从架构理解走向性能观察 | [昇腾硬件抽象与数据流](https://www.hiascend.com/doc_center/source/zh/canncommercial/80RC3/developmentguide/opdevg/Ascendcopdevg/atlas_ascendc_10_0015.html) |
| 1-2 CANN 软件栈与训练任务执行链 | 训练任务如何跨越软件层；计算图与算子之间的关系；区分编译、运行与同步 | [昇腾硬件抽象与数据流](https://www.hiascend.com/doc_center/source/zh/canncommercial/80RC3/developmentguide/opdevg/Ascendcopdevg/atlas_ascendc_10_0015.html)、[MindSpore 动静态图结合](https://www.mindspore.cn/docs/zh-CN/r2.3.0/design/dynamic_graph_and_static_graph.html) |
| 1-4 片上内存、数据搬运与算力单元 | 计算单元按任务类型分工；存储层级决定数据搬运路径；用分块同时考虑容量与复用 | [昇腾硬件抽象与数据流](https://www.hiascend.com/doc_center/source/zh/canncommercial/80RC3/developmentguide/opdevg/Ascendcopdevg/atlas_ascendc_10_0015.html) |
| 2-1 动态图、静态图与动静统一 | 动态图与静态图的执行方式；模式切换不等于忽略语法约束；正确比较两种模式的性能 | [MindSpore 动静态图结合](https://www.mindspore.cn/docs/zh-CN/r2.3.0/design/dynamic_graph_and_static_graph.html) |
| 2-2 Cell、计算图与执行生命周期 | Cell组织网络层与参数；训练模式与推理模式应显式区分；一次Cell调用的执行生命周期 | [MindSpore Cell接口与执行模式](https://www.mindspore.cn/docs/zh-CN/r2.3.0/api_python/nn/mindspore.nn.Cell.html) |
| 2-4 自动微分与参数更新链路 | 前向计算同时提供损失与预测；value_and_grad连接损失与梯度；优化器完成一次参数更新 | [MindSpore value_and_grad自动微分](https://www.mindspore.cn/docs/zh-CN/r2.3.0/api_python/mindspore/mindspore.value_and_grad.html) |
| 3-1 MindFormers 组件与训练入口 | 从运行入口追踪训练组件；按运行模式选择工作流程；把环境问题与组件问题分开 | [MindFormers YAML 配置说明](https://www.mindspore.cn/mindformers/docs/zh-CN/r1.3.2/appendix/conf_files.html) |
| 3-2 YAML 配置的继承与覆盖规则 | YAML集中描述训练任务；以最终生效值解释运行行为；权重加载与恢复训练有不同语义 | [MindFormers YAML 配置说明](https://www.mindspore.cn/mindformers/docs/zh-CN/r1.3.2/appendix/conf_files.html) |
| 3-4 Tokenizer、数据集与 Checkpoint 装配 | Tokenizer决定文本到标记的映射；数据集字段应对齐训练目标；Checkpoint应匹配模型与并行策略 | [MindFormers YAML 配置说明](https://www.mindspore.cn/mindformers/docs/zh-CN/r1.3.2/appendix/conf_files.html)、[MindFormers数据集处理](https://www.mindspore.cn/mindformers/docs/zh-CN/r2.1.0/feature/dataset.html)、[MindFormers分布式权重切分与合并](https://www.mindspore.cn/mindformers/docs/zh-CN/r1.3.2/function/transform_weight.html) |
| 4-1 数据并行与梯度同步 | 数据并行为每个副本分配样本；区分局部批次与有效批次；同步通信会影响扩展效率 | [MindSpore 分布式并行训练模式](https://www.mindspore.cn/tutorials/experts/en/r2.0/parallel/introduction.html) |
| 4-2 张量并行、流水线并行与序列并行 | 张量并行切分单层计算；流水线并行沿模型层分段；序列切分需匹配框架实现 | [MindSpore 分布式并行训练模式](https://www.mindspore.cn/tutorials/experts/en/r2.0/parallel/introduction.html) |
| 4-4 混合并行配置与通信代价 | 并行维度共同约束设备布局；通信拓扑影响切分方案选择；逐次验证混合并行的收益 | [MindSpore 分布式并行训练模式](https://www.mindspore.cn/tutorials/experts/en/r2.0/parallel/introduction.html) |
| 5-1 MindSpeed-LLM 工程结构与启动器 | MindSpeed LLM采用独立训练后端；从任务脚本定位项目目录；训练、预处理与转换是不同任务 | [MindSpeed LLM 官方介绍](https://github.com/Ascend/MindSpeed-LLM/blob/master/docs/zh/introduction.md)、[MindSpeed LLM项目导读](https://github.com/Ascend/MindSpeed-LLM/blob/master/docs/zh/project_guide.md)、[MindSpeed LLM任务入口指南](https://github.com/Ascend/MindSpeed-LLM/blob/master/docs/zh/task_entry_guide.md) |
| 5-2 Rank Table、通信域与启动参数 | Rank标识进程而非任意文件序号；Rank Table与动态协商各有入口；从日志确认通信域已建立 | [MindSpeed LLM任务入口指南](https://github.com/Ascend/MindSpeed-LLM/blob/master/docs/zh/task_entry_guide.md)、[HCCL通信域初始化流程](https://www.hiascend.com/doc_center/source/zh/canncommercial/900/API/hcclug/hcclug_000027.html) |
| 6-1 大模型语料处理流水线 | 语料清洗先于编码与打包；分词与打包决定训练序列；预训练与SFT需要不同数据语义 | [MindSpeed LLM任务入口指南](https://github.com/Ascend/MindSpeed-LLM/blob/master/docs/zh/task_entry_guide.md)、[MindFormers数据集处理](https://www.mindspore.cn/mindformers/docs/zh-CN/r2.1.0/feature/dataset.html) |
| 6-2 MindRecord 与二进制索引格式 | MindRecord与二进制索引属于不同管线；记录Schema决定可读取的字段；数据文件应与索引及元信息配套 | [MindRecord 格式转换](https://www.mindspore.cn/tutorials/zh-CN/master/dataset/record.html)、[MindSpeed LLM任务入口指南](https://github.com/Ascend/MindSpeed-LLM/blob/master/docs/zh/task_entry_guide.md)、[MindFormers数据集处理](https://www.mindspore.cn/mindformers/docs/zh-CN/r2.1.0/feature/dataset.html) |
| 6-4 数据分片、打乱与流式读取 | 数据分片与数据并行组对应；随机打乱与随机种子共同影响复现；流式读取需要稳定的数据供给 | [MindFormers数据集处理](https://www.mindspore.cn/mindformers/docs/zh-CN/r2.1.0/feature/dataset.html)、[MindSpore 分布式并行训练模式](https://www.mindspore.cn/tutorials/experts/en/r2.0/parallel/introduction.html) |
| 7-1 异构迁移中的结构与算子差异 | 先匹配模型结构再讨论权重转换；注意力与位置编码可能影响对齐；迁移验证应按层缩小差异 | [MindFormers分布式权重切分与合并](https://www.mindspore.cn/mindformers/docs/zh-CN/r1.3.2/function/transform_weight.html)、[MindSpeed LLM 官方介绍](https://github.com/Ascend/MindSpeed-LLM/blob/master/docs/zh/introduction.md) |
| 7-2 权重映射、切分与合并规则 | 权重映射包含名称、形状与布局；分布式检查点与并行策略绑定；转换完成后单独验证加载与计算 | [MindFormers分布式权重切分与合并](https://www.mindspore.cn/mindformers/docs/zh-CN/r1.3.2/function/transform_weight.html)、[MindSpeed LLM任务入口指南](https://github.com/Ascend/MindSpeed-LLM/blob/master/docs/zh/task_entry_guide.md) |
| 7-4 Logits、Loss 与精度对齐方法 | Logits比较应对齐输入与位置；Loss对照需要相同标签与归约；数值对齐与任务效果相互补充 | [MindFormers分布式权重切分与合并](https://www.mindspore.cn/mindformers/docs/zh-CN/r1.3.2/function/transform_weight.html)、[MindSpore value_and_grad自动微分](https://www.mindspore.cn/docs/zh-CN/r2.3.0/api_python/mindspore/mindspore.value_and_grad.html) |
| 8-1 SFT 数据组织与训练目标 | SFT将任务示例组织为监督信号；训练集与评估集承担不同职责；从基础权重开始建立微调基线 | [全参微调与 LoRA 微调](https://www.mindspore.cn/mindformers/docs/zh-CN/stable/feature/finetune.html)、[MindFormers数据集处理](https://www.mindspore.cn/mindformers/docs/zh-CN/r2.1.0/feature/dataset.html) |
| 8-2 LoRA 原理与关键超参数 | LoRA用低秩增量适配基座模型；Rank与缩放参数有不同作用；保存适配器时保留基座信息 | [全参微调与 LoRA 微调](https://www.mindspore.cn/mindformers/docs/zh-CN/stable/feature/finetune.html) |
| 9-1 分布式训练故障分层诊断法 | 按出错阶段划分训练故障；跨Rank日志用于寻找首个异常；最小复现应保留关键条件 | [HCCL多机建链故障定位](https://www.hiascend.com/doc_center/source/zh/canncommercial/900/API/hcclug/hcclug_000038.html)、[MindFormers YAML 配置说明](https://www.mindspore.cn/mindformers/docs/zh-CN/r1.3.2/appendix/conf_files.html) |
| 9-2 Loss 异常、溢出与梯度问题 | Loss异常先核对数据与目标；混合精度可能引入数值范围问题；梯度问题需要沿求导路径检查 | [MindSpore value_and_grad自动微分](https://www.mindspore.cn/docs/zh-CN/r2.3.0/api_python/mindspore/mindspore.value_and_grad.html)、[全参微调与 LoRA 微调](https://www.mindspore.cn/mindformers/docs/zh-CN/stable/feature/finetune.html) |
| 9-4 收敛曲线与超参数联合分析 | 解释收敛曲线前先统一统计口径；学习率计划应与训练进度对应；训练损失与评估效果一起判断 | [全参微调与 LoRA 微调](https://www.mindspore.cn/mindformers/docs/zh-CN/stable/feature/finetune.html)、[MindFormers YAML 配置说明](https://www.mindspore.cn/mindformers/docs/zh-CN/r1.3.2/appendix/conf_files.html) |
| 10-1 吞吐、时延、显存与利用率指标 | 吞吐、时延与批次是不同口径；显存指标需要区分状态与峰值；利用率必须与时间线相互解释 | [MindSpore性能分析与MindStudio时间线](https://www.mindspore.cn/mindstudio/docs/zh-CN/stable/feature/performance.html)、[msprof 性能数据采集](https://www.hiascend.com/doc_center/source/zh/CANNCommunityEdition/910beta2/devaids/Profiling/atlasprofiling_16_0011.html) |
| 10-2 MindSpore Profiler 与时间线分析 | Profiler采集围绕目标问题设计；Timeline关联主机与设备事件；从算子统计回到端到端步骤 | [MindSpore性能分析与MindStudio时间线](https://www.mindspore.cn/mindstudio/docs/zh-CN/stable/feature/performance.html)、[msprof 性能数据采集](https://www.hiascend.com/doc_center/source/zh/CANNCommunityEdition/910beta2/devaids/Profiling/atlasprofiling_16_0011.html) |

### 大模型推理服务部署

| 课节 | 知识点 | 参考资料 |
| --- | --- | --- |
| 1-1 核对软硬件与模型支持 | 部署环境按芯片与软件栈配套；模型目录不仅包含权重文件；从设备可见逐步验证到服务响应 | [MindIE LLM官方快速开始](https://github.com/Ascend/MindIE-LLM/blob/master/docs/zh/user_guide/quick_start/quick_start.md)、[MindIE Service配置参数说明](https://www.hiascend.com/doc_center/source/zh/mindie/10RC3/mindieservice/servicedev/mindie_service0285.html) |
| 2-1 理解服务配置与启动状态 | MindIE服务配置由多个部分组成；模型部署配置要相互一致；启动成功与模型可用分阶段判断 | [MindIE Service配置参数说明](https://www.hiascend.com/doc_center/source/zh/mindie/10RC3/mindieservice/servicedev/mindie_service0285.html)、[MindIE LLM官方快速开始](https://github.com/Ascend/MindIE-LLM/blob/master/docs/zh/user_guide/quick_start/quick_start.md) |

### 昇腾性能调优实战

| 课节 | 知识点 | 参考资料 |
| --- | --- | --- |
| 1-1 定义任务基线与性能目标 | 调优先明确任务与验收指标；预热与稳态统计分开记录；控制变量后再比较优化收益 | [msprof AI任务性能数据采集](https://www.hiascend.com/doc_center/source/zh/CANNCommunityEdition/910beta2/devaids/Profiling/atlasprofiling_16_0011.html)、[MindStudio 性能调优](https://www.mindspore.cn/mindstudio/docs/zh-CN/stable/feature/performance.html) |
| 2-1 判读主机与设备时间线 | 时间线同时观察主机与设备；区分累计耗时与关键路径耗时；从空闲区间追溯供给与依赖 | [MindStudio 性能调优](https://www.mindspore.cn/mindstudio/docs/zh-CN/stable/feature/performance.html)、[msprof AI任务性能数据采集](https://www.hiascend.com/doc_center/source/zh/CANNCommunityEdition/910beta2/devaids/Profiling/atlasprofiling_16_0011.html) |

### 从RAG到智能体应用

| 课节 | 知识点 | 参考资料 |
| --- | --- | --- |
| 1-1 规划文档来源与切分策略 | RAG把外部知识连接到生成模型；解析与切分保留文档的语义边界；知识块需要来源与版本信息 | [Ascend RAG SDK功能与模块](https://github.com/Ascend/RAGSDK/blob/master/README.md)、[RAG SDK官方快速入门](https://github.com/Ascend/RAGSDK/blob/master/docs/zh/03-quickstart.md) |
| 2-1 组织重排、上下文与引用回答 | 召回与重排解决不同的问题；上下文组装受长度与证据约束；回答评估检查事实、引用与无答案场景 | [Ascend RAG SDK功能与模块](https://github.com/Ascend/RAGSDK/blob/master/README.md)、[LangChain Retrieval](https://docs.langchain.com/oss/python/deepagents/retrieval) |

## 内容与交互检查

- 33个讲解课节共103个知识点，309段三列正文，103幅关系图及103张对照表；完整视频课件、透明前景和独立图解共309份SVG。
- 视频、白板、笔记基础内容、字幕及摘要从同一蓝图读取；正文不再套用“概念与边界／执行过程／验收”模板标题。
- MindSpeed LLM与MindSpore训练链路、MindRecord与Megatron二进制索引明确区分；具体接口或字段保留对应参考资料版本。
- 素材容量检查与来源引用检查由一键生成器执行；需要真实设备的实践仍在配套环境执行。

## 页面验收结果

2026-12-04逐一打开33个讲解课节并切换全部103个知识节点，核对视频前景路径、三列文字、表格行数、来源入口和图像加载，全部通过；另检查打字结束后图表揭示。课程详情1250px下四项指标同排，进度区位于四项指标右侧、计划按钮左侧，四个图标正常加载。

2026-12-07续验：内容与资源检查再次通过；901px与390px课程统计栏无横向溢出，图标完整，进度及按钮按屏宽排列。首次HTML图标与脚本完成后的图标一致；无匹配官方认证的课程使用实践记录图标。原8770端口被系统服务占用，本轮本机预览使用8771。

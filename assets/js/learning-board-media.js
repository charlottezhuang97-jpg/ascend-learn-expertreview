/* One board shows only its extracted concept diagram and its matching table. */
(() => {
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const operator=[
 [['对象','规格与边界'],['输入 x、y','形状和类型一致，明确元素对应'],['计算规则','z[i] = x[i] + y[i]'],['输出 z','逐项核对参考结果']],
 [['流类型','作用'],['异步指令流','Scalar 分发指令，各单元异步执行'],['同步信号流','保证依赖关系与正确执行顺序'],['计算数据流','Global ↔ Local ↔ Vector / Cube']],
 [['阶段','数据与操作'],['CopyIn','Global Memory → Local Memory'],['Compute','对 LocalTensor 调用 Add'],['CopyOut','结果搬回 Global，核对输出']],
 [['阶段','缓冲 A','缓冲 B'],['时隙 1','搬入数据','等待'],['时隙 2','计算','搬入数据'],['时隙 3','再次搬入','计算']],
 [['参数示意','含义'],['totalLength','总元素数量'],['blockLength','每核处理数量'],['tileLength','每次搬运 / 计算数量'],['tailLength','尾块有效元素数']],
 [['检查项','重点关注','验收目标'],['元素覆盖','整除、不能整除与小规模输入','不漏算、不重复计算'],['尾块边界','最后一块的有效元素数','只访问有效的数据范围'],['核心独立','各核心的数据起点与范围','分配清晰，避免越界']],
 [['验收阶段','保留依据','检查重点'],['正确性','输入、输出与参考值','结果一致，边界可验证'],['集成验证','环境、编译与构建参数','单算子调用到计算图接入'],['性能对比','Profiling记录与对比结果','搬运、计算、流水等待']]
 ];
 const mindie=[
 [['内容形式','输入','输出'],['文本生成','问题或描述','生成文本'],['图像生成','主题或场景','生成图像']],
 [['提示词要素','表达内容'],['任务','希望模型完成什么'],['上下文','背景与必要材料'],['约束','形式、范围和输出要求']],
 [['维度','传统 AI','生成式 AI'],['主要目标','分析、预测或执行','根据提示创建内容'],['常见输出','分类、分数或决策','文本、图像或代码']],
 [['方式','主要创作者'],['PGC','专业创作者或团队'],['UGC','普通用户与参与者'],['生成式 AI','AI辅助生成与人工核验']],
 [['优势','应用理解'],['灵活性','适配多种内容任务'],['辅助创新','探索与比较不同方案'],['效率','辅助起草、总结和改写']],
 [['技术路线','核心理解'],['GAN','生成器与判别器对抗学习'],['VAE','学习概率潜在空间'],['Transformer','以注意力组织序列建模']],
 [['步骤','含义'],['编码','映射到潜在分布'],['采样','从潜在空间取样'],['解码','生成或重构数据']]
 ];
 window.LearningBoardMedia={markup(course,page,image,alt){const rows=(course==='operator'?operator:mindie)[page];if(!rows)return `<img src="${esc(image)}" alt="${esc(alt)}">`;const source=course==='operator'?(page===1?'assets/images/operator-theory/ai-core-parallel-diagram.svg?v=3':`assets/images/operator-theory/diagram-${page+1}.svg?v=1`):image;return `<div class="board-media-diagram"><img src="${esc(source)}" alt="${esc(alt)}"><figcaption>${esc(alt)}</figcaption></div><div class="board-media-table"><table><caption>要点对照</caption><thead><tr>${rows[0].map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(row=>`<tr>${row.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}};
})();

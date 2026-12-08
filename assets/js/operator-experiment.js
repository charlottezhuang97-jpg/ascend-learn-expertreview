/* Ascend C uses the shared HiDevLab surface, with its own files and learning context. */
(() => {
  if(new URLSearchParams(location.search).get('course')!=='operator')return;
  const floor=document.querySelector('.fixed1030-floor-learning');if(!floor)return;
  const files={
    'add_custom.cpp':`#include "kernel_operator.h"
// 单个 tile 的教学片段；外层 Kernel 需按 TilingData 循环和设置数据地址。
__aicore__ inline void ComputeTile(AscendC::LocalTensor<float> z,
    AscendC::LocalTensor<float> x, AscendC::LocalTensor<float> y,
    uint32_t validCount) {
  AscendC::Add(z, x, y, validCount);
}
// 完整流水：CopyIn -> ComputeTile -> CopyOut
// Queue 入队、出队与释放应遵守数据依赖。
`,
    'tiling_notes.md':'# Host 侧 Tiling\n\n1. 获取输入形状与元素数。\n2. 确定 blockDim、每核数据量与 tileLength。\n3. 通过 TilingData 传递参数。\n4. 对尾块使用有效元素数，避免越界。',
    'verify_add.py':'# 浏览器学习预览的参考数据\nx = [1, 2, 3, 4]\ny = [5, 6, 7, 8]\nexpected = [a + b for a, b in zip(x, y)]\nprint(expected)\n# NPU 实验中需读取 Kernel 实际输出并与参考值比较。',
    'README.md':'# Add 算子实验\n\n目标：理解 Kernel 的 CopyIn、Compute、CopyOut 流水。\n先明确规格，再完成 Tiling 与数据搬运，最后运行正确性验证。\n当前页面提供可编辑的学习片段与浏览器计算预览；完整工程需在 CANN 环境编译运行。'
  };
  let selected='add_custom.cpp';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const surface=document.createElement('main');surface.className='ex-surface operator-experiment';surface.hidden=true;
  surface.innerHTML=`<header class="ex-course"><a href="course-preview.html?course=operator" aria-label="返回课程详情">←</a><button type="button" data-operator-directory>Ascend C 算子开发</button></header><section class="ex-workbench"><header class="ex-menu"><span class="ex-brand" aria-label="HiDevLab"></span><strong>在线环境</strong><span class="operator-preview-label">浏览器学习预览</span><button type="button" data-operator-run>▷ 运行预览</button></header><nav class="ex-rail" aria-label="工作区">▤</nav><aside class="ex-explorer"><header>Project · AddCustom</header><div class="ex-tree">${Object.keys(files).map(name=>`<button type="button" class="ex-tree-file" data-operator-file="${name}">${esc(name)}</button>`).join('')}</div></aside><section class="ex-editor"><nav class="ex-tabs"><span data-operator-filename></span></nav><div class="ex-breadcrumb">AddCustom / Kernel</div><div class="operator-editor-area"><textarea spellcheck="false" aria-label="编辑算子实验代码"></textarea></div><section class="operator-terminal"><header>Terminal · 输出</header><pre tabindex="0" aria-live="polite">打开文件并编辑，点击“运行预览”检查 Add 参考结果。</pre></section></section><footer class="operator-lab-status">Ascend C · Add Kernel　｜　片段仅用于学习，NPU 编译与性能验证需连接 CANN 实验环境。</footer></section>`;
  floor.append(surface);
  const input=surface.querySelector('textarea');
  function open(name){selected=name;input.value=files[name];surface.querySelector('[data-operator-filename]').textContent=name;surface.querySelectorAll('[data-operator-file]').forEach(b=>b.classList.toggle('active',b.dataset.operatorFile===name));}
  input.addEventListener('input',()=>files[selected]=input.value);
  surface.addEventListener('click',event=>{const b=event.target.closest('button');if(!b)return;if(b.dataset.operatorFile)open(b.dataset.operatorFile);if(b.hasAttribute('data-operator-directory'))document.querySelector('.lesson-directory-trigger')?.click();if(b.hasAttribute('data-operator-run'))surface.querySelector('.operator-terminal pre').textContent='[浏览器参考计算]\nx = [1, 2, 3, 4]\ny = [5, 6, 7, 8]\nx + y = [6, 8, 10, 12]\n\n已展示参考输出，尚未执行 C++ Kernel。\n下一步：在 CANN 环境编译完整工程，并对照实际输出验证。';});
  const sync=()=>surface.hidden=document.body.dataset.fixedView!=='ide';new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-fixed-view']});sync();open(selected);
  window.AscendStudyData={course:'Ascend C 算子开发',chapter:'算子任务与编程基础',outline:window.AscendCourseCatalog.operator.stages.map(s=>[s.title,s.reason]),points:[['规格定义','明确输入输出、形状与数据类型。'],['Kernel 流水','CopyIn、Compute、CopyOut 与队列依赖。'],['Tiling 与验证','分核分块、尾块处理、正确性与 Profiling。']],cards:[['Host 和 Device 各负责什么？','Host 准备调度和 Tiling 参数；Device Kernel 负责 AI Core 上的数据处理。'],['Add 算子的验证顺序是什么？','先对照参考值检查正确性，再在目标设备上分析性能。']]};
  document.documentElement.classList.remove('immersive-booting');
})();

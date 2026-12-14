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
  const surface=document.querySelector('.ex-surface'),W=window.MindIEExperimentWorkspace,A=window.AscendCompanion;
  if(!surface||!W||!A)return;
  const welcome=surface.querySelector('.ex-start-page');
  surface.setAttribute('aria-label','HiDevLab 算子开发实验');
  surface.querySelector('[data-ex-directory]').innerHTML='Ascend C 算子开发 <span class="ex-icon ex-chevron" aria-hidden="true"></span>';
  surface.querySelector('[data-ex-directory]').setAttribute('aria-label','打开算子开发课程目录');
  surface.querySelector('[data-ex-mode="board"]').textContent='讲解白板';
  welcome.querySelector('.ex-lab-intro strong').textContent='Ascend C Add 算子实验';
  welcome.querySelector('.ex-lab-intro p').textContent='完成 Add 算子开发，核对逐元素相加的结果。';
  const preview=welcome.querySelector('.ex-inference-preview');
  preview.setAttribute('aria-label','算子结果预览');
  preview.querySelector('h3').innerHTML='<img src="assets/images/ide-welcome/preview-eye.svg" alt="">算子结果预览';
  const values=preview.querySelectorAll('dd');values[0].textContent='x: [1, 2, 3, 4]，y: [5, 6, 7, 8]';values[1].textContent='z: [6, 8, 10, 12]';
  const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='assets/css/mindie-prompt-lab.css?v=check-icon1211';document.head.append(sheet);
  const steps=['准备实验工作区','载入 Add 算子项目','检查输入与验证配置','打开算子实验'];
  let ready=false,busy=false,version=0;
  const check='<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="m6 16 7 7L27 8" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function preparation(phase){return '<section class="mindie-prompt-lab" data-operator-preparation><h3>Ascend C Add 算子实验</h3><div class="mindie-prompt-lab-card"><div class="mindie-prompt-lab-heading"><b>自动准备实验工作区</b></div><ol>'+steps.map((name,i)=>'<li class="'+(i<phase?'done':'waiting')+'"><span class="mindie-prompt-lab-status">'+(i<phase?check:'<span aria-hidden="true">'+(i+1)+'</span>')+'</span><span class="mindie-prompt-lab-label">'+name+'</span></li>').join('')+'</ol><p class="lab-step-body">'+(phase===4?'工作区已就绪。编辑 Kernel、阅读 Tiling 说明，并检查参考输出。':'正在载入本课的项目与验证材料。')+'</p><p class="lab-step-body">浏览器提供学习预览；C++ Kernel 编译与 NPU 执行需要连接 CANN 实验环境。</p></div></section>';}
  async function start(){
    if(busy)return;if(ready){W.openFile('add_custom.cpp');return;}
    busy=true;const token=++version,message=A.beginIsolatedTool('请准备 Ascend C Add 算子实验工作区。',preparation(0)),session=A.getSessionId();
    for(let phase=1;phase<=4;phase++){
      await new Promise(resolve=>setTimeout(resolve,300));if(token!==version)return;
      if(phase===2){W.resetFiles();W.loadFiles(files);}
      if(A.getSessionId()===session)A.updateToolMessage(message,preparation(phase));
    }
    ready=true;busy=false;W.openFile('add_custom.cpp');W.writeOutput('工作区已就绪。打开文件并编辑，点击运行按钮检查 Add 参考结果。\nC++ Kernel 尚未执行，需在 CANN 实验环境编译与验证。');
  }
  function run(){if(!ready){start();return;}W.writeOutput('[浏览器参考计算]\nx = [1, 2, 3, 4]\ny = [5, 6, 7, 8]\nx + y = [6, 8, 10, 12]\n\n已展示参考输出，尚未执行 C++ Kernel。\n下一步：在 CANN 环境编译完整工程，并对照实际输出验证。');}
  function reset(){version++;busy=false;ready=false;W.progress(-1);A.showHome();}
  window.OperatorExperiment={start,run,reset};
  window.MindIEPromptLab={start,preview:reset};
  surface.addEventListener('click',event=>{if(event.target.closest('[data-ex-reset]')){event.preventDefault();event.stopImmediatePropagation();reset();}},true);
  document.addEventListener('submit',event=>{if(event.target.id!=='uacForm')return;const input=event.target.querySelector('#uacQuestion');if(/开始实验|自动.*(准备|环境)|准备.*算子.*实验/.test(input?.value||'')){event.preventDefault();event.stopImmediatePropagation();input.value='';start();}},true);
  addEventListener('pagehide',()=>version++);
  window.AscendStudyData={course:'Ascend C 算子开发',chapter:'算子任务与编程基础',outline:window.AscendCourseCatalog.operator.stages.map(s=>[s.title,s.reason]),points:[['规格定义','明确输入输出、形状与数据类型。'],['Kernel 流水','CopyIn、Compute、CopyOut 与队列依赖。'],['Tiling 与验证','分核分块、尾块处理、正确性与 Profiling。']],cards:[['Host 和 Device 各负责什么？','Host 准备调度和 Tiling 参数；Device Kernel 负责 AI Core 上的数据处理。'],['Add 算子的验证顺序是什么？','先对照参考值检查正确性，再在目标设备上分析性能。']]};
  document.documentElement.classList.remove('immersive-booting');
})();

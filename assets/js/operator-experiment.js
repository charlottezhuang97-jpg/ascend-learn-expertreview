/* Ascend C uses the shared HiDevLab surface, with its own files and learning context. */
(() => {
  if(new URLSearchParams(location.search).get('course')!=='operator')return;
  const floor=document.querySelector('.fixed1030-floor-learning');if(!floor)return;
  // Original CANN Learning Hub section 2.03 files, including the upstream license.
  const source = 'https://gitcode.com/cann/cann-learning-hub/blob/40ec5050ee8da1e77bc6e3a460abe57c3f382961/tutorials/ascendc_operator_development_light/02_simd_basics_and_vector_operator/02.03_vector_operator_development_with_tpipe_tque.ipynb';
  const files = {
    "CMakeLists.txt": "cmake_minimum_required(VERSION 3.16)\n\nfind_package(ASC REQUIRED)\n\nproject(kernel_samples LANGUAGES ASC CXX)\n\nadd_executable(demo\n    add_custom.asc\n)\n\ntarget_compile_options(demo PRIVATE\n    $<$<COMPILE_LANGUAGE:ASC>:--npu-arch=dav-2201>\n)",
    "add_custom.asc": "#include <cstdint>\n#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <iterator>\n#include \"acl/acl.h\"\n#include \"kernel_operator.h\"\n\nconstexpr uint32_t BUFFER_NUM = 2; // tensor num for each queue\n\nstruct AddCustomTilingData\n{\n    uint32_t totalLength;\n    uint32_t tileNum;\n};\n\nclass KernelAdd {\npublic:\n    __aicore__ inline KernelAdd() {}\n    __aicore__ inline void Init(GM_ADDR x, GM_ADDR y, GM_ADDR z, uint32_t totalLength, uint32_t tileNum)\n    {\n        this->blockLength = totalLength / AscendC::GetBlockNum();\n        this->tileNum = tileNum;\n        this->tileLength = this->blockLength / tileNum / BUFFER_NUM;\n        xGm.SetGlobalBuffer((__gm__ float *)x + this->blockLength * AscendC::GetBlockIdx(), this->blockLength);\n        yGm.SetGlobalBuffer((__gm__ float *)y + this->blockLength * AscendC::GetBlockIdx(), this->blockLength);\n        zGm.SetGlobalBuffer((__gm__ float *)z + this->blockLength * AscendC::GetBlockIdx(), this->blockLength);\n        pipe.InitBuffer(inQueueX, BUFFER_NUM, this->tileLength * sizeof(float));\n        pipe.InitBuffer(inQueueY, BUFFER_NUM, this->tileLength * sizeof(float));\n        pipe.InitBuffer(outQueueZ, BUFFER_NUM, this->tileLength * sizeof(float));\n    }\n    __aicore__ inline void Process()\n    {\n        int32_t loopCount = this->tileNum * BUFFER_NUM;\n        for (int32_t i = 0; i < loopCount; i++) {\n            CopyIn(i);\n            Compute(i);\n            CopyOut(i);\n        }\n    }\n\nprivate:\n    __aicore__ inline void CopyIn(int32_t progress)\n    {\n        AscendC::LocalTensor<float> xLocal = inQueueX.AllocTensor<float>();\n        AscendC::LocalTensor<float> yLocal = inQueueY.AllocTensor<float>();\n        AscendC::DataCopy(xLocal, xGm[progress * this->tileLength], this->tileLength);\n        AscendC::DataCopy(yLocal, yGm[progress * this->tileLength], this->tileLength);\n        inQueueX.EnQue(xLocal);\n        inQueueY.EnQue(yLocal);\n    }\n    __aicore__ inline void Compute(int32_t progress)\n    {\n        AscendC::LocalTensor<float> xLocal = inQueueX.DeQue<float>();\n        AscendC::LocalTensor<float> yLocal = inQueueY.DeQue<float>();\n        AscendC::LocalTensor<float> zLocal = outQueueZ.AllocTensor<float>();\n        AscendC::Add(zLocal, xLocal, yLocal, this->tileLength);\n        outQueueZ.EnQue<float>(zLocal);\n        inQueueX.FreeTensor(xLocal);\n        inQueueY.FreeTensor(yLocal);\n    }\n    __aicore__ inline void CopyOut(int32_t progress)\n    {\n        AscendC::LocalTensor<float> zLocal = outQueueZ.DeQue<float>();\n        AscendC::DataCopy(zGm[progress * this->tileLength], zLocal, this->tileLength);\n        outQueueZ.FreeTensor(zLocal);\n    }\n\nprivate:\n    AscendC::TPipe pipe;\n    AscendC::TQue<AscendC::TPosition::VECIN, BUFFER_NUM> inQueueX, inQueueY;\n    AscendC::TQue<AscendC::TPosition::VECOUT, BUFFER_NUM> outQueueZ;\n    AscendC::GlobalTensor<float> xGm;\n    AscendC::GlobalTensor<float> yGm;\n    AscendC::GlobalTensor<float> zGm;\n    uint32_t blockLength;\n    uint32_t tileNum;\n    uint32_t tileLength;\n};\n\n__global__ __vector__ void add_custom(GM_ADDR x, GM_ADDR y, GM_ADDR z, AddCustomTilingData tiling)\n{\n    KernelAdd op;\n    op.Init(x, y, z, tiling.totalLength, tiling.tileNum);\n    op.Process();\n}\n\nstd::vector<float> kernel_add(std::vector<float> &x, std::vector<float> &y)\n{\n    constexpr uint32_t numBlocks = 8;\n    uint32_t totalLength = x.size();\n    size_t totalByteSize = totalLength * sizeof(float);\n    int32_t deviceId = 0;\n    aclrtStream stream = nullptr;\n    AddCustomTilingData tiling = {/*totalLength:*/totalLength, /*tileNum:*/8};\n    uint8_t *xHost = reinterpret_cast<uint8_t *>(x.data());\n    uint8_t *yHost = reinterpret_cast<uint8_t *>(y.data());\n    uint8_t *zHost = nullptr;\n    uint8_t *xDevice = nullptr;\n    uint8_t *yDevice = nullptr;\n    uint8_t *zDevice = nullptr;\n\n    aclInit(nullptr);\n    aclrtSetDevice(deviceId);\n    aclrtCreateStream(&stream);\n\n    aclrtMallocHost((void **)(&zHost), totalByteSize);\n    aclrtMalloc((void **)&xDevice, totalByteSize, ACL_MEM_MALLOC_HUGE_FIRST);\n    aclrtMalloc((void **)&yDevice, totalByteSize, ACL_MEM_MALLOC_HUGE_FIRST);\n    aclrtMalloc((void **)&zDevice, totalByteSize, ACL_MEM_MALLOC_HUGE_FIRST);\n\n    aclrtMemcpy(xDevice, totalByteSize, xHost, totalByteSize, ACL_MEMCPY_HOST_TO_DEVICE);\n    aclrtMemcpy(yDevice, totalByteSize, yHost, totalByteSize, ACL_MEMCPY_HOST_TO_DEVICE);\n\n    add_custom<<<numBlocks, nullptr, stream>>>(xDevice, yDevice, zDevice, tiling);\n    aclrtSynchronizeStream(stream);\n\n    aclrtMemcpy(zHost, totalByteSize, zDevice, totalByteSize, ACL_MEMCPY_DEVICE_TO_HOST);\n    std::vector<float> z((float *)zHost, (float *)(zHost + totalByteSize));\n\n    aclrtFree(xDevice);\n    aclrtFree(yDevice);\n    aclrtFree(zDevice);\n    aclrtFreeHost(zHost);\n\n    aclrtDestroyStream(stream);\n    aclrtResetDevice(deviceId);\n    aclFinalize();\n\n    return z;\n}\n\nuint32_t VerifyResult(std::vector<float> &output, std::vector<float> &golden)\n{\n    auto printTensor = [](std::vector<float> &tensor, const char *name) {\n        constexpr size_t maxPrintSize = 20;\n        std::cout << name << \": \";\n        std::copy(tensor.begin(), tensor.begin() + std::min(tensor.size(), maxPrintSize),\n            std::ostream_iterator<float>(std::cout, \" \"));\n        if (tensor.size() > maxPrintSize) {\n            std::cout << \"...\";\n        }\n        std::cout << std::endl;\n    };\n    printTensor(output, \"Output\");\n    printTensor(golden, \"Golden\");\n    if (std::equal(golden.begin(), golden.end(), output.begin())) {\n        std::cout << \"[Success] Case accuracy is verification passed.\" << std::endl;\n        return 0;\n    } else {\n        std::cout << \"[Failed] Case accuracy is verification failed!\" << std::endl;\n        return 1;\n    }\n    return 0;\n}\n\nint32_t main(int32_t argc, char *argv[])\n{\n    constexpr uint32_t totalLength = 8 * 2048;\n    constexpr float valueX = 1.2f;\n    constexpr float valueY = 2.3f;\n    std::vector<float> x(totalLength, valueX);\n    std::vector<float> y(totalLength, valueY);\n\n    std::vector<float> output = kernel_add(x, y);\n\n    std::vector<float> golden(totalLength, valueX + valueY);\n    return VerifyResult(output, golden);\n}",
    "LICENSE": "CANN Open Software License Agreement Version 2.0\n              \nThis CANN Open Software License Agreement Version 2.0 (hereinafter referred to as this \"Agreement\") is a legal agreement between you and Huawei, and it governs your use, modification, or distribution of CANN Open Software (hereinafter referred to as \"Software\"). Please read this Agreement carefully.\n\nIf you are entering into this Agreement on behalf of a company or other legal entity, you represent that you have the legal authority to bind that entity to this Agreement, in which case \"you\" will mean the entity you represent.\n\nBY DOWNLOADING, INSTALLING, OR USING THE SOFTWARE, YOU AGREE YOU HAVE FULLY UNDERSTOOD AND ACCEPTED THE TERMS CONTAINED HEREIN. IF YOU DO NOT AGREE TO ANY OF THE TERMS OF THIS AGREEMENT, OR IF YOU DO NOT QUALIFY FOR AGREEING TO THIS AGREEMENT, YOU ARE NOT AUTHORIZED TO AND SHALL NOT DOWNLOAD, INSTALL, OR MAKE ANY USE OF THE SOFTWARE.\n\n1. Definition\n\n1.1   Software means the APIs, source code files, binaries, and related documents of Compute Architecture for Neural Networks(\"CANN\") that are licensable by Huawei, and provided and licensed under this Agreement.\n\n1.2   Huawei AI Processors mean AI chipsets (i) branded with \"Ascend\", \"Kirin\",\" Yueying\" or other brands owned or controlled by Huawei; or (ii) manufactured (including have manufactured), supplied (including have supplied) or designed (including have designed) by Huawei.\n\n2.  Grant of Intellectual Property Rights\n2.1 Subject to the terms and conditions of this Agreement, including your full compliance thereof, Huawei hereby grants you a limited, worldwide, royalty-free, non-transferable, non-sublicensable, and revocable license for you to (i) download, use, modify, integrate, and distribute the Software or its derivative works for the purpose of developing software solely for use in systems with Huawei AI Processors and/or Software, and (ii) distribute any software developed based upon Software and/or its derivative works solely for use in systems with Huawei AI Processors and/or Software. \n\n3.  Restrictions\n3.1 You are not authorized to, and shall not use, modify, or distribute this Software or its derivative works for any other purposes than those expressly permitted by this Agreement. You shall not make any use of the Software or its derivative works to develop or distribute any software for use in systems with processors other than Huawei AI Processors. All rights not expressly granted herein are expressly reserved by Huawei.\n\n3.2 You are not authorized to, and shall not remove, obscure, or alter any copyright or other notices in this Software or any part of it.\n\n3.3 Distribution Restrictions \nYou may distribute the Software or its derivative works in any medium, whether in source or executable forms, for the purpose stipulated in Section 2; provided that you provide recipients with a copy of this Agreement, and retain all notices in the Software.\n\n4. Disclaimer of Warranty and Limitation of Liability\nTHE SOFTWARE IS PROVIDED WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. IN NO EVENT SHALL HUAWEI OR ANY OTHER COPYRIGHT HOLDER BE LIABLE TO YOU FOR ANY DAMAGES, INCLUDING, BUT NOT LIMITED TO ANY DIRECT, OR INDIRECT, SPECIAL OR CONSEQUENTIAL DAMAGES ARISING FROM YOUR USE OR INABILITY TO USE THE SOFTWARE, IN WHOLE OR IN PART, NO MATTER HOW IT IS CAUSED OR THE LEGAL THEORY IT IS BASED ON, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.\n\n5. Termination\n5.1 This Agreement will continue to apply until terminated by either you or Huawei as described below:\na．You may terminate this Agreement by ceasing your use of the Software;\nb.  Huawei may at any time, terminate this Agreement if: (i) you fail to comply with any term of this Agreement; or (ii) you directly or indirectly initiate any legal proceeding against any individual or entity by alleging that the Software or any part of it infringes your intellectual property rights.\n5.2 By termination, all the rights granted to you under this Agreement are terminated, and you shall cease to use and delete this Software or any derivative works immediately. All rights granted to you under this Agreement shall hereby be void ab initio in the event of termination in accordance with Section 5.1. b above. Huawei reserves the right to pursue any and all legal remedies available to enforce the terms and conditions of this Agreement or to protect Huawei’s intellectual property rights for such breach or violation. All provisions shall survive the termination of this Agreement except for Section 2 and Section 3.3.\n\n6. MISCELLANEOUS\nIf the application of any provision of this Agreement to any particular facts or circumstances is held to be invalid or unenforceable by a court of competent jurisdiction, then (a) the validity and enforceability of such provision as applied to any other particular facts or circumstances and the validity of other provisions of this Agreement shall not in any way be affected or impaired thereby and (b) such provision shall be enforced to the maximum extent possible so as to affect the intent of the you and Huawei and reformed without further action by you and Huawei to the extent necessary to make such provision valid and enforceable.\n\nEND OF THE TERMS AND CONDITIONS\n"
};
  const surface=document.querySelector('.ex-surface'),W=window.MindIEExperimentWorkspace,A=window.AscendCompanion;
  if(!surface||!W||!A)return;
  const welcome=surface.querySelector('.ex-start-page');
  surface.setAttribute('aria-label','HiDevLab 算子开发实验');
  surface.querySelector('[data-ex-directory]').innerHTML='Ascend C 算子开发 <span class="ex-icon ex-chevron" aria-hidden="true"></span>';
  surface.querySelector('[data-ex-directory]').setAttribute('aria-label','打开算子开发课程目录');
  surface.querySelector('[data-ex-mode="board"]').textContent='讲解白板';
  const materials = window.OperatorLabMaterials;
  const editor = surface.querySelector('.ex-code-input');
  surface.querySelector('.ex-console-content').style.whiteSpace = 'pre-wrap';
  const status = surface.querySelector('[data-ex-status]');
  const labs = [
    {
      key:'sub', title:'实现两个向量的逐元素减法', file:'sub_custom.asc', section:'02.03', load:'载入 Add 工程',
      task:'检查分块与队列', goal:'为每核 2,048 项数据启用双缓冲，搬入两个输入并逐元素相减。',
      input:'x = 1.2，y = 2.3（各 16,384 项）', output:'z ≈ -1.1',
      slots:[
        ['计算每次处理的元素数', 'this->tileLength = this->blockLength / tileNum / BUFFER_NUM;'],
        ['为 X 输入队列分配双缓冲', 'pipe.InitBuffer(inQueueX, BUFFER_NUM, this->tileLength * sizeof(float));'],
        ['计算当前分块的差', 'AscendC::Sub(zLocal, xLocal, yLocal, this->tileLength);']
      ]
    },
    {
      key:'sigmoid', title:'对向量逐元素计算 Sigmoid', file:'sigmoid_custom.asc', section:'02.07', load:'载入 Sigmoid 工程',
      task:'补全计算与入队', goal:'计算每个输入的 Sigmoid，将输出送入队列供 CopyOut 写回。',
      input:'x = [-2, -1, 0, 1, 2]', output:'中点为 0.5，输出随输入递增',
      slots:[
        ['执行向量激活运算','AscendC::Sigmoid(yLocal, xLocal, this->processDataNum);'],
        ['将结果送入输出队列','outQueueY.EnQue<T>(yLocal);']
      ]
    },
    {
      key:'matmul', title:'计算矩阵乘积并加上偏置', file:'matmul_custom.asc', section:'03.03', load:'载入 Matmul 工程',
      task:'绑定矩阵并执行', goal:'绑定输入矩阵与列偏置，将矩阵乘结果写回 C。使用 2 × 2 矩阵检查调用顺序。',
      input:'A = [[1,2],[3,4]]，B = [[2,0],[1,3]]，bias = [1,-1]', output:'C = [[5,5],[11,11]]',
      slots:[
        ['绑定第二个输入矩阵','mm.SetTensorB(bGlobal);'],
        ['绑定列偏置','mm.SetBias(biasGlobal);'],
        ['执行矩阵乘并写回','mm.IterateAll(cGlobal);']
      ]
    }
  ];
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const root = 'https://gitcode.com/cann/cann-learning-hub/tree/40ec5050ee8da1e77bc6e3a460abe57c3f382961/tutorials/ascendc_operator_development_light/';
  const sheet = document.createElement('link');
  sheet.rel='stylesheet'; sheet.href='assets/css/mindie-prompt-lab.css?v=check-icon1211'; document.head.append(sheet);
  const labCard = welcome.querySelector('.ex-recommended-lab');
  const switchLab = document.createElement('button');
  switchLab.type = 'button';
  switchLab.className = 'operator-lab-switch';
  switchLab.innerHTML = '<svg aria-hidden="true" viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h13l-3-3M17 14H4l3 3"/></svg>换一个实验';
  switchLab.onclick = ()=>{
    if(phase>=0) reset();
    configure((index+1)%labs.length);
  };
  const startButton = labCard.querySelector('[data-welcome-guide]');
  const preview = labCard.querySelector('.ex-inference-preview');
  const illustration = labCard.querySelector('.ex-lab-motion');
  welcome.classList.add('operator-lab-welcome');
  welcome.innerHTML = `
    <div class="operator-welcome-content">
      <header class="operator-welcome-heading"><h1>开始你的<span>实验</span>吧</h1></header>
      <div class="operator-welcome-sections">
        <section class="operator-welcome-section">
          <h2><span aria-hidden="true">1</span> 实验场景介绍</h2>
          <div class="operator-welcome-scenario"><strong aria-live="polite"></strong></div>
        </section>
        <section class="operator-welcome-section">
          <h2><span aria-hidden="true">2</span> 实验目的</h2>
          <p class="operator-welcome-goal"></p>
        </section>
        <section class="operator-welcome-section">
          <h2><span aria-hidden="true">3</span> 实验资源申请</h2>
          <p>选择算力卡，开始实验后将申请 100 卡时。</p>
          <div data-npu-quota></div>
        </section>
      </div>
      <div class="operator-welcome-actions"></div>
    </div>`;
  mountNpuQuota(welcome.querySelector('[data-npu-quota]'));
  welcome.querySelector('.operator-welcome-heading').append(switchLab);
  const scenario = welcome.querySelector('.operator-welcome-scenario');
  scenario.prepend(illustration);
  scenario.after(preview);
  welcome.querySelector('.operator-welcome-actions').append(startButton);
  preview.setAttribute('aria-label','算子结果预览');
  preview.querySelector('h3').innerHTML='<span class="operator-preview-eye" aria-hidden="true"></span>算子结果预览';
  const outputBlock = document.createElement('div');
  outputBlock.className = 'operator-doc-code';
  outputBlock.innerHTML = `<div class="operator-doc-code-head"><span class="operator-doc-code-left"><span aria-hidden="true">▾</span><span class="operator-doc-code-lang">preview ∨</span></span><button type="button" class="operator-doc-code-copy" aria-label="复制预览内容" title="复制"><svg width="13" height="13" viewBox="0 0 16 16" fill="none"><rect x="5" y="5" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.3"/><path d="M3 10.5V3.8C3 3.36 3.36 3 3.8 3H10.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg></button></div><div class="operator-doc-code-body"></div>`;
  const outputBody = outputBlock.querySelector('.operator-doc-code-body');
  outputBlock.querySelector('.operator-doc-code-copy').addEventListener('click', () => {
    const lab = labs[index];
    navigator.clipboard?.writeText(`Input   ${lab.input}\nOutput  ${lab.output}`).catch(()=>{});
    window.AscendLearning?.showToast?.('预览内容已复制');
  });
  preview.querySelector('dl').replaceWith(outputBlock);
  const projectToggle = surface.querySelector('[data-ex-rail="project"]');
  const projectPanel = surface.querySelector('.ex-explorer');
  projectPanel.id = 'operator-project-panel';
  projectToggle.setAttribute('aria-controls',projectPanel.id);
  function syncProjectEntry() {
    const expanded = welcome.hidden || surface.classList.contains('operator-project-expanded');
    projectToggle.setAttribute('aria-expanded',String(expanded));
    projectToggle.title = welcome.hidden ? '资源管理器' : expanded ? '收起 Project' : '展开 Project';
  }
  projectToggle.addEventListener('click',()=>{
    if(welcome.hidden)return;
    surface.classList.toggle('operator-project-expanded');
    syncProjectEntry();
  });
  new MutationObserver(()=>{
    if(!welcome.hidden)surface.classList.remove('operator-project-expanded');
    syncProjectEntry();
  }).observe(welcome,{attributes:true,attributeFilter:['hidden']});
  syncProjectEntry();
  const parameter = new URLSearchParams(location.search).get('lab');
  let index = Math.max(0,labs.findIndex(item=>item.key===parameter));
  let phase=-1, generation=0, message, session, feedback='';
  const drafts = new Map();
  function configure(i) {
    index=i;
    const lab=labs[i];
    scenario.querySelector('strong').textContent=lab.title;
    welcome.querySelector('.operator-welcome-goal').textContent=lab.goal;
    const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    outputBody.innerHTML =
      `<div class="operator-doc-code-row"><span class="operator-doc-ln">1</span><span class="operator-doc-text"><span class="operator-tok-kw">Input</span>   ${esc(lab.input)}</span></div>` +
      `<div class="operator-doc-code-row"><span class="operator-doc-ln">2</span><span class="operator-doc-text"><span class="operator-tok-kw">Output</span>  <span class="operator-tok-out">${esc(lab.output)}</span></span></div>`;
  }
  configure(index);
  // On compact screens the assistant is a full overlay. Leave the welcome page visible on entry.
  const entry = new URLSearchParams(location.search);
  if (entry.get('mode') === 'ide' && entry.get('companion') !== 'open' && matchMedia('(max-width: 800px)').matches) {
    document.addEventListener('DOMContentLoaded', () => A.close(), {once:true});
  }
  function marker(i) {return '/* TODO '+(i+1)+' */';}
  function skeleton(lab) {
    return lab.slots.reduce((code,[,line],i)=>code.replace(line,marker(i)),materials[lab.key]);
  }
  function card() {
    const lab=labs[index];
    const labels=['准备实验环境',lab.load,lab.task,'运行与验证'];
    const bodies=['初始化实验工作区，检查实验文件。','在 Project 中查看官方源码与练习文件。',lab.goal,'运行当前编辑内容，对照 Terminal 中的 Output 和 Golden。'];
    const rows=labels.map((label,i)=>{
      const done=i<phase;
      const state=done?'done':i===phase && i<2?'loading':'waiting';
      return '<li class="'+state+' lab-step-with-details"><details '+(i===phase?'open':'')+'><summary><span class="mindie-prompt-lab-status">'+(done?'✓':state==='loading'?'◌':i+1)+'</span><span class="mindie-prompt-lab-label">'+label+'</span><span class="mindie-prompt-lab-chevron">⌄</span></summary><div class="lab-step-body">'+bodies[i]+'</div></details></li>';
    }).join('');
    const active=phase>=2?'<div class="mindie-prompt-lab-detail"><p><b>实验目标</b><br>'+lab.goal+'</p>'+lab.slots.map(([hint,line],i)=>'<details><summary>'+esc(hint)+'</summary><div class="mindie-prompt-command-head"><b>参考代码</b><button data-op-insert="'+i+'">置入此处</button></div><pre>'+esc(line)+'</pre></details>').join('')+'<div class="mindie-prompt-acceptance"><div class="mindie-prompt-check-head"><b>达标结果</b><button data-op-run>▷ 运行检测</button></div><p>'+lab.output+'</p><p role="status">'+esc(feedback)+'</p></div>'+(phase===4 && index+1<labs.length?'<div class="mindie-prompt-command-head"><button data-op-next>下一个实验 · '+labs[index+1].title+'</button></div>':'')+'</div>':'';
    return '<section class="mindie-prompt-lab"><h3>'+lab.title+'</h3><div class="mindie-prompt-lab-card"><div class="mindie-prompt-lab-heading"><span>⌘</span><b>Ascend C · '+lab.section+'</b><span>⌃</span></div><ol>'+rows+'</ol>'+active+'</div></section>';
  }
  function refresh(){if(session===A.getSessionId()) A.updateToolMessage(message,card());}
  function focusCode() {
    const lab=labs[index];
    W.openFile(lab.file);
    const pos=editor.value.indexOf('/* TODO');
    if(pos<0)return;
    editor.focus();
    editor.setSelectionRange(pos,editor.value.indexOf('*/',pos)+2);
    editor.scrollTop=Math.max(0,(editor.value.slice(0,pos).split('\n').length-5)*parseFloat(getComputedStyle(editor).lineHeight));
    editor.dispatchEvent(new Event('scroll'));
  }
  async function start() {
    if(phase>=0){if(phase>=2)focusCode();return;}
    const lab=labs[index], ticket=++generation;
    phase=0;feedback='';
    message=A.beginIsolatedTool('开始实验：'+lab.title,card()); session=A.getSessionId();
    const pause=()=>new Promise(resolve=>setTimeout(resolve,350));
    W.resetFiles();
    W.loadFiles({'环境说明.md':'# 实验环境\n运行检测会检查练习代码并核对 Output 与 Golden。\n完整 Ascend C 工程需在 CANN/NPU 上编译执行。\n官方教程：'+root});
    W.openFile('环境说明.md');
    await pause(); if(ticket!==generation)return;
    phase=1;refresh();
    const project={LICENSE:files.LICENSE};
    if(index===0){
      project['add_custom.asc']=files['add_custom.asc'];
      project['CMakeLists.txt']=files['CMakeLists.txt']+'\nadd_executable(sub_test sub_custom.asc)\ntarget_compile_options(sub_test PRIVATE $<$<COMPILE_LANGUAGE:ASC>:--npu-arch=dav-2201>)\n';
    }
    if(index===2)project['matmul_custom_tiling.h']=materials.tiling;
    project[lab.file]=drafts.get(lab.key)??skeleton(lab);
    W.loadFiles(project);
    W.openFile(index===0?'add_custom.asc':lab.file);
    await pause(); if(ticket!==generation)return;
    phase=2;focusCode();refresh();
    W.writeOutput('工程已载入。请在 '+lab.file+' 中补全标记的代码，再运行检测。');
  }
  // Interpret only the teaching subset. Reject other edits instead of reporting a stale result.
  function instructions(lab,source) {
    function lines(text) {
      return text.split('\n').map((s,i)=>({text:s.split('//')[0].replace(/\s/g,''),line:i+1})).filter(row=>row.text);
    }
    const model=lines(materials[lab.key]), learner=lines(source), choices=[];
    const compact=s=>s.replace(/\s/g,'');
    for(let i=0;i<Math.max(model.length,learner.length);i++){
      const expected=model[i]?.text, actual=learner[i]?.text;
      const slot=lab.slots.findIndex(([,code])=>compact(code)===expected);
      if(slot>=0){
        const variants=[expected];
        if(lab.key==='sub' && slot===2) variants.push(expected.replace('::Sub','::Add'),expected.replace('::Sub','::Mul'));
        if(lab.key==='sigmoid' && slot===0) variants.push(expected.replace('::Sigmoid','::Exp'));
        if(lab.key==='matmul' && slot===0) variants.push(expected.replace('bGlobal','aGlobal'));
        if(!variants.includes(actual))throw Error('第 '+(learner[i]?.line??i+1)+' 行：'+lab.slots[slot][0]+'。检查参数、语句末尾及参考代码。');
        choices[slot]=variants.indexOf(actual);
      }else if(actual!==expected)throw Error('第 '+(learner[i]?.line??i+1)+' 行超出本节可验证的代码范围。请保留工程骨架，在标记位置编写代码。');
    }
    return choices;
  }
  function evaluateLab(lab,choices) {
    const output=[], golden=[];
    if(lab.key==='sub') {
      const x=Math.fround(1.2),y=Math.fround(2.3);
      for(let core=0;core<8;core++)for(let tile=0;tile<16;tile++){
        for(let j=0;j<128;j++){
          output.push(Math.fround([x-y,x+y,x*y][choices[2]]));
          golden.push(Math.fround(x-y));
        }
      }
    }else if(lab.key==='sigmoid'){
      for(const x of [-2,-1,0,1,2]){
        output.push(choices[0]===0?1/(1+Math.exp(-x)):Math.exp(x));
      }
      golden.push(0.11920292,0.26894142,0.5,0.73105858,0.88079708);
    }else{
      const a=[[1,2],[3,4]], b=choices[0]===0?[[2,0],[1,3]]:a, bias=[1,-1];
      for(let row=0;row<2;row++)for(let col=0;col<2;col++){
        output.push(a[row][0]*b[0][col]+a[row][1]*b[1][col]+bias[col]);
      }
      golden.push(5,5,11,11);
    }
    return {output,golden,passed:output.every((v,i)=>Math.abs(v-golden[i])<1e-6)};
  }
  function run(){
    if(phase<0)return start();
    if(phase<2)return;
    const lab=labs[index], current=W.snapshot()[lab.file];
    phase=3;
    try{
      const {output,golden,passed}=evaluateLab(lab,instructions(lab,current));
      const format=list=>list.slice(0,20).map(n=>Number(n.toPrecision(6))).join(' ')+(list.length>20?' ...':'');
      feedback=passed?'验证通过。':'结果不一致，请核对运算和输入，再次运行。';
      W.writeOutput(lab.file+'\nOutput: '+format(output)+'\nGolden: '+format(golden)+'\n'+(passed?'[Success] Case accuracy is verification passed.':'[Failed] Case accuracy is verification failed!'));
      if(passed)phase=4;
    }catch(error){
      feedback='代码检查失败，请按 Terminal 提示修改。';
      W.writeOutput(lab.file+' · '+error.message);
    }
    if(status)status.textContent=feedback;
    refresh();
  }
  function reset(){
    ++generation;
    const lab=labs[index],saved=W.snapshot()[lab.file];
    if(saved!=null)drafts.set(lab.key,saved);
    phase=-1;feedback='';W.progress(-1);A.showHome();
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-op-insert],[data-op-run],[data-op-next]');
    if(!button || phase<2 || session!==A.getSessionId())return;
    if(button.hasAttribute('data-op-run'))return run();
    if(button.hasAttribute('data-op-next')){
      if(phase!==4 || index+1>=labs.length)return;
      reset();configure(index+1);start();return;
    }
    const lab=labs[index],slot=Number(button.dataset.opInsert);
    W.openFile(lab.file);
    const pos=editor.value.indexOf(marker(slot));
    if(pos<0){feedback='该位置已有代码，可在编辑器中直接修改。';refresh();return;}
    editor.setRangeText(lab.slots[slot][1],pos,pos+marker(slot).length,'end');
    editor.dispatchEvent(new Event('input',{bubbles:true}));focusCode();
  });
  editor.addEventListener('input',()=>{
    if(phase>=3 && W.selected()===labs[index].file){phase=2;feedback='代码已修改，请重新运行。';W.writeOutput(feedback);refresh();}
  });
  window.OperatorExperiment={start,run,reset};
  window.MindIEPromptLab={start,preview:reset};
  surface.addEventListener('click',event=>{if(event.target.closest('[data-ex-reset]')){event.preventDefault();event.stopImmediatePropagation();reset();}},true);
  document.addEventListener('submit',event=>{if(event.target.id!=='uacForm')return;const input=event.target.querySelector('#uacQuestion');if(/开始实验|自动.*(准备|环境)|准备.*算子.*实验/.test(input?.value||'')){event.preventDefault();event.stopImmediatePropagation();input.value='';start();}},true);
  window.AscendStudyData={course:'Ascend C 算子开发',chapter:'算子任务与编程基础',outline:window.AscendCourseCatalog.operator.stages.map(s=>[s.title,s.reason]),points:[['规格定义','明确输入输出、形状与数据类型。'],['Kernel 流水','CopyIn、Compute、CopyOut 与队列依赖。'],['Tiling 与验证','分核分块、尾块处理、正确性与 Profiling。']],cards:[['Host 和 Device 各负责什么？','Host 准备调度和 Tiling 参数；Device Kernel 负责 AI Core 上的数据处理。'],['Add 算子的验证顺序是什么？','先对照参考值检查正确性，再在目标设备上分析性能。']]};
  document.documentElement.classList.remove('immersive-booting');
})();

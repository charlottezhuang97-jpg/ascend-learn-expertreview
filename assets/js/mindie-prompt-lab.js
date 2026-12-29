/* Prompt-driven MindIE lab card. The progress is a visual demo, not a host operation. */
(() => {
  if (!location.pathname.endsWith('/learn.html') || new URLSearchParams(location.search).get('course') !== 'mindie') return;
  const assistant = window.AscendCompanion;
  const panel = document.getElementById('unifiedCompanion');
  if (!assistant || !panel) return;

  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('../css/mindie-prompt-lab.css?v=beam-default1229', document.currentScript.src).href;
  document.head.append(stylesheet);
  const clapHandsSrc = new URL('../images/pass-clap-hands.png?v=pass-clap1229', document.currentScript.src).href;
  const isBeamVariant = new URLSearchParams(location.search).get('celebrate') !== 'confetti';

  const chevronSvg = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M4.2 6.2 8 10l3.8-3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const goalIcon = '<svg class="mindie-detail-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.8" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>';
  const pointsIcon = '<svg class="mindie-detail-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="m4 6.5 1.2 1.2 2.2-2.2M4 12l1.2 1.2 2.2-2.2M4 17.5l1.2 1.2 2.2-2.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const check = '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="m6 16 7 7L27 8" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const acceptanceIcon = '<svg class="mindie-acceptance-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="currentColor" opacity=".14"/><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="m8.2 12.2 2.6 2.6 5-5.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const congratsIcon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.5 14.3 7.8l5.7.5-4.3 3.7 1.3 5.5L12 14.6l-5 2.9 1.3-5.5-4.3-3.7 5.7-.5L12 2.5Z" fill="#10B981"/><path d="m9.5 11.8 1.8 1.8 3.6-3.7" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const loading = '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M26 12a11 11 0 0 0-18-5M6 12a11 11 0 0 0 18 13M26 20a11 11 0 0 0 1-8M6 20a11 11 0 0 0 0-8" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>';
  const waiting = '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="10" y="10" width="12" height="12" rx="3" stroke="currentColor" stroke-width="2.5"/></svg>';
  const copyIcon = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="5" y="5" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.3"/><path d="M3 10.5V3.8C3 3.36 3.36 3 3.8 3H10.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
  const copiedIcon = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.2 8.4 6.5 11.7 12.8 4.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const steps = ['环境准备', '模型权重与镜像一键获取', '模型推理配置', '实验执行'];
  let activeRun = 0;
  const esc=value=>String(value??'').replace(/[&<>\"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[char]));
  const bashTokenRe=/("(?:\\.|[^"\\])*"(?=\s*:))|("(?:\\.|[^"\\])*")|(https?:\/\/[^\s'"]+)|(#.*$)|\b(curl|POST|GET|PUT|DELETE|PATCH)\b|(^|\s)(-[A-Za-z]+)(?=\s|$)|\b(\d+)\b|(\\$)/g;
  function highlightBashLine(line){
    let out='',last=0;
    bashTokenRe.lastIndex=0;
    let m;
    while((m=bashTokenRe.exec(line))!==null){
      if(m.index>last)out+=esc(line.slice(last,m.index));
      if(m[1])out+=`<span class="tok-key">${esc(m[1])}</span>`;
      else if(m[2])out+=`<span class="tok-str">${esc(m[2])}</span>`;
      else if(m[3])out+=`<span class="tok-url">${esc(m[3])}</span>`;
      else if(m[4])out+=`<span class="tok-cm">${esc(m[4])}</span>`;
      else if(m[5])out+=`<span class="tok-kw">${esc(m[5])}</span>`;
      else if(m[7])out+=`${esc(m[6])}<span class="tok-flag">${esc(m[7])}</span>`;
      else if(m[8])out+=`<span class="tok-num">${esc(m[8])}</span>`;
      else if(m[9])out+=`<span class="tok-punct">${esc(m[9])}</span>`;
      last=m.index+m[0].length;
    }
    if(last<line.length)out+=esc(line.slice(last));
    return out||' ';
  }
  function renderCommandCodeBlock(code,lang='bash'){
    const rows=String(code||'').split('\n').map((line,idx)=>`<div class="mindie-doc-code-row"><span class="mindie-doc-ln">${idx+1}</span><span class="mindie-doc-code-text">${highlightBashLine(line)}</span></div>`).join('');
    return `<div class="mindie-doc-code"><div class="mindie-doc-code-head"><button type="button" class="mindie-doc-code-toggle" data-mindie-toggle-code aria-expanded="true" aria-label="折叠或展开代码"><span class="mindie-doc-code-caret" aria-hidden="true">▾</span><span class="mindie-doc-code-lang">${esc(lang)} <span class="mindie-doc-code-lang-v">∨</span></span></button><span class="mindie-doc-code-right"><button type="button" class="mindie-doc-code-btn" data-mindie-copy-command aria-label="复制命令" title="复制命令">${copyIcon}</button></span></div><div class="mindie-doc-code-body">${rows}</div></div>`;
  }

  function matchesPrompt(value) {
    const prompt = value.replace(/[\s，。、“”‘’!！?？]/g, '').toLowerCase();
    return prompt.includes('实验手册') && prompt.includes('逐步引导') && prompt.includes('mindie') && prompt.includes('文本生成实验');
  }

  const stepBodies=[
    `<section><h4>获取并检查实验环境</h4><p>申请 HiDevLab 算力 → 创建 CANN 环境 → 开机 → 检查主机。</p><ul><li>申请 HiDevLab 100 卡时 A3 算力</li><li>创建 CANN 环境</li><li>启动 CANN 实验环境</li><li>检查 NPU 与 Docker</li></ul><p class="lab-detail-result">环境获取与主机检查的演示完成后，可在左侧查看环境脚本。</p></section>`,
    `<section><h4>下载并上传模型权重</h4><p>下载 Qwen2-7B → 上传到 /home/lgy/Qwen2-7B/ → 查看文件清单。</p><ul><li>下载 Qwen2-7B 模型权重</li><li>上传权重到 /home/lgy/Qwen2-7B/</li><li>检查模型配置与权重文件清单</li></ul></section><section><h4>获取 MindIE 镜像</h4><p>核对历史实验镜像与设备架构；已有本地镜像可直接复用。</p><dl><dt>模型</dt><dd>Qwen2-7B</dd><dt>权重目录</dt><dd>/home/lgy/Qwen2-7B/</dd><dt>镜像处理</dt><dd>优先复用与当前设备、架构匹配的 MindIE 镜像</dd><dt>预览场景</dt><dd>正常回显</dd></dl></section>`,
    `<section><h4>启动容器</h4><p>把设备、驱动与只读权重挂载到指定容器。</p><dl><dt>容器处理方式</dt><dd>创建新容器</dd><dt>容器名</dt><dd>qwen</dd><dt>主机 NPU 编号</dt><dd>4</dd><dt>只读挂载</dt><dd>/home/lgy/Qwen2-7B/ → /home/weights/</dd><dt>实验配置说明</dt><dd>privileged 高权限与主机网络仅用于手册中的隔离实验场景。</dd><dt>预览场景</dt><dd>正常回显</dd></dl></section><section><h4>模型推理配置</h4><p>初始化当前容器会话，合并模型配置片段，保留原文件其他字段。</p><dl><dt>模型名称</dt><dd>qwen2-7b</dd><dt>模型权重路径</dt><dd>/home/weights/</dd><dt>单卡配置</dt><dd>worldSize=1</dd><dt>配置字段</dt><dd>httpsEnabled=false · trustRemoteCode=false</dd></dl></section><section><h4>启动 MindIE 服务</h4><p>沿用当前容器会话启动服务，检查服务日志与 1025 端口，随后进入实验执行。</p></section>`
  ];
  function card(id, phase) {
    return `<section class="mindie-prompt-lab" data-mindie-prompt-lab="${id}" aria-label="MindIE 文本生成实验进度">
      <h3>MindIE 文本生成实验</h3>
      <div class="mindie-prompt-lab-card"><div class="mindie-prompt-lab-heading"><span aria-hidden="true">⌘</span><b>实验 1 - 基于 MindIE 文本生成实验</b><span class="mindie-prompt-lab-chevron mindie-prompt-lab-chevron--up" aria-hidden="true">${chevronSvg}</span></div>
      <ol>${steps.map((label, index) => {
        const state = index < phase ? 'done' : index === phase && phase < 3 ? 'loading' : 'waiting';
        const icon = state === 'done' ? check : state === 'loading' ? loading : waiting;
        return `<li class="${state} lab-step-with-details"><details ${index===phase?'open':''}><summary aria-label="${label}：${state==='done'?'已完成':state==='loading'?'正在准备':'待开始'}"><span class="mindie-prompt-lab-status">${icon}</span><span class="mindie-prompt-lab-label">${label}</span><span class="mindie-prompt-lab-chevron" aria-hidden="true">${chevronSvg}</span></summary>${index<3?`<div class="lab-step-body">${stepBodies[index]}</div>`:'<p class="lab-step-body">按下方命令示例发送文本生成请求，并核验返回结果。</p>'}</details></li>`;
      }).join('')}</ol>
      ${phase >= 2 ? `<div class="mindie-prompt-lab-detail"><div class="mindie-detail-heading">${goalIcon}<b>实验目标</b></div><p>向执行请求所在实验环境的 127.0.0.1:1025/generate 发一次请求。</p><div class="mindie-detail-heading">${pointsIcon}<b>执行要点</b></div><p>1、确认提示词与生成参数<br>2、发送一次请求<br>3、展示文本与检查响应</p><div class="mindie-prompt-command-head"><b>命令示例：</b><button type="button" data-mindie-insert-command>一键置入</button></div>${renderCommandCodeBlock(window.MindIELab?.steps?.[7]?.code||'','bash')}</div><div class="mindie-prompt-acceptance"><div class="mindie-prompt-check-head"><span class="mindie-acceptance-title">${acceptanceIcon}<b>达标结果</b></span><button type="button" data-mindie-check-result><svg class="mindie-check-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M7.5 12l3 3 6-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>一键检测</span></button></div><p>您能看到一段介绍Qwen2-7B功能的文字，它常以“介绍下Qwen2-7B 的参数和功能特点。Qwen2-7B是一款基于GPT-2模型的大型语言模型，具有以下参数和功能特点”开头。即为实验<strong class="mindie-success-word">成功</strong>。</p><p class="mindie-result-feedback" role="status" aria-live="polite" hidden></p></div>` : ''}
      </div>
    </section>`;
  }

  function submit(event) {
    if (event.target.id !== 'uacForm') return;
    const input = event.target.querySelector('#uacQuestion');
    const prompt = input?.value.trim() || '';
    if (!matchesPrompt(prompt)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    start(prompt);
  }

  function start(prompt='请按照实验手册逐步引导我完成 MindIE 文本生成实验') {
    window.MindIEExperimentWorkspace?.progress(-1);
    document.querySelector('.fixed1030-footer [data-fixed-view="ide"]')?.click();
    const id = String(++activeRun);
    const messageId = assistant.beginIsolatedTool(prompt, card(id, 0));
    window.MindIEExperimentWorkspace?.progress(0);
    const session = assistant.getSessionId();
    const advance = (phase, delay) => setTimeout(() => {
      if (id !== String(activeRun) || assistant.getSessionId() !== session || !panel.querySelector(`[data-mindie-prompt-lab="${id}"]`)) return;
      assistant.updateToolMessage(messageId, card(id, phase));
      window.MindIEExperimentWorkspace?.progress(phase);
    }, delay);
    advance(1, 1200);
    advance(2, 2800);
    advance(3, 4600);
  }

  window.MindIEPromptLab={start,preview:()=>{activeRun++;assistant.showHome();window.MindIEExperimentWorkspace?.progress(-1);}};

  let stopCelebration=null;
  function openStudyReport(){
    if(window.AscendStudyReport?.open){window.AscendStudyReport.open();return;}
    document.querySelector('.report-entry')?.click();
  }
  function celebrate(){
    stopCelebration?.();
    const backdrop=document.createElement('div');
    backdrop.className='mindie-pass-modal-backdrop'+(isBeamVariant?' is-beam-variant':'');
    backdrop.innerHTML=`${isBeamVariant?'<div class="mindie-beam-column" aria-hidden="true"></div><div class="mindie-beam-ring" aria-hidden="true"></div>':''}<div class="mindie-pass-modal${isBeamVariant?' is-beam-variant':''}" role="dialog" aria-modal="true" aria-labelledby="mindiePassTitle">
      <img class="mindie-pass-clap" src="${clapHandsSrc}" alt="" aria-hidden="true">
      <div class="mindie-pass-head">
        <h4 id="mindiePassTitle">恭喜通过实验</h4>
      </div>
      <p class="mindie-pass-copy">您已通过文本推理实验，完成了这门课程的学习，是否需要自动将学习经验生成心得？</p>
      <div class="mindie-pass-actions">
        <button type="button" class="mindie-pass-dismiss" data-pass-dismiss>不用了，谢谢</button>
        <button type="button" class="mindie-pass-go" data-pass-go>生成学习心得</button>
        <span class="mindie-pass-countdown" aria-live="polite"><span class="mindie-pass-spinner" aria-hidden="true"></span><span><em data-pass-seconds>15</em>秒后为您自动跳转到生成学习心得界面</span></span>
      </div>
    </div>`;
    document.body.append(backdrop);
    const secEl=backdrop.querySelector('[data-pass-seconds]');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let remaining=15,frame=0,countdownTimer=0,canvas=null;
    const onKey=e=>{if(e.key==='Escape')cleanup();};
    const cleanup=()=>{
      cancelAnimationFrame(frame);
      clearInterval(countdownTimer);
      document.removeEventListener('keydown',onKey);
      canvas?.remove();
      backdrop.remove();
      stopCelebration=null;
    };
    stopCelebration=cleanup;
    document.addEventListener('keydown',onKey);
    backdrop.querySelector('[data-pass-dismiss]').onclick=cleanup;
    backdrop.querySelector('[data-pass-go]').onclick=()=>{cleanup();openStudyReport();};
    countdownTimer=setInterval(()=>{
      remaining-=1;
      if(remaining<=0){cleanup();openStudyReport();return;}
      if(secEl)secEl.textContent=String(remaining);
    },1000);
    if(reduced)return;
    canvas=document.createElement('canvas');
    canvas.className='mindie-celebration';
    canvas.setAttribute('aria-hidden','true');
    document.body.append(canvas);
    const context=canvas.getContext('2d');
    if(!context){canvas.remove();canvas=null;return;}
    const width=innerWidth,height=innerHeight,dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=width*dpr;canvas.height=height*dpr;context.scale(dpr,dpr);
    if(isBeamVariant){
      const streaks=Array.from({length:52},()=>({
        x:width*0.5+(Math.random()-.5)*width*0.52,
        y:height+Math.random()*height*0.45,
        len:45+Math.random()*115,
        w:1.5+Math.random()*3,
        vy:-(680+Math.random()*820),
        color:Math.random()<0.65?'#FFE135':Math.random()<0.8?'#FFFFFF':'#38BDF8',
        alpha:0.45+Math.random()*0.5
      }));
      const embers=Array.from({length:48},()=>({
        x:width*0.5+(Math.random()-.5)*width*0.72,
        y:height*0.65+Math.random()*height*0.45,
        vx:(Math.random()-.5)*110,
        vy:-(180+Math.random()*340),
        size:2.5+Math.random()*5,
        star:Math.random()<0.42,
        phase:Math.random()*Math.PI*2,
        color:['#FFE135','#FFAD00','#FFFFFF','#38BDF8','#FDE047'][Math.floor(Math.random()*5)]
      }));
      const makeBolt=(sx,sy,ex,ey,segs,jitter,color,w,delay,life)=>{
        const pts=[{x:sx,y:sy}];
        for(let i=1;i<segs;i++){
          const t=i/segs;
          pts.push({
            x:sx+(ex-sx)*t+(Math.random()-.5)*jitter,
            y:sy+(ey-sy)*t+(Math.random()-.5)*jitter*0.4
          });
        }
        pts.push({x:ex,y:ey});
        return {pts,color,w,delay,life};
      };
      const cx=width*0.5,cy=height*0.5;
      const bolts=[
        makeBolt(cx-24,height+10,cx-8,cy+60,7,44,'#FFE135',6.5,0.06,0.58),
        makeBolt(cx+20,height+10,cx+6,cy+40,7,48,'#38BDF8',4.5,0.12,0.52),
        makeBolt(cx-10,cy-40,cx-22,-10,6,46,'#FFE135',5.5,0.18,0.6),
        makeBolt(cx+18,cy-30,cx+36,-10,6,50,'#FFAD00',4.5,0.22,0.56),
        makeBolt(cx-260,cy+90,cx-350,cy-120,6,42,'#FFE135',4.5,0.26,0.65),
        makeBolt(cx+260,cy+90,cx+350,cy-120,6,42,'#FFE135',4.5,0.30,0.65),
        makeBolt(cx-180,cy-135,cx-250,cy-250,5,32,'#38BDF8',3.8,0.36,0.58),
        makeBolt(cx+190,cy-135,cx+260,cy-240,5,32,'#FFE135',3.8,0.40,0.58),
        makeBolt(cx-14,height+10,cx-28,0,10,58,'#FFE135',5,0.52,0.52),
        makeBolt(cx+28,height+10,cx+14,0,10,54,'#FFFFFF',3.2,0.58,0.46)
      ];
      function drawStar(x,y,r,color,alpha){
        context.save();
        context.globalAlpha=alpha;
        context.fillStyle=color;
        context.beginPath();
        for(let i=0;i<8;i++){
          const ang=i*Math.PI/4;
          const rad=i%2===0?r:r*0.32;
          const px=x+Math.cos(ang)*rad,py=y+Math.sin(ang)*rad;
          if(i===0)context.moveTo(px,py);else context.lineTo(px,py);
        }
        context.closePath();
        context.fill();
        context.restore();
      }
      let last=performance.now();
      const started=last;
      function drawBeam(now){
        const delta=Math.min((now-last)/1000,.05);
        last=now;
        const elapsed=(now-started)/1000;
        context.clearRect(0,0,width,height);
        const fade=Math.min(1,(4.4-elapsed)/0.95);
        // Upward speed lines
        streaks.forEach(s=>{
          s.y+=s.vy*delta;
          if(s.y+s.len<-20&&elapsed<1.6){s.y=height+Math.random()*120;s.x=cx+(Math.random()-.5)*width*0.5;}
          const a=s.alpha*fade*(elapsed<1.4?1:Math.max(0,(2.4-elapsed)));
          if(a<=0.01)return;
          const grad=context.createLinearGradient(s.x,s.y,s.x,s.y+s.len);
          grad.addColorStop(0,'rgba(255,255,255,0)');
          grad.addColorStop(0.28,s.color);
          grad.addColorStop(1,'rgba(255,225,53,0)');
          context.save();
          context.globalAlpha=a;
          context.strokeStyle=grad;
          context.lineWidth=s.w;
          context.lineCap='round';
          context.beginPath();
          context.moveTo(s.x,s.y);
          context.lineTo(s.x,s.y+s.len);
          context.stroke();
          context.restore();
        });
        // Stylized lightning bolts
        bolts.forEach(b=>{
          const local=elapsed-b.delay;
          if(local<0||local>b.life)return;
          const progress=local/b.life;
          const flicker=progress<0.35?1:(Math.sin(local*55)>0?0.9:0.35);
          const a=(1-progress)*flicker;
          const drawCount=Math.max(2,Math.ceil(b.pts.length*Math.min(1,progress/0.22)));
          context.save();
          context.globalAlpha=a;
          context.lineJoin='round';
          context.lineCap='round';
          context.shadowColor=b.color;
          context.shadowBlur=18;
          context.strokeStyle=b.color;
          context.lineWidth=b.w;
          context.beginPath();
          context.moveTo(b.pts[0].x,b.pts[0].y);
          for(let i=1;i<drawCount;i++)context.lineTo(b.pts[i].x,b.pts[i].y);
          context.stroke();
          context.shadowBlur=0;
          context.strokeStyle='#FFFFFF';
          context.lineWidth=Math.max(1.2,b.w*0.36);
          context.stroke();
          context.restore();
        });
        // Rising embers & twinkling stars
        embers.forEach(p=>{
          p.x+=p.vx*delta;
          p.y+=p.vy*delta;
          p.vy*=Math.pow(0.985,delta*60);
          const twinkle=0.55+0.45*Math.sin(elapsed*6+p.phase);
          const a=Math.max(0,fade*twinkle);
          if(a<=0.02)return;
          if(p.star)drawStar(p.x,p.y,p.size*1.4,p.color,a);
          else{
            context.save();
            context.globalAlpha=a;
            context.fillStyle=p.color;
            context.shadowColor=p.color;
            context.shadowBlur=8;
            context.beginPath();
            context.arc(p.x,p.y,p.size*0.55,0,Math.PI*2);
            context.fill();
            context.restore();
          }
        });
        if(elapsed<4.4)frame=requestAnimationFrame(drawBeam);
        else{canvas?.remove();canvas=null;}
      }
      frame=requestAnimationFrame(drawBeam);
      return;
    }
    const colors=['#4F46E5','#7C3AED','#10B981','#06B6D4','#F59E0B','#F43F5E','#EC4899'];
    const origins=[width*0.18,width*0.5,width*0.82];
    const particles=Array.from({length:140},(_,i)=>{
      const isRibbon=i%3===0;
      const originX=origins[i%origins.length]+(Math.random()-.5)*width*0.16;
      const spread=(Math.random()-.5)*(i%origins.length===0?420:i%origins.length===2?420:520);
      return {
        isRibbon,
        x:originX,
        y:-20-Math.random()*height*0.12,
        vx:spread,
        vy:120+Math.random()*260,
        gravity:isRibbon?160+Math.random()*90:240+Math.random()*110,
        drag:isRibbon?0.985:0.99,
        w:isRibbon?6+Math.random()*3.5:7+Math.random()*5,
        h:isRibbon?20+Math.random()*14:5+Math.random()*5,
        angle:Math.random()*Math.PI*2,
        spin:(Math.random()-.5)*(isRibbon?6:9),
        tilt:Math.random()*Math.PI*2,
        tiltSpeed:3+Math.random()*4,
        swayAmp:isRibbon?45+Math.random()*35:18+Math.random()*18,
        swayPhase:Math.random()*Math.PI*2,
        color:colors[Math.floor(Math.random()*colors.length)]
      };
    });
    let last=performance.now();
    const started=last;
    function draw(now){
      const delta=Math.min((now-last)/1000,.05);
      last=now;
      const elapsed=(now-started)/1000;
      context.clearRect(0,0,width,height);
      const opacity=Math.min(1,(4.5-elapsed)/0.95);
      particles.forEach(p=>{
        p.vy+=p.gravity*delta;
        p.vx*=Math.pow(p.drag,delta*60);
        p.x+=(p.vx+Math.sin(elapsed*3.2+p.swayPhase)*p.swayAmp)*delta;
        p.y+=p.vy*delta;
        p.angle+=p.spin*delta;
        p.tilt+=p.tiltSpeed*delta;
        context.save();
        context.globalAlpha=Math.max(0,opacity);
        context.translate(p.x,p.y);
        context.rotate(p.angle);
        context.scale(1,Math.max(0.25,Math.abs(Math.cos(p.tilt))));
        context.fillStyle=p.color;
        if(p.isRibbon){
          context.beginPath();
          context.moveTo(-p.w/2,-p.h/2);
          context.quadraticCurveTo(p.w*0.45,0,-p.w/2,p.h/2);
          context.lineTo(p.w/2,p.h/2);
          context.quadraticCurveTo(p.w*1.1,0,p.w/2,-p.h/2);
          context.closePath();
          context.fill();
        }else{
          context.fillRect(-p.w/2,-p.h/2,p.w,p.h);
        }
        context.restore();
      });
      if(elapsed<4.5)frame=requestAnimationFrame(draw);
      else{canvas?.remove();canvas=null;}
    }
    frame=requestAnimationFrame(draw);
  }
  function resetExecution(root){
    stopCelebration?.();
    const step=root.closest('.mindie-prompt-lab-card')?.querySelector('ol>li:last-child');if(!step)return;
    step.classList.remove('done','loading');step.classList.add('waiting');step.querySelector('.mindie-prompt-lab-status').innerHTML=waiting;step.querySelector('summary').setAttribute('aria-label','实验执行：待核验');
  }
  function checkResult(button){
    resetExecution(button);
    const card=button.closest('.mindie-prompt-acceptance'),feedback=card.querySelector('.mindie-result-feedback');
    const output=document.querySelector('.ex-console-content .expert-terminal-response');
    feedback.hidden=false;card.removeAttribute('data-result');
    if(!output){feedback.textContent='尚未输出结果，请先一键置入命令，并在终端敲击回车。';return;}
    let text='';
    try{const copy=output.cloneNode(true);copy.querySelector('.expert-terminal-output-label')?.remove();const response=JSON.parse(copy.textContent.trim());if(Array.isArray(response))text=response.map(item=>typeof item.text==='string'?item.text:'').join('\n');}catch{}
    const passed=text.startsWith('介绍下Qwen2-7B 的参数和功能特点。')&&text.includes('Qwen2-7B')&&text.includes('参数：')&&text.includes('功能特点：');
    card.dataset.result=passed?'pass':'fail';
    feedback.textContent=passed?'检测通过，文本生成结果符合本次实验的达标要求！':'检测未通过，请检查终端是否返回完整的 Qwen2-7B 参数与功能介绍。';
    if(passed){const step=button.closest('.mindie-prompt-lab-card').querySelector('ol>li:last-child');step.classList.remove('waiting','loading');step.classList.add('done');step.querySelector('.mindie-prompt-lab-status').innerHTML=check;step.querySelector('summary').setAttribute('aria-label','实验执行：已完成');celebrate();}
  }

  panel.addEventListener('click',event=>{
    const toggleBtn=event.target.closest('[data-mindie-toggle-code]');
    if(toggleBtn){
      const box=toggleBtn.closest('.mindie-doc-code');
      const body=box?.querySelector('.mindie-doc-code-body');
      const collapsed=box?.classList.toggle('is-collapsed');
      toggleBtn.setAttribute('aria-expanded',String(!collapsed));
      if(body)body.hidden=Boolean(collapsed);
      return;
    }
    const copyBtn=event.target.closest('[data-mindie-copy-command]');
    if(copyBtn){
      const raw=window.MindIELab?.steps?.[7]?.code||'';
      navigator.clipboard?.writeText(raw).catch(()=>{});
      copyBtn.classList.add('is-copied');
      copyBtn.innerHTML=copiedIcon;
      clearTimeout(copyBtn._copyTimer);
      copyBtn._copyTimer=setTimeout(()=>{
        copyBtn.classList.remove('is-copied');
        copyBtn.innerHTML=copyIcon;
      },1500);
      window.AscendLearning?.showToast?.('命令已复制');
      return;
    }
    const checkButton=event.target.closest('[data-mindie-check-result]');if(checkButton){checkResult(checkButton);return;}
    const button=event.target.closest('[data-mindie-insert-command]');if(!button)return;
    resetExecution(button);
    const acceptance=button.closest('.mindie-prompt-lab-card')?.querySelector('.mindie-prompt-acceptance');if(acceptance){acceptance.removeAttribute('data-result');const fb=acceptance.querySelector('.mindie-result-feedback');if(fb)fb.hidden=true;}
    const fixture=window.MindIEExpertSample;
    if(!fixture)return;
    document.querySelector('.ide-tabs [data-mindie-step="7"]')?.click();
    window.MindIEExpertShowTerminal?.(fixture,{pending:true});

  });
  panel.addEventListener('submit', submit, true);
})();

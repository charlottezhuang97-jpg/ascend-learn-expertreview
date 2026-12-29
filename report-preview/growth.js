function setupGrowth({topic,courseLabel,page,groups,fields,data,save,demo,targets,send,pictures,trigger,close,renderDocCodeBlock}){
 const one=s=>page.querySelector(s),paper=one('.report-paper'),bar=one('.report-bar'),scroller=page.closest('.iv-surface')||page;
 const make=(tag,cl,html)=>{const n=document.createElement(tag);n.className=cl;n.innerHTML=html;return n};
 const selected=()=>targets.flatMap((t,i)=>t.checked?[i]:[]);
 const names=targets.map(t=>t.parentElement.textContent.trim());
 const logos=targets.map(t=>t.parentElement.querySelector('img').outerHTML);
 const formats=['昇腾社区博客','GitCode 博客','小红书笔记'];
 const choose=make('button','channels','');
 const view=make('button','view-posts','预览');
 bar.insertBefore(choose,send);bar.insertBefore(view,send);
 const modal=make('dialog','channel-picker','<h3>选择分享平台</h3><p>每个平台生成一份独立草稿，预览后再确认。</p><footer><button class="select-done">完成</button></footer>');
 modal.querySelector('footer').before(one('.report-share'));
 page.append(modal);one('.share-title').remove();
 const done=one('.select-done');
 function sync(){
   const ids=selected();
   choose.innerHTML=ids.map(i=>logos[i]).join('')+'<span>'+(ids.length?'已选 '+ids.length+' 个平台':'选择平台')+'</span>';
   done.disabled=!ids.length;
   view.disabled=send.disabled=!ids.length;
   one('.select-all').textContent=ids.length===targets.length?'清空':'全选';
 }
 choose.onclick=()=>modal.showModal();
 done.onclick=()=>modal.close();
 modal.onclose=sync;
 modal.onchange=sync;
 one('.select-all').addEventListener('click',sync);

 const intro=make('div','recap-outcome','<div class="medal-badge" aria-hidden="true">            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">              <circle cx="12" cy="9.5" r="5.5" stroke="currentColor" stroke-width="1.8"/>              <path d="M12 6.8L12.75 8.45L14.55 8.7L13.25 9.95L13.55 11.75L12 10.9L10.45 11.75L10.75 9.95L9.45 8.7L11.25 8.45L12 6.8Z" fill="currentColor"/>              <path d="M9.2 14.3L8 20.5L12 18.6L16 20.5L14.8 14.3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>            </svg>          </div><div><strong></strong><p></p></div>');
 const process=make('div','process-heading','<b>学习过程</b>');
 bar.after(intro,process);
 process.append(one('.report-index'));
 const more=make('div','next-review','<div class="next-line"><span class="growth-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8"/><path d="M12 15.5V8.5M12 8.5L9 11.5M12 8.5L15 11.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span><div><b>后续成长</b><p></p></div><button type="button"></button></div><div class="exercise" hidden><strong></strong><div></div><p role="status"></p></div>');
 one('.reflection').after(more);
 const generic=topic && courseLabel!=='Ascend C';
 if(generic)more.hidden=true;
 const tasks=topic?[
 ['核对 Add 算子的输出','两个同形状张量逐元素相加，输出形状如何变化？',['保持不变','元素数量翻倍'],0,'每对输入元素产生一个输出元素。'],
 ['区分 Host 和 Device','核函数在哪一侧执行？',['Host','Device'],1,'Host 负责发起调用，Device 执行核函数。'],
 ['检查尾块处理','数据量无法整除分块大小时，最后一块怎么办？',['直接忽略','按剩余有效长度处理'],1,'处理有效元素，避免漏算和越界。']
 ]:[
 ['再辨认一次模型权重路径','模型目录从主机映射到容器内的 /weights，MindIE 在容器中应读取哪个路径？',['主机上的原始目录','容器内的 /weights'],1,'服务在容器中运行，所以使用容器可见的路径。'],
 ['检查生成结果是否完整','模型回答在半句话处结束，应该先检查什么？',['停止原因与生成长度上限','模型权重路径'],0,'先看停止原因。如果达到了长度上限，再调整参数重试。'],
 ['区分训练与推理','用已有模型生成一段摘要，属于哪种操作？',['重新训练','推理'],1,'使用现有参数生成内容属于推理。']];
 const exercise=one('.exercise'),start=one('.next-line button');
 const passed=data.practice??=[];
 function refresh(){
   const success=data.passed||demo&&!data.failed;
   intro.querySelector('strong').textContent=topic|| (success?'你已完成文本生成实验，能核对模型回答是否完整':data.failed?'已尝试文本生成，输出还需要再检查':'已整理本次学习的重点');
   intro.querySelector('p').textContent=(topic?'回顾本节学习要点，补充自己的理解和实验记录。':success?'从发出请求到检查结果，你验证了回答中是否包含模型参数和功能特点。':data.failed?'请核对模型回答中是否同时包含参数和功能特点。':'回看标记的概念，再到实验中验证自己的理解。')+(passed.length?'　已完成 '+passed.length+' 项复练。':'');
   const index=(data.correct===true||data.failed?[1,0,2]:[0,1,2]).find(i=>!passed.includes(i));
   one('.next-line p').textContent=index===undefined?'三项复练已完成，可以回到实验，试着独立检查一次输出。':tasks[index][0]+'　·　1 道练习';
   const syncPlan=()=>{
     const planned=Boolean(data.planned);
     start.classList.toggle('is-added',planned);
     start.textContent=planned?'✓ 已加入计划':'+ 加入计划';
   };
   syncPlan();
   exercise.hidden=true;
   start.onclick=()=>{
     data.planned=!data.planned;
     save();
     syncPlan();
   };
 }
 const share=make('div','draft-studio',`
 <div class="draft-head"><button class="back-report">‹　个人报告</button><strong>分享草稿</strong><button class="confirm-share">确认发布</button></div>
 <div class="draft-body"><div class="draft-tabs"></div>
 <div class="draft-tools"><b></b><button class="edit-draft">编辑</button></div>
 <article class="post-preview"></article>
 <div class="post-editor" hidden><label>标题<input maxlength="120"></label><label>正文<textarea rows="11"></textarea></label></div>
 <div class="image-options"></div><p class="draft-status" aria-live="polite"></p>
 <dialog class="review-confirm"><strong></strong><p>只演示发布结果，不会连接真实账号。</p><button type="button" class="confirm-primary">确认发布</button><button type="button" class="confirm-cancel">取消</button></dialog></div>`);
 page.append(share);share.hidden=true;
 const editor=one('.post-editor'),preview=one('.post-preview'),title=editor.querySelector('input'),body=editor.querySelector('textarea'),edit=one('.edit-draft'),status=one('.draft-status'),confirm=one('.review-confirm'),submit=one('.confirm-share');
 let drafts={},current=0,offset=0,editing=false;
 const text=(i,j=0)=>{const item=groups[i].items[j];return item?(data[item.id]??(item.id.startsWith('operator-example-')?'课程示例：'+item.text:item.text)).trim():''};
 function generate(){
  const note=fields[3].value.trim(),key=text(0),quiz=text(1),lab=text(2),lab2=text(2,1),quiz2=text(1,1);
  const sections=topic?[
    [courseLabel+' 学习笔记 · '+topic,[key&&'## 学习要点',key,quiz&&'## 测一测',quiz,lab&&'## 实验复盘',lab,note&&'## 我的心得',note]],
    [courseLabel+' · '+topic,[key,quiz&&'## 易错点',quiz,lab&&'## 实验记录',lab,note]],
    [topic+'｜我的学习心得',[note,key,quiz,lab,generic?'#昇腾开发者 #'+courseLabel:'#昇腾开发者 #AscendC #算子开发']]
  ]:[
    ['用 MindIE 做文本生成，怎样判断结果是否完整？',['用 Qwen2-7B 生成模型介绍时，我想确认回答是否涵盖了参数和功能特点两个部分，而不是只要接口返回文本就算过关。','## 一、原理与准备',key,quiz,'## 二、实验复盘',lab,lab2,...(note?['## 三、我的心得',note]:[])]],
    ['MindIE 文本生成实验检查清单',['## 验证目标','检查 Qwen2-7B 返回的文本是否同时包含参数和功能特点。','## 运行前',quiz,quiz2,'## 复现步骤','1. 在容器内初始化 CANN / ATB / MindIE 环境变量，核对 config.json 中的 /home/weights/。\n2. 后台启动 mindieservice_daemon，确认日志出现 Daemon start success!。\n3. 发送请求「介绍下 Qwen2-7B 的参数和功能特点」，逐项对照输出。','## 排查记录',lab,lab2,note]],
    ['第一次跑通大模型，我漏看了什么？',['有回答，就算实验成功了吗？刚在 Atlas 800I A2 上用 MindIE 跑通 Qwen2-7B 文本生成，差点就踩了大坑！','🔍 先说踩坑复盘：\n'+lab+(lab2?'\n'+lab2:''),'📌 这次复盘记住了 3 件事：','✦ 知识点：'+key+'\n✦ 测一测避坑：'+quiz+(quiz2?'\n✦ 就绪核对：'+quiz2:''),note?'💡 我的心得：\n'+note:'','#昇腾开发者 #大模型推理 #学习笔记']],
  ];
  selected().forEach(i=>{
    if(drafts[i]?.edited){
      drafts[i].images=drafts[i].images.filter(src=>pictures.includes(src));
      return;
    }
    const [heading,paragraphs]=sections[i];
    drafts[i]={topic,courseLabel,heading,copy:paragraphs.filter(Boolean).join('\n\n'),images:[]};
  });
 }
 function paint(){

   const d=drafts[current];
   preview.replaceChildren();preview.dataset.channel=current;
   const add=(parent,tag,cl,text)=>{
     const el=make(tag,cl,'');el.textContent=text;parent.append(el);return el;
   };
   if(current===2){renderSocialPost(preview,d,groups,renderDocCodeBlock);return}
   const article=add(preview,'div','post-page','');
   add(article,'h2','',d.heading);
   const chapters=[];
   if(current<2){
     const ascend=current===0;
     const tags=make('div','post-tags',generic?'<span>'+courseLabel+'</span>':topic?'<span>Ascend C</span><span>算子开发</span>':ascend?'<span>原创</span><i></i><span>大模型推理</span>':'文章标签：<span>MindIE</span><span>大模型</span><span>推理</span>');
     const author=make('div','post-author',ascend?'<img src="assets/design/activity-avatar-female.png" alt="">我 <span>待发布</span>':'<em>原创</em> 待发布');
     const stats='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
     if(ascend)author.insertAdjacentHTML('beforeend','<i></i>'+stats+' —');
     article.append(...(ascend?[tags,author]:[author,tags]));
   }else if(current===2){
     article.prepend(make('div','post-author','<img src="assets/design/activity-avatar-female.png" alt="">我 <span>图文笔记</span>'));
   }
   const copy=add(article,'div','post-copy','');
   d.copy.split(/\n{2,}/).forEach(line=>{
     const strong=/^(## |实验目标$|原理与准备$|实验复盘$|我的心得$)/.test(line);
     const part=add(copy,strong?'h4':'p','',line.replace(/^## /,''));
     if(strong)chapters.push(part);
     if(current===2&&line.startsWith('#'))part.className='topics';
     if(current<2&&renderDocCodeBlock&&!strong){
       const labs=groups[2].items;
       if(line.includes('第一次检测时')&&labs[0]?.codeSpec)copy.insertAdjacentHTML('beforeend',renderDocCodeBlock(labs[0].codeSpec));
       else if(line.includes('初次启动服务')&&labs[1]?.codeSpec)copy.insertAdjacentHTML('beforeend',renderDocCodeBlock(labs[1].codeSpec));
       else if(line.includes('最小验证用例')&&labs[0]?.codeSpec)copy.insertAdjacentHTML('beforeend',renderDocCodeBlock(labs[0].codeSpec));
       else if(line.includes('块大小为 4')&&labs[1]?.codeSpec)copy.insertAdjacentHTML('beforeend',renderDocCodeBlock(labs[1].codeSpec));
     }
   });
   d.images.forEach(src=>{const img=new Image();img.src=src;img.alt='分享配图';copy.append(img)});
   if(current<2&&chapters.length){
     const aside=add(preview,'aside','post-side','');
     if(current===0)aside.append(make('div','post-profile','<img src="assets/design/activity-avatar-female.png" alt=""><div><b>我</b><small>昇腾开发者社区</small></div>'));
     const toc=add(aside,'nav','post-toc','');
     add(toc,'b','','文章目录');
     for(const part of chapters){
       const link=add(toc,'button','',part.textContent);
       link.onclick=()=>part.scrollIntoView({block:'start',behavior:'smooth'});
     }
   }
 }
 function mode(on){
   editing=on;editor.hidden=!on;preview.hidden=on;edit.textContent=on?'完成编辑':'编辑';
   submit.disabled=on;confirm.close();
   if(on){title.value=drafts[current].heading;body.value=drafts[current].copy;body.focus()}else paint();
 }
 function select(i){
   current=i;
   one('.draft-tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.id===i)));
   one('.draft-tools b').textContent=formats[i]+'预览';
   status.textContent=drafts[i].edited?'已保留本次编辑，个人报告保持不变。':'';
   const gallery=one('.image-options');gallery.replaceChildren();
   if(pictures.length)gallery.append('选择配图');
   pictures.forEach(src=>{
     const label=make('label','','<input type="checkbox"><img alt="心得配图">'),box=label.firstChild;
     label.lastChild.src=src;box.checked=drafts[i].images.includes(src);
     box.onchange=()=>{drafts[i].edited=true;drafts[i].images=box.checked?[...drafts[i].images,src]:drafts[i].images.filter(x=>x!==src);paint()};
     gallery.append(label)
   });
   mode(false);scroller.scrollTop=0;page.scrollTop=0;
 }
 editor.oninput=()=>{Object.assign(drafts[current],{edited:true,heading:title.value,copy:body.value});status.textContent='已保留本次编辑，切换平台后仍可继续修改。'};
 edit.onclick=()=>mode(!editing);
 function back(){
  share.hidden=true;paper.hidden=false;scroller.scrollTop=offset;page.scrollTop=0;trigger.textContent='返回学习';
 }
 one('.back-report').onclick=back;
 let signature='';
 page.append(confirm);
 function prepare(){
   offset=scroller.scrollTop;
   const sig=JSON.stringify([selected(),groups.map((g,i)=>g.items.map((_,j)=>text(i,j))),fields[3].value,pictures]);
   if(signature!==sig){generate();signature=sig}
 }
 view.onclick=()=>{
   prepare();
   const tabs=one('.draft-tabs');tabs.replaceChildren();
   selected().forEach(i=>{const b=make('button','',logos[i]+names[i]);b.dataset.id=i;b.onclick=()=>select(i);tabs.append(b)});
   paper.hidden=true;share.hidden=false;trigger.textContent='返回报告';select(selected()[0]);
 };
 send.onclick=()=>{prepare();submit.onclick()};
 submit.onclick=()=>{
   const empty=selected().find(i=>!drafts[i].heading.trim()||!drafts[i].copy.trim());
   if(empty!==undefined){if(share.hidden)view.click();select(empty);mode(true);status.textContent='请补充标题和正文。';return}
   confirm.showModal();confirm.querySelector('strong').textContent='发布到 '+selected().map(i=>names[i]).join('、')+'？';
   confirm.scrollIntoView({block:'nearest'});confirm.querySelector('.confirm-primary').focus();
 };
 confirm.querySelector('.confirm-cancel').onclick=()=>confirm.close();
 const toast=make('div','post-toast','');toast.hidden=true;toast.setAttribute('role','status');page.append(toast);
 let timeout;
 confirm.querySelector('.confirm-primary').onclick=()=>{
   confirm.close();
   toast.innerHTML='<span class="post-toast-icon" aria-hidden="true">✓</span><span>发布成功</span>';
   toast.hidden=false;clearTimeout(timeout);timeout=setTimeout(()=>toast.hidden=true,3200);
 };
 sync();
 return {refresh,back,sharing:()=>!share.hidden,picking:()=>modal.open||confirm.open};
}

// Only local preview controls are interactive. No actions are sent to a platform.
function renderSocialPost(root, draft, groups, renderDocCodeBlock){
 const el=(parent,tag,cls,text)=>{
   const n=document.createElement(tag);n.className=cls;
   if(text!==undefined)n.textContent=text;
   parent.append(n);return n;
 };
 const paths={
   heart:'M12 21 3 12C-3 4 7 -1 12 6 17 -1 27 4 21 12Z',
   star:'M12 2 15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z',
   comment:'M21 11A9 9 0 1 1 5 6Q10 0 17 4Q21 6 21 11ZM5 17 3 22 10 20',
   share:'M3 19Q3 9 14 8V3L22 11 14 19V14Q8 14 3 19Z',
   right:'M9 5 16 12 9 19',left:'M15 5 8 12 15 19',
 };
 const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="'+paths[name]+'"/></svg>';
 const action=(at,cls,label,fn,glyph)=>{
   const n=el(at,'button',cls);n.type='button';n.ariaLabel=label;
   if(glyph)n.innerHTML=icon(glyph);else n.textContent=label;
   n.onclick=fn;return n;
 };
 const shell=el(root,'div','sp red');
 function profile(at){
   const row=el(at,'div','sp-person'),pic=el(row,'img','');
   pic.src='assets/design/activity-avatar-female.png';pic.alt='';
   el(row,'span','','我');el(row,'b','','关注');
 }
 function social(at){
   const line=el(at,'div','sp-reactions');
   el(line,'span','sp-input','说点什么…');
   for(const name of ['heart','star','comment','share']){
     const item=el(line,'span','');item.innerHTML=icon(name);
   }
 }
 const lines=draft.copy.split(/\n+/).filter(Boolean);
 const frame=el(shell,'div','sp-frame');
 const stage=el(frame,'div','sp-stage');
 const image=(parent,src)=>{const img=el(parent,'img','sp-pic');img.src=src;img.alt='学习心得配图';img.draggable=false};
 const right=el(shell,'div','red-right');profile(right);
 const info=el(right,'div','red-scroll');
 el(info,'div','red-title',draft.heading);
 for(const line of lines)el(info,'div',line.startsWith('#')?'red-tag':'red-text',line);
 el(info,'div','red-date','待发布');
 social(right);
 const slideCount=draft.images.length?draft.images.length:4;
 let page=0;
 const count=el(frame,'span','red-count');
 const dots=el(frame,'div','red-dots');
 function flip(delta){
   page=(page+delta+slideCount)%slideCount;
   stage.replaceChildren();
   if(draft.images.length){image(stage,draft.images[page]);}
   else{
     const poster=el(stage,'div','red-poster');
     const kItems=groups[0].items;
     const qItems=groups[1].items;
     const lItems=groups[2].items;
     if(page===0){
       const top=el(poster,'div','');
       el(top,'div','red-kicker',draft.topic?draft.courseLabel+' / 实验复盘笔记':'MindIE / 实验复盘笔记');
       el(top,'div','red-headline',draft.heading.replace('第一次跑通大模型，我漏看了什么？','第一次跑通\n大模型，\n我漏看了什么？'));
       const list=el(poster,'div','red-checklist');
       list.innerHTML=draft.topic
         ?`<div class="red-checklist-head"><span>本次学习验收清单</span><span style="color:#067647;">已核对</span></div>`+
          kItems.slice(0,3).map(it=>`<div class="red-check-row"><span class="red-check-mark">✓</span><span>${it.summary||it.text.slice(0,26)}</span></div>`).join('')
         :`<div class="red-checklist-head"><span>本次实验 4 项验收清单</span><span style="color:#067647;">已全部核对</span></div>
           <div class="red-check-row"><span class="red-check-mark">✓</span><span><strong>环境与引擎：</strong>Atlas 800I A2 + MindIE 2.0.RC1</span></div>
           <div class="red-check-row"><span class="red-check-mark">✓</span><span><strong>权重挂载：</strong>容器内填 <code>/home/weights/</code>，不填主机目录</span></div>
           <div class="red-check-row"><span class="red-check-mark">✓</span><span><strong>就绪标志：</strong>日志确认 <code>Daemon start success!</code></span></div>
           <div class="red-check-row"><span class="red-check-mark">✓</span><span><strong>输出核验：</strong>补齐 prompt，覆盖参数与功能特点</span></div>`;
       const foot=el(poster,'div','red-poster-foot');
       el(foot,'div','red-stamp',draft.topic?(draft.courseLabel==='Ascend C'?'算子开发':draft.courseLabel):'Qwen2-7B');
       el(foot,'span','red-swipe-hint','左滑看 3 页复盘卡片 →');
     }else if(page===1){
       const top=el(poster,'div','');
       el(top,'div','red-kicker',(draft.topic?draft.courseLabel:'MindIE')+' / 知识点');
       el(top,'div','red-headline red-headline--sm','我想记住的知识点');
       const stack=el(poster,'div','red-cards-stack');
       stack.innerHTML=kItems.slice(0,3).map((it,i)=>`<div class="red-mini-card"><div class="red-mini-head"><span class="red-mini-idx">0${i+1}</span><span>${it.summary||it.tag||'核心概念'}</span></div><div>${it.text}</div></div>`).join('');
       const foot=el(poster,'div','red-poster-foot');
       el(foot,'div','red-stamp','01 · 核心概念');
       el(foot,'span','red-swipe-hint','知识点 '+kItems.slice(0,3).length+'/'+kItems.length);
     }else if(page===2){
       const top=el(poster,'div','');
       el(top,'div','red-kicker',(draft.topic?draft.courseLabel:'MindIE')+' / 测一测');
       el(top,'div','red-headline red-headline--sm','测一测 · 高频避坑点');
       const stack=el(poster,'div','red-cards-stack');
       stack.innerHTML=qItems.slice(0,3).map((it,i)=>{
         const pair=it.wrong&&it.right?`<div class="red-quiz-pair"><span class="red-quiz-bad">✕ ${it.wrong}</span><span class="red-quiz-good">✓ ${it.right}</span></div>`:`<div>${it.text}</div>`;
         return `<div class="red-mini-card"><div class="red-mini-head"><span class="red-mini-idx red-mini-idx--purple">Q${i+1}</span><span>${it.summary||it.tag||'易错辨析'}</span></div>${pair}</div>`;
       }).join('');
       const foot=el(poster,'div','red-poster-foot');
       el(foot,'div','red-stamp','02 · 测一测订正');
       el(foot,'span','red-swipe-hint','避坑 '+qItems.slice(0,3).length+'/'+qItems.length);
     }else{
       const top=el(poster,'div','');
       el(top,'div','red-kicker',(draft.topic?draft.courseLabel:'MindIE')+' / 实验纠错');
       el(top,'div','red-headline red-headline--sm','实验纠错 · 代码对照');
       const stack=el(poster,'div','red-cards-stack');
       stack.innerHTML=lItems.slice(0,2).map((it,i)=>{
         const code=it.codeSpec&&renderDocCodeBlock?renderDocCodeBlock({...it.codeSpec,compact:true,lines:it.codeSpec.lines.slice(0,4)}):'';
         return `<div class="red-mini-card"><div class="red-mini-head"><span class="red-mini-idx red-mini-idx--green">FIX ${i+1}</span><span>${it.summary||it.tag||'复测通过'}</span></div>${code}<div class="red-code-caption">${it.caption||it.text}</div></div>`;
       }).join('');
       const foot=el(poster,'div','red-poster-foot');
       el(foot,'div','red-stamp','03 · 复测通过');
       el(foot,'span','red-swipe-hint','纠错 '+lItems.slice(0,2).length+'/'+lItems.length);
     }
   }
   count.textContent=(page+1)+'/'+slideCount;
   dots.replaceChildren();
   Array.from({length:slideCount},(_,i)=>action(dots,i===page?'on':'','第'+(i+1)+'张',()=>flip(i-page),'').textContent='');
 }
 if(slideCount>1){
   action(frame,'red-prev','上一张',()=>flip(-1),'left');
   action(frame,'red-next','下一张',()=>flip(1),'right');
   let a;
   stage.onpointerdown=e=>{a=e.clientX;stage.setPointerCapture(e.pointerId)};
   stage.onpointerup=e=>{if(Math.abs(e.clientX-a)>30)flip(a>e.clientX?1:-1)};
   stage.onpointercancel=()=>{a=undefined};
   frame.tabIndex=0;
   frame.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.stopPropagation();e.preventDefault();flip(e.key==='ArrowLeft'?-1:1)}};
 }else count.hidden=dots.hidden=true;
 flip(0);
}

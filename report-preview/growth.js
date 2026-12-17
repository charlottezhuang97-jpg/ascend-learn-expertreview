function setupGrowth({page,groups,fields,data,save,demo,targets,send,pictures,trigger,close}){
 const one=s=>page.querySelector(s),paper=one('.report-paper'),bar=one('.report-bar');
 const make=(tag,cl,html)=>{const n=document.createElement(tag);n.className=cl;n.innerHTML=html;return n};
 const selected=()=>targets.flatMap((t,i)=>t.checked?[i]:[]);
 const names=targets.map(t=>t.parentElement.textContent.trim());
 const logos=targets.map(t=>t.parentElement.querySelector('img').outerHTML);
 const formats=['技术博客','实践手记','图文笔记','短视频脚本'];
 const choose=make('button','channels','');
 const view=make('button','view-posts','预览');
 bar.insertBefore(choose,send);bar.insertBefore(view,send);
 const modal=make('dialog','channel-picker','<h3>选择分享平台</h3><p>每个平台生成一份独立草稿，预览后再确认。</p><footer><button class="select-done">完成</button></footer>');
 modal.querySelector('footer').before(one('.report-share'));
 page.append(modal);one('.share-title').remove();
 const done=one('.select-done');
 function sync(){
   const ids=selected();
   choose.innerHTML=ids.map(i=>logos[i]).join('')+'<span>'+(ids.length?'已选 '+ids.length+' 个平台':'选择平台')+' ﹀</span>';
   done.disabled=!ids.length;
   view.disabled=send.disabled=!ids.length;
   one('.select-all').textContent=ids.length===4?'清空':'全选';
 }
 choose.onclick=()=>modal.showModal();
 done.onclick=()=>modal.close();
 modal.onclose=sync;
 modal.onchange=sync;
 one('.select-all').addEventListener('click',sync);

 const intro=make('div','recap-outcome','<svg class="outcome-mark" aria-hidden="true" viewBox="0 0 48 48"><defs><linearGradient id="medalInk" x2=".85" y2="1"><stop stop-color="#75c8ff"/><stop offset="1" stop-color="#5e53e6"/></linearGradient></defs><path fill="#817eef" d="M14 26l-5 17 9-4 5 6 4-17z"/><path fill="#558def" d="M34 26l5 17-9-4-5 6-4-17z"/><circle cx="24" cy="19" r="17" fill="url(#medalInk)" stroke="#fff" stroke-width="2"/><circle cx="24" cy="19" r="12.5" fill="none" stroke="#ffffff90"/><path fill="white" d="M24 10q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9"/></svg><div><b>学习成果</b><strong></strong><p></p></div>');
 const process=make('div','process-heading','<b>学习过程</b>');
 bar.after(intro,process);
 process.append(one('.report-index'));
 const more=make('div','next-review','<div class="next-line"><div><b>后续成长</b><p></p></div><button>开始复练</button></div><div class="exercise" hidden><strong></strong><div></div><p role="status"></p></div>');
 one('.reflection').before(more);
 const tasks=[
 ['再辨认一次模型权重路径','模型目录从主机映射到容器内的 /weights，MindIE 在容器中应读取哪个路径？',['主机上的原始目录','容器内的 /weights'],1,'服务在容器中运行，所以使用容器可见的路径。'],
 ['检查生成结果是否完整','模型回答在半句话处结束，应该先检查什么？',['停止原因与生成长度上限','模型权重路径'],0,'先看停止原因。如果达到了长度上限，再调整参数重试。'],
 ['区分训练与推理','用已有模型生成一段摘要，属于哪种操作？',['重新训练','推理'],1,'使用现有参数生成内容属于推理。']];
 const exercise=one('.exercise'),start=one('.next-line button');
 const passed=data.practice??=[];
 function refresh(){
   const success=data.passed||demo&&!data.failed;
   intro.querySelector('strong').textContent=success?'你已完成文本生成实验，能核对模型回答是否完整':data.failed?'已尝试文本生成，输出还需要再检查':'已整理本次学习的重点';
   intro.querySelector('p').textContent=(success?'从发出请求到检查结果，你验证了回答中是否包含模型参数和功能特点。':data.failed?'请核对模型回答中是否同时包含参数和功能特点。':'回看标记的概念，再到实验中验证自己的理解。')+(passed.length?'　已完成 '+passed.length+' 项复练。':'');
   const index=(data.correct===true||data.failed?[1,0,2]:[0,1,2]).find(i=>!passed.includes(i));
   one('.next-line p').textContent=index===undefined?'三项复练已完成，可以回到实验，试着独立检查一次输出。':tasks[index][0]+'　·　1 道练习';
   start.textContent=index===undefined?'回到实验':'开始复练';
   exercise.hidden=true;
   start.onclick=()=>{
    if(index===undefined){close();document.querySelector('.iv-footer [data-iv-mode=ide]')?.click();return}
    if(!exercise.hidden){exercise.hidden=true;start.textContent='开始复练';return}
    start.textContent='收起';exercise.hidden=false;
    const [,q,options,correct,hint]=tasks[index],feedback=exercise.querySelector('p'),choices=exercise.querySelector('div');
    exercise.querySelector('strong').textContent=q;feedback.textContent='';choices.replaceChildren();
    options.forEach((answer,j)=>{
      const b=make('button','',answer);choices.append(b);
      b.onclick=()=>{
       feedback.textContent=(j===correct?'回答正确。':'再试一次。')+hint;
       b.dataset.result=j===correct?'right':'wrong';
       if(j===correct){
        if(!passed.includes(index))passed.push(index);
        save();choices.querySelectorAll('button').forEach(n=>n.disabled=true);
        start.textContent='完成复练';start.onclick=refresh;
       }
      }
    });
    exercise.scrollIntoView({block:'nearest'});
   };
 }
 const share=make('div','draft-studio',`
 <div class="draft-head"><button class="back-report">‹　个人报告</button><strong>分享草稿</strong><button class="confirm-share">确认发布</button></div>
 <div class="draft-body"><div class="draft-tabs"></div>
 <div class="draft-tools"><b></b><button class="edit-draft">编辑</button></div>
 <article class="post-preview"></article>
 <div class="post-editor" hidden><label>标题<input maxlength="120"></label><label>正文<textarea rows="11"></textarea></label></div>
 <div class="image-options"></div><p class="draft-status" aria-live="polite"></p>
 <dialog class="review-confirm"><strong></strong><p>只演示发布结果，不会连接真实账号。</p><button>取消</button><button>确认发布</button></dialog></div>`);
 page.append(share);share.hidden=true;
 const editor=one('.post-editor'),preview=one('.post-preview'),title=editor.querySelector('input'),body=editor.querySelector('textarea'),edit=one('.edit-draft'),status=one('.draft-status'),confirm=one('.review-confirm'),submit=one('.confirm-share');
 let drafts={},current=0,offset=0,editing=false;
 const text=(i,j=0)=>{const item=groups[i].items[j];return item?(data[item.id]??item.text).trim():''};
 function generate(){
  const note=fields[3].value.trim(),key=text(0),quiz=text(1),lab=text(2);
  const sections=[
    ['用 MindIE 做文本生成，怎样判断结果是否完整？',['实验目标','用 Qwen2-7B 生成模型介绍，核对参数和功能两个部分。','原理与准备',key,quiz,'实验复盘',lab,'我的心得',note]],
    ['MindIE 文本生成实验检查清单',['## 验证目标','检查 Qwen2-7B 返回的文本是否包含参数和功能特点。','## 运行前',quiz,'## 复现步骤','1. 在推理服务中加载模型。\n2. 发送请求「介绍下 Qwen2-7B 的参数和功能特点」。\n3. 逐项对照输出，记录遗漏的内容。','## 排查记录',lab,note]],
    ['第一次跑通大模型，我漏看了什么？',['有回答，就算成功了吗？',lab,'这次记住了两件事','✦ '+key+'\n✦ '+quiz,note,'#昇腾开发者 #大模型推理 #学习笔记']],
    ['模型回复了，为什么实验还没通过？',['镜头一　展示模型回答','口播　模型给了回复，先别急着关掉窗口。看一下它有没有漏掉你问的内容。','镜头二　圈出参数和功能','口播　'+lab,'镜头三　展示核对方法','口播　'+(note||key),'字幕　发出请求 → 检查输出 → 补齐遗漏']]
  ];
  selected().forEach(i=>{
    if(drafts[i]?.edited){
      drafts[i].images=drafts[i].images.filter(src=>pictures.includes(src));
      return;
    }
    const [heading,paragraphs]=sections[i];
    drafts[i]={heading,copy:paragraphs.filter(Boolean).join('\n\n'),images:[]};
  });
 }
 function paint(){
   const d=drafts[current];
   preview.replaceChildren();preview.dataset.channel=current;
   const h=document.createElement('h2');h.textContent=d.heading;preview.append(h);
   d.copy.split('\n\n').forEach(line=>{
     const strong=/^(## |镜头.|实验目标$|原理与准备$|实验复盘$|我的心得$)/.test(line);
     const part=document.createElement(strong?'h4':'p');part.textContent=line.replace(/^## /,'');preview.append(part)
   });
   d.images.forEach(src=>{const img=new Image();img.src=src;img.alt='分享配图';preview.append(img)});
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
   status.textContent=drafts[i].edited?'已保留本次编辑，个人报告保持不变。':'模拟生成 · 仅修改当前平台的草稿，个人报告保持不变。';
   const gallery=one('.image-options');gallery.replaceChildren();
   if(pictures.length)gallery.append('选择配图');
   pictures.forEach(src=>{
     const label=make('label','','<input type="checkbox"><img alt="心得配图">'),box=label.firstChild;
     label.lastChild.src=src;box.checked=drafts[i].images.includes(src);
     box.onchange=()=>{drafts[i].edited=true;drafts[i].images=box.checked?[...drafts[i].images,src]:drafts[i].images.filter(x=>x!==src);paint()};
     gallery.append(label)
   });
   mode(false);page.scrollTop=0;
 }
 editor.oninput=()=>{Object.assign(drafts[current],{edited:true,heading:title.value,copy:body.value});status.textContent='已保留本次编辑，切换平台后仍可继续修改。'};
 edit.onclick=()=>mode(!editing);
 function back(){
  share.hidden=true;paper.hidden=false;page.scrollTop=offset;trigger.textContent='返回学习';
 }
 one('.back-report').onclick=back;
 let signature='';
 page.append(confirm);
 function prepare(){
   offset=page.scrollTop;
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
   confirm.scrollIntoView({block:'nearest'});confirm.querySelector('button').focus();
 };
 confirm.querySelector('button').onclick=()=>confirm.close();
 const toast=make('div','post-toast','');toast.hidden=true;toast.setAttribute('role','status');page.append(toast);
 let timeout;
 confirm.lastElementChild.onclick=()=>{
   confirm.close();
   toast.textContent='已模拟发布到 '+selected().length+' 个平台，未发送到真实账号。';
   toast.hidden=false;clearTimeout(timeout);timeout=setTimeout(()=>toast.hidden=true,3500);
 };
 sync();
 return {refresh,back,sharing:()=>!share.hidden,picking:()=>modal.open||confirm.open};
}

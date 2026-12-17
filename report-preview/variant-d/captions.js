(()=>{
 const audio=window.lectureAudio, surface=document.querySelector('.iv-surface');
 const caption=document.createElement('div');
 caption.className='d-caption';caption.setAttribute('aria-label','讲解字幕');
 surface.append(caption);
 // Phrase boundaries measured from the pauses in lesson.wav.
 const cues=[
 [0,'请看白板上的流程图。'],[2.04,'我们先给出任务和上下文，'],[4.4,'模型再根据学到的规律，生成文字、图像或者代码。'],[8.82,'比如让模型用三句话解释机器学习。'],[11.94,'拿到回答后，我们还要核对事实。'],
 [15,'同样是写总结，试着把任务说得更具体。'],[18.44,'比如，根据这份会议记录，列出三项待办，'],[22.26,'每项注明负责人。'],[23.86,'这样就同时说明了材料、任务和输出格式。'],
 [28,'判断一封邮件是不是垃圾邮件，属于识别任务。'],[31.92,'根据邮件内容起草一封回复，属于生成任务。'],[35.84,'注意这两类任务的输出有什么不同。'],
 [39,'在内容生产中，专业创作者和普通用户都可以使用生成工具。'],[44.4,'比如，先由人确定主题，'],[46.74,'再让模型起草几个版本，最后由人核实和取舍。'],
 [51,'生成工具能帮我们快速得到初稿，'],[53.94,'但表达流畅并不能保证事实准确。'],[56.88,'遇到具体数据，记得回到原始材料，逐项核对。'],
 [61,'这几种模型有不同的生成思路。'],[63.56,'对抗网络让生成器与判别器相互促进。'],[66.98,'变分自编码器学习潜在分布。'],[69.56,'注意力机制则能帮助模型理解上下文之间的联系。'],
 [74,'最后看变分自编码器。'],[76.04,'编码器根据输入估计潜变量的分布，'],[79.08,'从中采样后，再交给解码器生成内容。'],[82.7,'试着在白板上标出，采样发生在哪一步。'],[87,'']];
 const windows=[[0,4.4,8.82,14.6],[15,18.44,20.74,27.3],[28,31.92,35.84,38.34],[39,41,44.4,50.74],[51,53.94,56.88,60.8],[63.56,66.98,69.56,73.32],[76.04,79.08,80.4,82.54]];
 const button=surface.querySelector('[data-iv-transcript]');
 let enabled=true;
 function toggle(){
   button.setAttribute('aria-pressed',String(enabled));
   button.title=enabled?'关闭讲解字幕':'开启讲解字幕';
   button.setAttribute('aria-label',button.title);
   paint();
 }
 button.addEventListener('click',e=>{e.stopPropagation();enabled=!enabled;toggle()});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const labNode=surface.querySelector("[data-expert-iv-practice]");
 function paint(){
   const t=audio.currentTime;
   labNode.classList.toggle('approaching',!audio.paused && audio.duration-t<=6 && !audio.ended);
   const line=cues.findLast(c=>c[0]<=t)?.[1]||'';
   if(caption.textContent!==line)caption.textContent=line;
   caption.hidden=!enabled||!line;
   const board=surface.querySelector('.iv-board-art');
   const timing=windows[Number(document.body.dataset.readingPage)];
   if(!board||!timing)return;
   const full=document.body.hasAttribute('data-browsing')||reduced.matches;
   board.querySelectorAll('.board-three-column p[data-type-text]').forEach((el,i)=>{
     const str=el.dataset.typeText;
     const fraction=full?1:Math.max(0,Math.min(1,(t-timing[i])/(timing[i+1]-timing[i])));
     const value=str.slice(0,Math.ceil(str.length*fraction));
     if(el.textContent!==value){el.textContent=value;el.dataset.remaining=str.slice(value.length)}
   });
 }
 let frame;
 function run(){cancelAnimationFrame(frame);paint();if(!audio.paused)frame=requestAnimationFrame(run)}
 for(const event of ['play','pause','seeked','ended'])audio.addEventListener(event,run);
 new MutationObserver(paint).observe(document.body,{attributes:true,attributeFilter:['data-reading-page','data-browsing','data-fixed-view']});
 reduced.addEventListener('change',paint);
 toggle();
})();

(() => {
 if(document.documentElement.dataset.courseLayout!=='reference')return;
 document.querySelector('.custom-plan-card')?.remove();
 const courseTitle=document.querySelector('#detailTitle');
 if((new URLSearchParams(location.search).get('course')||'training')==='training'){
   const text=courseTitle.textContent,index=text.indexOf('：');
   if(index>=0){const br=document.createElement('br');br.className='long-title-break';courseTitle.replaceChildren(document.createTextNode(text.slice(0,index+1)),br,document.createTextNode(text.slice(index+1)));}
 }

 const progress=document.querySelector('.learning-progress-block');
 const lessonCount=document.querySelectorAll('.lesson-link').length;
 progress.querySelector('.progress-head strong span').textContent='0%';
 progress.querySelector('.progress-head>span').textContent=`已完成 0 / ${lessonCount} 环节`;
 progress.querySelector('.progress-track').setAttribute('aria-valuenow','0');
 progress.querySelector('.progress-track>span').style.width='0%';
 document.querySelectorAll('.lesson-status').forEach(status=>{status.dataset.state='not-started';status.removeAttribute('aria-hidden');status.setAttribute('role','img');status.setAttribute('aria-label','未开始');});

 const activeBlueprint=window.CourseLessonBlueprints?.[new URLSearchParams(location.search).get('course')];
 if(activeBlueprint&&!activeBlueprint.modules.flatMap(m=>m.lessons).some(l=>['微认证','认证'].includes(l.kind))){const certLabel=document.querySelector('.progress-cert');if(certLabel)certLabel.textContent='实践记录';}
 const stats=document.querySelector('.detail-stats');const plan=document.getElementById('planButton');
 if(stats&&plan)stats.append(plan);
 document.querySelector('.detail-top').insertAdjacentHTML('afterbegin',"<svg class=\"operator-wire\" viewBox=\"0 0 540 310\" fill=\"none\" aria-hidden=\"true\">\n      <defs>\n        <pattern id=\"operator-dots\" width=\"7\" height=\"7\" patternUnits=\"userSpaceOnUse\"><circle cx=\"1.6\" cy=\"1.6\" r=\"1.15\" fill=\"#cfdcf2\"/></pattern>\n        <linearGradient id=\"operator-plate\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\"/><stop offset=\"1\" stop-color=\"#dfe9ff\" stop-opacity=\".35\"/></linearGradient>\n      </defs>\n      <g opacity=\".85\">\n        <path d=\"M120 96 268 30l152 58-148 66z\" fill=\"url(#operator-plate)\" stroke=\"#e3eaf7\"/>\n        <path d=\"M120 96v34l152 66V130z\" fill=\"#f4f7fe\" opacity=\".55\" stroke=\"#e3eaf7\"/>\n        <path d=\"M272 130v66l148-66V96z\" fill=\"#eef4ff\" opacity=\".5\" stroke=\"#e3eaf7\"/>\n        <path d=\"M146 100 266 46l128 48-120 54z\" fill=\"url(#operator-dots)\" opacity=\".8\"/>\n        <path d=\"M52 168 190 106l128 50-138 62z\" fill=\"url(#operator-plate)\" stroke=\"#e3eaf7\"/>\n        <path d=\"M52 168v26l128 58v-62z\" fill=\"#f7faff\" opacity=\".6\" stroke=\"#e3eaf7\"/>\n        <path d=\"M180 190v62l138-62v-34z\" fill=\"#eef4ff\" opacity=\".45\" stroke=\"#e3eaf7\"/>\n        <path d=\"M76 170 188 118l108 42-110 50z\" fill=\"url(#operator-dots)\" opacity=\".7\"/>\n        <path d=\"M332 158 452 106l96 38-118 52z\" fill=\"url(#operator-plate)\" stroke=\"#e3eaf7\"/>\n        <path d=\"M332 158v22l98 44v-48z\" fill=\"#f7faff\" opacity=\".55\" stroke=\"#e3eaf7\"/>\n        <path d=\"M430 176v48l118-52v-28z\" fill=\"#eef4ff\" opacity=\".4\" stroke=\"#e3eaf7\"/>\n      </g>\n    </svg>");
 const prerequisite=document.querySelector('.prerequisite-card');
 if(prerequisite){
   prerequisite.classList.remove('detail-side-card');prerequisite.classList.add('detail-panel','prerequisite-main');
   const grid=document.createElement('div');grid.className='operator-prereq-grid';
   prerequisite.querySelectorAll(':scope > a').forEach(link=>grid.append(link));prerequisite.append(grid);
   document.querySelector('.outcomes-panel').after(prerequisite);
 }
 // Original SVG markup copied verbatim from the 1128 course-preview reference.
 const referenceIcons={"check": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m8 12 3 3 5-6\"/></svg>", "bulb": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" aria-hidden=\"true\"><path d=\"M9 18h6M10 21h4M8.5 14a6 6 0 1 1 7 0c-.9.7-1 1.6-1 2h-5c0-.4-.1-1.3-1-2Z\"/></svg>", "doc": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" aria-hidden=\"true\"><path d=\"M6 3h9l3 3v15H6z\"/><path d=\"M9 10h6M9 14h6\"/></svg>", "chevron": "<svg class=\"chev\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"m9 6 6 6-6 6\"/></svg>", "theory": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><path d=\"M4 5h7v15H4zM13 5h7v15h-7z\"/><path d=\"M6 9h3M15 9h3M6 13h3M15 13h3\"/></svg>", "practice": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M8 21h8M12 18v3\"/><path d=\"m9 9 2 2-2 2M13 13h3\"/></svg>", "cert": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"><circle cx=\"12\" cy=\"9\" r=\"5\"/><path d=\"m9 13-2 8 5-3 5 3-2-8\"/></svg>", "award": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"9\" r=\"5\"/><path d=\"m9 13-2 8 5-3 5 3-2-8\"/></svg>", "toggle": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"m6 15 6-6 6 6\"/></svg>", "play": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m10 8 5 4-5 4z\"/></svg>", "exit": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m14 6-6 6 6 6\"/></svg>", "stats": ["<svg class=\"stat-icon\" viewBox=\"0 0 40 40\" fill=\"none\" aria-hidden=\"true\"><rect x=\"7\" y=\"9\" width=\"22\" height=\"24\" rx=\"2\" stroke=\"#4b5563\" stroke-width=\"1.6\"/><path d=\"M12 15h12M12 20h8\" stroke=\"#4b5563\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"m26 18 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4-3.9-3.8 5.4-.8Z\" fill=\"#fff\" stroke=\"#6f8ff0\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/></svg>", "<svg class=\"stat-icon\" viewBox=\"0 0 40 40\" fill=\"none\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"13\" r=\"5\" stroke=\"#4b5563\" stroke-width=\"1.6\"/><path d=\"M6 31v-2a9 9 0 0 1 18 0v2\" stroke=\"#4b5563\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><circle cx=\"28\" cy=\"15\" r=\"3.5\" stroke=\"#6f8ff0\" stroke-width=\"1.5\"/><path d=\"M25 26a7 7 0 0 1 10 4.5v.5\" stroke=\"#6f8ff0\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></svg>", "<svg class=\"stat-icon\" viewBox=\"0 0 40 40\" fill=\"none\" aria-hidden=\"true\"><path d=\"M7 9h10v23H9a2 2 0 0 1-2-2V9Z\" stroke=\"#4b5563\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M17 9h12a2 2 0 0 1 2 2v19H17\" stroke=\"#4b5563\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><circle cx=\"27\" cy=\"24\" r=\"6\" fill=\"#fff\" stroke=\"#6f8ff0\" stroke-width=\"1.5\"/><path d=\"M27 21v3l2 1.5\" stroke=\"#6f8ff0\" stroke-width=\"1.4\" stroke-linecap=\"round\"/></svg>", "<svg class=\"stat-icon\" viewBox=\"0 0 40 40\" fill=\"none\" aria-hidden=\"true\"><path d=\"m20 7 12 6-12 6-12-6 12-6Z\" stroke=\"#6f8ff0\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"m8 20 12 6 12-6M8 27l12 6 12-6\" stroke=\"#4b5563\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/></svg>"]};
 document.querySelectorAll('.stat-item>span').forEach((node,index)=>{node.innerHTML=`<img src="assets/images/course-detail/reference-stats/${['rating','learners','duration','difficulty'][index]}.svg" width="40" height="40" alt="">`;});
 document.querySelectorAll('.outcome-list li').forEach(node=>{const mark=node.querySelector('span:first-child');if(mark)mark.outerHTML=referenceIcons.check;});
 const resultMark=document.querySelector('.outcome-result>span:first-child');if(resultMark)resultMark.outerHTML=referenceIcons.bulb;
 const cert=document.querySelector('.progress-cert');
 if(cert){const official=!activeBlueprint||activeBlueprint.modules.flatMap(m=>m.lessons).some(l=>['微认证','认证'].includes(l.kind));cert.innerHTML='<img src="assets/images/course-detail/'+(official?'reference-stats/certification.svg':'activity/practice.svg')+'" width="20" height="20" alt="">'+(official?'课程认证':'实践记录');progress.append(cert);cert.tabIndex=0;cert.dataset.certTooltip=official?'完成课程学习并通过考核后可获取课程认证':'完成IDE任务后保存实践配置与结果记录';}
 if(plan){const image=plan.querySelector('img');if(image)image.src='assets/images/course-detail/reference-stats/plus.svg';}

 document.querySelectorAll('.prerequisite-main a').forEach(link=>{link.querySelector('.prerequisite-label svg').outerHTML=referenceIcons.doc;link.querySelector(':scope>span:last-child').outerHTML=referenceIcons.chevron;});
 document.querySelectorAll('.module-item .timeline-node').forEach(node=>{const kinds=[...node.closest('.module-item').querySelectorAll('[data-kind]')].map(e=>e.dataset.kind);node.innerHTML=kinds.every(k=>['认证','微认证','测验'].includes(k))?'<img src="assets/images/course-detail/activity/certification.svg" alt="">':kinds.every(k=>k==='实践')?'<img src="assets/images/course-detail/activity/practice.svg" alt="">':referenceIcons.theory;});
 document.querySelectorAll('.unit-card-number,.lesson-number').forEach(number=>number.remove());
 document.querySelectorAll('.lesson-play').forEach(node=>{const kind=node.closest('[data-kind]')?.dataset.kind;node.innerHTML=kind==='实践'?'<img src="assets/images/course-detail/activity/practice.svg" alt="">':['认证','微认证'].includes(kind)?'<img src="assets/images/course-detail/activity/certification.svg" alt="">':kind==='测验'?'<img src="assets/images/course-detail/activity/assessment.svg" alt="">':referenceIcons.play;});
 document.querySelectorAll('.unit-card').forEach(unit=>{
   const heading=unit.querySelector('h4'),firstIcon=unit.querySelector('.lesson-play');
   if(heading){const prefix=document.createElement('span');prefix.className='unit-heading-prefix';const kind=unit.querySelector('[data-kind]')?.dataset.kind;prefix.innerHTML=(firstIcon?.innerHTML||referenceIcons.play)+`<span>${['认证','微认证'].includes(kind)?'认证考试':kind==='测验'?'章节测验':'单元 '+unit.dataset.unitNumber}：</span>`;heading.prepend(prefix);}
   unit.querySelectorAll('.unit-title').forEach(title=>{
     if(/^单元\s*\d+[：:]\s*/.test(title.textContent)){
       title.textContent=title.textContent.replace(/^单元\s*\d+[：:]\s*/,'');
       title.closest('.lesson-link').classList.add('unit-lesson-without-prefix');
       title.closest('.lesson-link').querySelector('.lesson-play')?.remove();
     }
   });
 });
 // Preserve the renderer's existing collapse handlers while replacing text glyphs.
 document.querySelectorAll('.module-toggle').forEach(button=>{
   const refresh=()=>{const expanded=button.getAttribute('aria-expanded')!=='false';button.innerHTML=(expanded?'收起':'展开')+referenceIcons.toggle;};
   new MutationObserver(refresh).observe(button,{attributes:true,attributeFilter:['aria-expanded']});refresh();
 });
 document.querySelectorAll('[data-toggle-panel]').forEach(button=>{
   const refresh=()=>{button.innerHTML=(button.getAttribute('aria-expanded')==='true'?'收起':'展开')+referenceIcons.toggle;};
   new MutationObserver(refresh).observe(button,{attributes:true,attributeFilter:['aria-expanded']});refresh();
 });
 const exit=document.querySelector('.detail-header .exit-course');if(exit){const old=exit.querySelector('svg,span');if(old)old.outerHTML=referenceIcons.exit;}
 const score=document.querySelector('.rating-score strong');if(score)score.insertAdjacentHTML('afterend','<span class="rating-tag marketing-rating-tag">赞不绝口</span>');
 const header=document.querySelector('.detail-header');let navScheduled=false;
 const updateNavigation=()=>{header.classList.toggle('is-glass',scrollY>64);navScheduled=false;};
 addEventListener('scroll',()=>{if(!navScheduled){navScheduled=true;requestAnimationFrame(updateNavigation);}},{passive:true});
 addEventListener('pageshow',updateNavigation);updateNavigation();
})();

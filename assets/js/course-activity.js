/* Typed course activities: editable IDE exercises, chapter assessment, official examination. */
(() => {
 const lesson=window.ActiveCourseActivity,root=document.getElementById('activityRoot');
 if(!lesson){root.textContent='未找到此学习环节。请返回课程目录重新选择。';return;}
 if(lesson.kind==='课程'){location.replace(window.courseLessonUrl(lesson.courseKey,lesson.id,'课程'));return;}
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const certification=['认证','微认证'].includes(lesson.kind),practice=lesson.kind==='实践';
 const icon='assets/images/course-detail/activity/'+(practice?'practice':certification?'certification':'assessment')+'.svg';
 document.title=lesson.title+' · '+(practice?'IDE 实践':certification?'认证考试':'章节测验');
 document.getElementById('activityBack').href='course-preview.html?course='+lesson.courseKey;
 document.getElementById('activityCourse').textContent=lesson.courseTitle;
 document.getElementById('activityKind').textContent=practice?'IDE 实践':certification?'官方认证考试':'章节自测';
 const key='ascend-course-activity:'+lesson.courseKey+':'+lesson.id;
 const persist=data=>{try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}};
 let saved;try{saved=JSON.parse(localStorage.getItem(key)||'null')}catch{}
 if(practice){location.replace(window.courseLessonUrl(lesson.courseKey,lesson.id,'实践'));return;}
 const assessment=lesson.assessment;
 root.className='assessment-page';
 root.innerHTML=`<div class="exam-hero"><img src="${icon}" alt=""><div><h1>${esc(lesson.title)}</h1><p>${certification?'官方微认证 · 考试入口':'章节自测 · '+assessment.questions.length+'题'}</p></div></div>`;
 if(assessment.mode==='official'){
  root.insertAdjacentHTML('beforeend',`<section class="exam-card"><h2>考核范围</h2><ul>${assessment.scope.map(s=>`<li>${esc(s)}</li>`).join('')}</ul><h2>适合人群</h2><p>${esc(assessment.audience)}</p><h2>参加考试</h2><ul>${assessment.requirements.map(s=>`<li>${esc(s)}</li>`).join('')}</ul><a class="primary" href="${esc(assessment.officialUrl)}" target="_blank" rel="noopener">前往昇腾社区考试 ↗</a><small>将打开对应认证详情与考试入口，需在昇腾社区登录。正式考题、考试用时、资格和证书以官方页面为准。</small><a href="${esc(assessment.sourceUrl)}" target="_blank" rel="noopener">内容来源：昇腾社区 · ${esc(lesson.title)}</a></section>`);return;
 }
 const questions=assessment.questions.map((q,i)=>{const shift=(i+1)%q.options.length,options=q.options.map((_,j)=>q.options[(j+shift)%q.options.length]);return {...q,options,correct:(q.answer-shift+q.options.length)%q.options.length};});
 root.insertAdjacentHTML('beforeend',`<form class="exam-card" data-exam><p class="muted">本节理解检查；此处成绩用于复习，不发放官方认证证书。</p><div data-result hidden class="exam-result" role="status"></div>${questions.map((q,i)=>`<fieldset class="question"><legend>${i+1}. ${esc(q.prompt)}</legend>${q.options.map((option,j)=>`<label><input type="radio" name="${q.id}" value="${j}" required><span>${esc(option)}</span></label>`).join('')}<p class="feedback" data-feedback="${q.id}" hidden></p></fieldset>`).join('')}<div class="assessment-actions"><button class="primary" type="submit">提交答案</button><button type="reset">重新作答</button></div></form>`);
 const form=root.querySelector('form'),result=root.querySelector('[data-result]');
 form.onsubmit=e=>{e.preventDefault();const answers=new FormData(form);let correct=0;questions.forEach(q=>{const passed=Number(answers.get(q.id))===q.correct;if(passed)correct++;const feedback=root.querySelector('[data-feedback="'+q.id+'"]');feedback.hidden=false;feedback.textContent=(passed?'回答正确。':'回答有误。')+q.explanation;});const score=Math.round(correct/questions.length*100);result.hidden=false;result.textContent=`本次得分 ${score} 分 · ${correct}/${questions.length} 题正确。${score>=assessment.passScore?'已达到本节自测要求。':'请复习相关知识后重新作答。'}`;persist({score,answers:Object.fromEntries(answers)});result.scrollIntoView({block:'center',behavior:'smooth'});};
 form.onreset=()=>{result.hidden=true;root.querySelectorAll('[data-feedback]').forEach(e=>e.hidden=true);};
})();

/* A single blueprint drives the catalogue, video frames and selectable whiteboard. */
(() => {
 const library=window.CourseLessonBlueprints||{};
 const cleanSummary=text=>text.split(' 本课程为')[0];
 window.extendCourseCatalog=courses=>{
  for(const [key,data] of Object.entries(library)){
   if(key==='training'){
    courses.training.title=data.title;
    for(const stage of courses.training.stages)for(const unit of stage.units)unit.lessons=unit.lessons.map((tuple,i)=>{const id=unit.number+'-'+(i+1),l=data.modules.flatMap(m=>m.lessons).find(x=>x.id===id);return l?[l.kind,l.title,l.durationSeconds?Math.round(l.durationSeconds/60)+' 分钟':'',tuple[3]||l.description,id]:tuple;});
    const certification=data.modules.find(m=>m.id==='certification');if(certification)courses.training.stages.push({title:certification.title,reason:certification.description,unitRange:'官方考试',units:certification.lessons.map(l=>({number:'认证',title:l.title,description:'',lessons:[[l.kind,l.title,'',l.description,l.id]]}))});
    continue;
   }
   let number=0;
   const lessons=data.modules.flatMap(m=>m.lessons),minutes=Math.round(lessons.reduce((sum,l)=>sum+l.durationSeconds,0)/60);
   courses[key]={title:data.title,summary:cleanSummary(data.summary),previewTitle:data.modules[0].title,intro:cleanSummary(data.summary),meta:[lessons.length+' 学习环节',minutes+' 分钟','课程 / IDE 实践 / 考试'],outcome:data.modules.filter(m=>m.id!=='certification').at(-1).description,
    stages:data.modules.map(m=>({title:m.title,reason:m.description,unitRange:'模块 '+m.id,units:m.lessons.map(l=>({number:++number,title:l.title,description:'',lessons:[[l.kind||'课程',l.title,l.durationSeconds?Math.round(l.durationSeconds/60)+' 分钟':'官方考试',l.description,l.id]]}))})),
    peers:[],peerTotal:'—',proofIntro:'每个知识节点配有三列讲义、关系图、对照表和官方资料入口。',proof:[[String(lessons.length),'个课节','▤'],[String(lessons.reduce((s,l)=>s+l.knowledge.length,0)),'个知识节点','▥']],proofVersion:'课程学习讲义 · 官方资料见知识节点'
   };
  }
 };
 window.courseLessonUrl=(key,id,kind)=>{const page=['课程','实践'].includes(kind)?'learn.html':'course-activity.html';return page+'?course='+encodeURIComponent(key)+'&unit='+encodeURIComponent(id)+(kind==='实践'?'&mode=ide':'');};
 delete window.ActiveImmersiveLesson;
 delete window.ActiveCoursePractice;
 const params=new URLSearchParams(location.search),requestedKey=params.get('course'),key=requestedKey==='inference'?'mindie':requestedKey,course=library[key];
 // The original text-generation IDE uses unit 1-1 independently of its lecture route.
 if(key==='mindie'&&params.get('mode')==='ide')return;
 if(!course)return;
 const lessonId=params.get('unit')||'1-1';
 const module=course.modules.find(m=>m.lessons.some(l=>l.id===lessonId))||course.modules[0];
 const lesson=module.lessons.find(l=>l.id===lessonId)||module.lessons[0];
 window.ActiveCourseActivity={...lesson,courseKey:key,courseTitle:course.title};
 if(lesson.kind==='实践'){window.ActiveCoursePractice=window.ActiveCourseActivity;if(location.pathname.endsWith('/learn.html')){document.body.classList.add('mindie-course','course-practice-session');const u=new URL(location.href);u.searchParams.set('mode','ide');history.replaceState(null,'',u);}return;}
 if(lesson.kind!=='课程'){if(location.pathname.endsWith('/learn.html'))location.replace(window.courseLessonUrl(key,lesson.id,lesson.kind));return;}
 const asset=value=>'assets/course-content/'+value+'?v='+(value.startsWith('mindie/basics/1-1/1-1-k1')?'rich-intro1211':'unified-slides1209b');
 window.ActiveImmersiveLesson={courseKey:key,lessonId:lesson.id,title:lesson.title,courseTitle:course.title,root:'assets/course-content/',duration:lesson.durationSeconds,times:lesson.knowledge.map(k=>k.timeSeconds),
  frames:lesson.knowledge.map((k,i)=>({id:k.id||'knowledge-'+(i+1),title:k.title,description:k.columns[0].text,columns:k.columns.map(c=>[c.heading,c.text]),table:k.table,tableTitle:k.tableTitle||'要点与检查标准',diagramTitle:k.diagramTitle||'关系与执行过程',caption:k.caption||k.title+'关系图',alt:k.title+'学习示意图',image:asset(k.generated.video),foreground:asset(k.generated.foreground),diagramImage:asset(k.generated.diagram),layout:k.layout||'lecture',sources:course.sources.filter(s=>(k.sourceRefs||[]).includes(s.id)||(k.sources||[]).includes(s.url))}))};
})();

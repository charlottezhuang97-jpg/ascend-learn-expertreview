const $=s=>document.querySelector(s), routes=window.AscendLearningRoutes;
const tree={
 operator:['CANN 算子',[
 ['Ascend C 算子开发','Ascend C 入门 简单Vector算子开发|Ascend C 进阶 泛化Vector算子开发|Ascend C 高级 Cube 算子开发|Ascend C 高级 CV 融合算子',[2,5]],
 ['CATLASS 算子开发','CATLASS 入门|算子开发进阶|算子开发高级',[]],
 ['950 系列算子开发','CANN 技术架构|全链路性能分析|算子编程必修课|Ascend 950 性能调优',[]],
 ['Triton 算子开发','Triton 算子入门|Triton 算子进阶|Triton 算子高级',[]],
 ['算子开发调试调优',window.operatorTuning.map(c=>c.title).join('|'),[],null,window.operatorTuning]]],
 training:['深度学习',[
 ['MindSpore 框架','动态图与静态图|计算图与执行|自动微分',[4,5,7]],
 ['昇腾算力','达芬奇架构|CANN 软件栈|片上内存',[0,1,3]],
 ['分布式训练','数据并行|张量与流水线并行|混合并行',[12,13,15]],
 ['MindFormers','训练入口|YAML 配置|数据集装配',[8,9,11]]]],
 inference:['生成式 AI 与大模型',[
 ['MindIE 推理','生成式 AI 概述|提示词基础|文本生成实验',[0,6,8]],
 ['模型准备','软硬件支持|权重与精度',[0,1],'deployment'],
 ['服务部署','服务配置|请求验证',[2,3],'deployment'],
 ['性能调优','并发压测|服务验收',[4,5],'deployment']]],
 agent:['AI 应用与智能体',[
 ['RAG 应用','文档切分|向量召回|重排与引用',[0,1,2]],
 ['工具调用','工具 Schema 与执行边界',[3]],
 ['工作流编排','可恢复的状态工作流',[4]],
 ['效果评估','评估集与交付检查',[5]]]]
};
const keys=['operator','inference','agent','training'], q=new URLSearchParams(location.search);
let key=keys.includes(q.get('course'))?q.get('course'):'operator', b=0,l=-1,zoom=1;
const chart=$('.chart'),pane=$('section'),colors=['#4784ff','#33c699','#bfc4cc'],tones=['blue','green','grey'];
function choose(k,i=-1,j=-1){key=k;b=i;l=j;$('#result').replaceChildren();render()}
function resize(){
 const size=Math.max(610,Math.min(pane.clientWidth,pane.clientHeight))*zoom;
 chart.style.width=chart.style.height=size+'px';
 chart.style.top=Math.max(0,(pane.clientHeight-size)/2)+'px';
 pane.scrollTo((size-pane.clientWidth)/2,(size-pane.clientHeight)/2);
}
new ResizeObserver(resize).observe(pane);
document.querySelectorAll('.tools button').forEach((el,i)=>el.onclick=()=>{zoom=i===2?1:Math.max(.7,Math.min(2,zoom+(i?-.2:.2)));resize()});
function render(){
 const [name,groups]=tree[key],group=groups[Math.max(b,0)],course=group[3]||key;
 $('.logo').href='index.html?scene='+key+'#scenes';
 $('nav').innerHTML=['全部模块',...keys.map(k=>tree[k][0])].map((t,i)=>'<button class="'+(keys[i-1]===key?'active':'')+'">'+t+'</button>').join('');
 document.querySelectorAll('nav button').forEach((el,i)=>el.onclick=()=>i?choose(keys[i-1]):overview());
 let lines='',nodes='';
 function node(t,x,y,type,i,j,state,dim){
  const active=b===i&&l===j;
  const label=t.replace(/^(Ascend C (?:入门|进阶|高级)) /,'$1<br>');
  const ripple=type==='core' ? l<0 : type==='leaf' && active;
  nodes+='<button style="left:'+x+'%;top:'+y+'%" class="node '+type+(ripple?' ripple':'')+(active?' on':dim?' fade':'')+'" data-b="'+i+'" data-l="'+j+'"><span class="disc"><img class="'+tones[state]+'" src="assets/scene-map/'+type+'.png" alt=""></span><span class="caption">'+label+'</span></button>';
 }
 function point(a,r){return [50+Math.sin(a)*r,50-Math.cos(a)*r]}
 function line(p,v,active){lines+='<line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+v[0]+'" y2="'+v[1]+'" stroke="'+(active?'#80aaff':'#dce1e9')+'" stroke-width="'+(active ? .24 : .12)+'"/>'}
 node(name,50,50,'core',-1,-1,0,false);
 const step=Math.PI*2/groups.length;
 groups.forEach(([title,children],i)=>{
  const a=step*i,xy=point(a,17),items=children.split('|'),dim=b>=0&&b!==i;
  line([50,50],xy,!dim);node(title,...xy,'branch',i,-1,i===groups.length-2?1:i===groups.length-1?2:0,dim);
  items.forEach((t,j)=>{
   const end=point(a+step*((j+.5)/items.length-.5)*.94,42);
   line(xy,end,b===i&&(l<0||l===j));node(t,...end,'leaf',i,j,j%3===0?1:j%3===1?0:2,b<0||dim||(l>=0&&l!==j));
  });
 });
 chart.innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#00000005" stroke="#00000012" stroke-dasharray=".26 .26" stroke-width=".1"/><circle cx="50" cy="50" r="17" fill="#00000004" stroke="#00000012" stroke-width=".12"/>'+lines+'</svg>'+nodes;
 chart.querySelectorAll('button').forEach(el=>el.onclick=()=>choose(key,+el.dataset.b,+el.dataset.l));
 const items=group[1].split('|'),lesson=routes[course].lessons[group[2][Math.max(l,0)]];
 const target=lesson?'learn.html?course='+lesson.courseKey+'&unit='+lesson.id+(lesson.kind==='实践'?'&mode=ide':''):'course-preview.html?course='+course;
 const title=b<0?name:l<0?group[0]:items[l];
 $('aside').innerHTML='<div class="row"><strong>课程掌握状态图谱</strong><button id="root">全部方向</button></div><div class="scroll"><div class="box"><small>'+name+(l>=0?' / '+group[0]:'')+'</small><h2>'+title+'</h2><p>'+(b<0?'包含 '+groups.length+' 个方向，选择节点查看课程。':lesson?'推荐学习 · '+lesson.title:'关联课程 · '+routes[course].title)+'</p></div><h2>'+(b<0?'开发方向':group[0])+'</h2>'+(b<0?groups.map(g=>g[0]):items).map((t,j)=>'<button class="item '+(l===j?'on':'')+'" style="--c:'+colors[b<0?(j===groups.length-2?1:j===groups.length-1?2:0):[1,0,2][j%3]]+'">'+t+'</button>').join('')+'<h2>相关课程</h2><a class="item" href="course-preview.html?course='+course+'">'+routes[course].title+' ↗</a></div><a class="cta" href="'+(b<0?'course-preview.html?course='+course:target)+'">'+(lesson&&b>=0?'开始课程学习':'查看相关课程')+'</a>';
 if(b>=0 && group[4]){
  const courses=group[4],selected=courses[l];
  $('.box p').textContent=selected?selected.summary:'选择下方课程，查看调试与调优工具的使用方法。';
  const link=$('aside a.item');
  link.previousElementSibling.remove();
  link.remove();
  const cta=$('aside .cta');
  cta.hidden=!selected;
  if(selected){cta.href=selected.url;cta.textContent='查看课程详情 ↗'}
 }
 $('#root').onclick=()=>choose(key);
 document.querySelectorAll('aside .item:not(a)').forEach((el,j)=>el.onclick=()=>b<0?choose(key,j):choose(key,b,j));
}
function overview(){
 $('aside').innerHTML='<h2>全部模块</h2>'+keys.map(k=>'<button class="item">'+tree[k][0]+'</button>').join('');
 document.querySelectorAll('aside button').forEach((el,i)=>el.onclick=()=>choose(keys[i]));
}
$('input').oninput=e=>{
 const term=e.target.value.trim().toLowerCase(),list=$('#result');list.replaceChildren();if(!term)return;
 function add(t,k,i,j){if(!t.toLowerCase().includes(term))return;const el=document.createElement('button');el.className='item';el.textContent=t;el.onclick=()=>{choose(k,i,j);$('input').value=''};list.append(el)}
 keys.forEach(k=>{add(tree[k][0],k);tree[k][1].forEach(([t,c],i)=>{add(t,k,i);c.split('|').forEach((v,j)=>add(v,k,i,j))})});
 if(!list.children.length)list.textContent='未找到对应节点';
};
render();

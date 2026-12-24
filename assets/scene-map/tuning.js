// https://www.hiascend.com/edu/courses — 算子开发调试调优
window.operatorTuning = [
  {title:'MindStudio实战精讲-算子调试工具',id:'2046763915643473921',level:'初级',hours:'0.7',people:159,summary:'了解 msSanitizer 和 msDebug 的使用场景，学习如何定位算子运行中的错误。'},
  {title:'MindStudio实战精讲-算子调优工具',id:'2046475214141014018',level:'初级',hours:'0.8',people:121,summary:'使用 msOpProf 分析算子性能，结合实际案例识别瓶颈并验证优化效果。'},
  {title:'GEMM类算子调优',id:'1925473416036966402',level:'中级',hours:'1.2',people:489,certificate:true,summary:'以通用矩阵乘法（GEMM）为例，学习在昇腾 NPU 上优化算子性能的实操技巧。'}
].map(c=>({...c,url:'https://www.hiascend.com/developer/courses/detail/'+c.id}));

/* Each lecture frame owns one matching, verbatim explanation board. */
(() => {
  if (new URLSearchParams(location.search).get('course') !== 'operator') return;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const topic = {
    id: 'ai-core-parallel-architecture',
    title: 'AI Core内部并行计算架构抽象',
    columns: [
      { heading: '异步指令流', text: 'Scalar计算单元读取指令序列，并把向量计算、矩阵计算、数据搬运指令发射给对应单元的指令队列，向量计算单元、矩阵计算单元、数据搬运单元异步的并行执行接收到的指令' },
      { heading: '同步信号流', text: '指令间可能会存在依赖关系，为了保证不同指令队列间的指令按照正确的逻辑关系执行，Scalar计算单元也会给对应单元下发同步指令' },
      { heading: '计算数据流', text: 'DMA搬入单元把数据搬运到Local Memory，Vector/Cube计算单元完成数据计算，并把计算结果写回Local Memory，DMA搬出单元把处理好的数据搬运回Global Memory' }
    ],
    figure: 'assets/images/operator-theory/ai-core-parallel-diagram.svg?v=3',
    figureAlt: 'AI Core内部并行计算架构抽象示意图'
  };
  window.OperatorBoardFrames = Object.assign(window.OperatorBoardFrames || {}, { 1: topic });
  window.OperatorThreeBoard = {
    hasPage(page) { return !!window.OperatorBoardFrames[page]; },
    markup(page) {
      const data = window.OperatorBoardFrames[page];
      if (!data) return null;
      return `<div class="expert-board-copy iv-board-selectable board-three operator-frame-board" data-operator-frame="${data.id}"><h2 data-type-text="${escape(data.title)}" aria-label="${escape(data.title)}"></h2><div class="board-three-columns">${data.columns.map(column => `<section class="board-three-column"><h3 data-type-text="${escape(column.heading)}" aria-label="${escape(column.heading)}"></h3><p data-type-text="${escape(column.text)}" aria-label="${escape(column.text)}"></p></section>`).join('')}</div><figure class="operator-frame-figure" hidden>${window.LearningBoardMedia.markup('operator',page,data.figure,data.figureAlt)}</figure></div>`;
    },
    render(roots, page, isCurrent) {
      const sets = roots.map(root => [...root.querySelectorAll('[data-type-text]')]);
      const reveal = () => roots.forEach(root => root.querySelectorAll('.operator-frame-figure').forEach(figure => figure.hidden = false));
      const fill = () => { sets.forEach(set => set.forEach(el => el.textContent = el.dataset.typeText)); reveal(); };
      if (!this.hasPage(page)) return;
      if (document.body.dataset.fixedView !== 'board' || matchMedia('(prefers-reduced-motion: reduce)').matches) { fill(); return; }
      (async () => {
        for (let i = 0; i < sets[0].length; i++) {
          const text = Array.from(sets[0][i].dataset.typeText);
          for (let n = 1; n <= text.length; n++) {
            if (!isCurrent()) return;
            sets.forEach(set => { if (set[i]) set[i].textContent = text.slice(0, n).join(''); });
            await new Promise(done => setTimeout(done, 12));
          }
        }
        if (isCurrent()) reveal();
      })();
    }
  };
})();

// Demo balances in card-hours. No allocation is sent to a service.
function mountNpuQuota(host) {
  const balances = [
    {model:'A2', capacity:720, used:420},
    {model:'A3', capacity:720, used:240}
  ];
  const environment = host.closest('.ex-surface')?.querySelector('.ex-environment b');
  host.classList.add('npu-quota');
  host.setAttribute('role','group');
  host.setAttribute('aria-label','选择实验算力卡');
  for (const {model, capacity, used} of balances) {
    const remaining = capacity - used;
    const card = document.createElement('button');
    card.type = 'button';
    card.setAttribute('aria-pressed', String(model === 'A3'));
    card.innerHTML = `
      <span class="npu-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="3"/><rect x="8.5" y="8.5" width="7" height="7" rx="1"/>
        <path d="M8 2v2m4-2v2m4-2v2M8 20v2m4-2v2m4-2v2M2 8h2m-2 4h2m-2 4h2M20 8h2m-2 4h2m-2 4h2"/>
      </svg>昇腾 ${model} 算力卡<span class="npu-radio" aria-hidden="true"></span></span>
      <span class="npu-values"><span>可用 <b>${remaining}</b> / ${capacity} 卡时</span><span>已用 ${used} 卡时</span></span>
      <span class="npu-meter" aria-hidden="true"><span style="width:${100*remaining/capacity}%"></span></span>`;
    card.onclick = () => {
      for (const item of host.children) item.setAttribute('aria-pressed', String(item === card));
      if (environment) environment.textContent = 'NPU ' + model;
    };
    host.append(card);
  }
}

if (new URLSearchParams(location.search).get('course') === 'mindie') {
  const lab = document.querySelector('.ex-start-page .ex-recommended-lab');
  if (lab && !document.currentScript.hasAttribute('data-full-start')) {
    const resources = document.createElement('section');
    resources.innerHTML = '<h3>实验资源申请</h3><div data-npu-quota></div>';
    lab.append(resources);
    mountNpuQuota(resources.lastElementChild);
  }
}

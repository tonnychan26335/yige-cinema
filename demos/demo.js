'use strict';
document.querySelectorAll('[data-filter-group]').forEach(group=>{
  const target = document.getElementById(group.dataset.filterGroup);
  if (!target) return;
  group.addEventListener('click',event=>{
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    const key = button.dataset.filter;
    group.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed', b === button));
    [...target.children].forEach(item=>item.hidden = key !== 'all' && item.dataset.kind !== key);
  });
});
const demoBody = document.body;
const result = document.querySelector('#demo-status');
let added = 0;
document.addEventListener('click',event=>{
  const button = event.target.closest('[data-add],[data-theme],[data-finish],[data-reserve]');
  if (!button) return;
  if (button.dataset.add) {
    added++;
    result.textContent = '体验清单已有 ' + added + ' 件。最近加入' + button.dataset.add + '。';
  }
  if (button.dataset.theme) demoBody.dataset.theme = button.dataset.theme;
  if (button.dataset.finish) {
    demoBody.dataset.finish = button.dataset.finish;
    result.textContent = button.dataset.finish === 'warm' ? '当前预览 暖银' : '当前预览 雾蓝';
  }
  if (button.dataset.reserve) {
    button.disabled = true;
    result.textContent = '报名流程已演示。此页只展示操作效果。';
  }
  if (button.hasAttribute('aria-pressed')) {
    button.parentElement.querySelectorAll('button[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed', b === button));
  }
});

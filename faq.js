const faq = document.querySelector('#faq');
const tabList = faq.querySelector('.faq-tabs');
const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

function selectTab(selectedIndex) {
  tabList.style.setProperty('--faq-tab-index', selectedIndex);
  tabs.forEach((tab, index) => {
    const active = index === selectedIndex;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[index].hidden = !active;
  });
}

tabList.addEventListener('click', event => {
  const index = tabs.indexOf(event.target);
  if (index >= 0) selectTab(index);
});

tabList.addEventListener('keydown', event => {
  const index = tabs.indexOf(event.target);
  if (index < 0) return;

  let next;
  switch (event.key) {
    case 'ArrowLeft': next = (index - 1 + tabs.length) % tabs.length; break;
    case 'ArrowRight': next = (index + 1) % tabs.length; break;
    case 'Home': next = 0; break;
    case 'End': next = tabs.length - 1; break;
    default: return;
  }

  event.preventDefault();
  selectTab(next);
  tabs[next].focus();
});

selectTab(0);
faq.dataset.ready = '';
tabList.hidden = false;

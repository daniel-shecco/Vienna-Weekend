  const chips = document.querySelectorAll('.chip');
  const events = document.querySelectorAll('.event');
  const tabs = [...document.querySelectorAll('.tab')];
  const sections = document.querySelectorAll('section.day');
  const bar = document.querySelector('.bar');
  let day = 'saturday';

  const label = n => n + (n === 1 ? ' event' : ' events');

  function render() {
    sections.forEach(sec => {
      const n = sec.querySelectorAll('.event:not([hidden])').length;
      sec.querySelector('.count').textContent = label(n);
      const tab = tabs.find(t => t.dataset.day === sec.dataset.day);
      if (tab) tab.querySelector('.n').textContent = n;
      // With tabs, show only the chosen day; without them, hide days the filter empties.
      sec.hidden = tabs.length ? sec.dataset.day !== day : n === 0;
      let none = sec.querySelector('.none');
      if (n === 0 && sec.querySelector('.event')) {
        if (!none) {
          none = document.createElement('p');
          none.className = 'empty none';
          none.textContent = 'No events match this filter on this day.';
          sec.appendChild(none);
        }
      } else if (none) none.remove();
    });
  }

  function choose(tab, focus) {
    day = tab.dataset.day;
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) tab.focus();
    render();
    // Keep the tabs in view instead of leaving the reader halfway down the old list.
    const main = document.querySelector('main');
    if (bar && main && bar.getBoundingClientRect().top <= 0) {
      window.scrollTo({ top: window.scrollY + main.getBoundingClientRect().top - bar.offsetHeight });
    }
  }

  if (tabs.length) {
    document.querySelector('.tabs').hidden = false;
    // On a Sunday (Vienna time) open on Sunday.
    const today = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'Europe/Vienna' }).format(new Date()).toLowerCase();
    if (tabs.some(t => t.dataset.day === today)) day = today;
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => choose(tab));
      tab.addEventListener('keydown', e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        choose(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true);
      });
    });
    choose(tabs.find(t => t.dataset.day === day));
  }

  chips.forEach(chip => chip.addEventListener('click', () => {
    const f = chip.dataset.filter;
    chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    events.forEach(ev => { ev.hidden = f !== 'all' && !ev.dataset.cats.split(' ').includes(f); });
    render();
  }));

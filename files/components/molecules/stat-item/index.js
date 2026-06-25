// One tile in the dashboard's summary row. Shows either a delta (up/down
// %) or an avatar stack below the value, not both.
(function () {

  const tplCache = window.preloadTemplate('components/molecules/stat-item/index.html');

  function cloneOrFallback() {
    const tpl = tplCache.get();
    if (tpl) return tpl.content.firstElementChild.cloneNode(true);
    const div = document.createElement('div');
    const icon = document.createElement('div'); icon.className = 'stat-item-icon';
    const body = document.createElement('div'); body.className = 'stat-item-body';
    body.appendChild(Object.assign(document.createElement('div'), { className: 'stat-item-label' }));
    body.appendChild(Object.assign(document.createElement('div'), { className: 'stat-item-value' }));
    body.appendChild(Object.assign(document.createElement('div'), { className: 'stat-item-delta' }));
    body.appendChild(Object.assign(document.createElement('div'), { className: 'stat-item-avatars' }));
    div.appendChild(icon); div.appendChild(body);
    return div;
  }

  function StatItem(props) {
    props = props || {};
    const tone = props.tone || 'success';

    const el = cloneOrFallback();
    el.className = 'stat-item';

    const iconSlot = el.querySelector('.stat-item-icon');
    iconSlot.className = 'stat-item-icon stat-item-icon-' + tone;
    iconSlot.appendChild(window.Atoms.Icon({ name: props.icon, size: 22 }));

    el.querySelector('.stat-item-label').textContent = props.label || '';
    el.querySelector('.stat-item-value').textContent = props.value || '';

    const deltaSlot = el.querySelector('.stat-item-delta');
    const avatarsSlot = el.querySelector('.stat-item-avatars');

    if (props.delta) {
      deltaSlot.className = 'stat-item-delta stat-item-delta-' + props.delta.direction;
      window.Security.clearEl(deltaSlot);
      deltaSlot.appendChild(window.Atoms.Icon({ name: props.delta.direction === 'down' ? 'trendDown' : 'trendUp', size: 12 }));
      const value = document.createElement('strong');
      value.textContent = props.delta.value;
      deltaSlot.appendChild(value);
      deltaSlot.appendChild(document.createTextNode(' ' + props.delta.suffix));
      avatarsSlot.style.display = 'none';
    } else if (props.avatars) {
      deltaSlot.style.display = 'none';
      window.Security.clearEl(avatarsSlot);
      props.avatars.forEach(name => avatarsSlot.appendChild(window.Atoms.Avatar({ name, size: 26, className: 'stat-item-avatar' })));
    } else {
      deltaSlot.style.display = 'none';
      avatarsSlot.style.display = 'none';
    }

    return el;
  }

  window.Molecules = window.Molecules || {};
  window.Molecules.StatItem = StatItem;
  console.log('[molecules/stat-item] ready');
})();

(function () {

  const tplCache = window.preloadTemplate('components/molecules/toast/index.html');

  function cloneOrFallback() {
    const tpl = tplCache.get();
    if (tpl) return tpl.content.firstElementChild.cloneNode(true);
    const div = document.createElement('div');
    div.setAttribute('role', 'status');
    const message = document.createElement('span'); message.className = 'toast-message';
    div.appendChild(message);
    return div;
  }

  function Toast(props) {
    props = props || {};
    const tone = props.tone || 'info';

    const el = cloneOrFallback();
    el.className = 'toast toast-' + tone;
    el.querySelector('.toast-message').textContent = props.message || '';

    const icon = window.Atoms.Icon({ name: tone === 'danger' ? 'warning' : 'check', size: 14 });
    el.insertBefore(icon, el.firstChild);

    if (props.onDismiss) {
      const dismiss = document.createElement('button');
      dismiss.className = 'toast-dismiss';
      dismiss.setAttribute('aria-label', 'Dismiss');
      dismiss.appendChild(window.Atoms.Icon({ name: 'close', size: 12 }));
      dismiss.addEventListener('click', props.onDismiss);
      el.appendChild(dismiss);
    }

    return el;
  }

  window.Molecules = window.Molecules || {};
  window.Molecules.Toast = Toast;
  console.log('[molecules/toast] ready');
})();

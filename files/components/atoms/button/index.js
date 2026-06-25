(function () {

  const tplCache = window.preloadTemplate('components/atoms/button/index.html');

  function cloneOrFallback() {
    const tpl = tplCache.get();
    return tpl ? tpl.content.firstElementChild.cloneNode(true) : document.createElement('button');
  }

  function Button(props, children) {
    props = props || {};
    const variant = props.variant || 'primary';
    const classes = ['btn', 'btn-' + variant];
    if (props.size) classes.push('btn-' + props.size);
    if (props.className) classes.push(props.className);

    const el = cloneOrFallback();
    el.className = classes.join(' ');
    el.type = props.type || 'button';

    if (props.disabled) el.setAttribute('disabled', '');
    if (props.title) el.title = props.title;
    if (props.testId) el.setAttribute('data-testid', props.testId);
    if (props.onClick && !props.disabled) el.addEventListener('click', props.onClick);

    (children || []).forEach(c => {
      el.appendChild(typeof c === 'object' && c !== null ? c : document.createTextNode(String(c ?? '')));
    });

    return el;
  }

  window.Atoms = window.Atoms || {};
  window.Atoms.Button = Button;
  console.log('[atoms/button] ready');
})();

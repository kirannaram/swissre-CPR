// Wraps Google's Material Icons font. The font uses ligatures, so we just
// need the text content to be the icon's name (e.g. "search") and the font
// takes care of drawing it. Mapping below keeps the names we use in the
// app decoupled from Material's actual icon names.
(function () {

  const LIGATURES = {
    dashboard: 'dashboard', product: 'category', customers: 'people', income: 'trending_up',
    promote: 'campaign', help: 'help_outline', search: 'search', chevronLeft: 'chevron_left',
    chevronRight: 'chevron_right', chevronDown: 'expand_more', edit: 'edit', delete: 'delete', assign: 'person_add',
    split: 'call_split', merge: 'call_merge', comment: 'comment', close: 'close',
    menu: 'menu', sort: 'swap_vert', warning: 'warning', check: 'check',
    members: 'group', monitor: 'desktop_windows', trendUp: 'arrow_upward', trendDown: 'arrow_downward',
  };

  const tplCache = window.preloadTemplate('components/atoms/icon/index.html');

  function cloneOrFallback() {
    const tpl = tplCache.get();
    if (tpl) return tpl.content.firstElementChild.cloneNode(true);
    const el = document.createElement('span');
    el.setAttribute('aria-hidden', 'true');
    return el;
  }

  function Icon(props) {
    props = props || {};
    const size = props.size || 16;
    const ligature = LIGATURES[props.name] || 'help_outline';

    const el = cloneOrFallback();
    el.className = 'icon material-icons' + (props.className ? ' ' + props.className : '');
    el.style.fontSize = size + 'px';
    el.textContent = ligature;

    return el;
  }

  window.Atoms = window.Atoms || {};
  window.Atoms.Icon = Icon;
  window.Atoms.ICON_NAMES = Object.keys(LIGATURES);
  console.log('[atoms/icon] ready');
})();

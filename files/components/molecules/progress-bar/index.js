(function () {

  const tplCache = window.preloadTemplate('components/molecules/progress-bar/index.html');

  function cloneOrFallback() {
    const tpl = tplCache.get();
    if (tpl) return tpl.content.firstElementChild.cloneNode(true);
    const div = document.createElement('div');
    const label = document.createElement('div'); label.className = 'progress-label';
    const track = document.createElement('div'); track.className = 'progress-track';
    const fill = document.createElement('div'); fill.className = 'progress-fill';
    const percent = document.createElement('div'); percent.className = 'progress-percent';
    track.appendChild(fill);
    div.appendChild(label); div.appendChild(track); div.appendChild(percent);
    return div;
  }

  function ProgressBar(props) {
    props = props || {};
    const percent = Math.max(0, Math.min(100, props.percent || 0));

    const el = cloneOrFallback();
    el.className = 'progress-bar' + (props.className ? ' ' + props.className : '');

    const label = el.querySelector('.progress-label');
    if (props.label) { label.textContent = props.label; label.style.display = ''; }
    else { label.textContent = ''; label.style.display = 'none'; }

    el.querySelector('.progress-fill').style.width = percent + '%';
    el.querySelector('.progress-percent').textContent = Math.round(percent) + '%';

    return el;
  }

  window.Molecules = window.Molecules || {};
  window.Molecules.ProgressBar = ProgressBar;
  console.log('[molecules/progress-bar] ready');
})();

// Main claims list view. Generates the 20k mock dataset on mount and
// lazy-loads the grid + its dependencies. Header search hooks into the
// grid via Memo.store so they don't need to know about each other.
(function () {

  const TEMPLATE_URL = 'components/pages/claims-dashboard/index.html';

  class ClaimsDashboardView {
    async mount(container) {
      this._root = container;
      window.AppNav && window.AppNav.setActiveView && window.AppNav.setActiveView('dashboard');

      await window.loadScriptsInOrder([
        'components/shared/claims-data.js',
        'components/shared/virtual-list.js',
        'components/molecules/stat-item/index.js',
        'components/organisms/data-grid/index.js',
      ]);

      const tpl = await window.loadHTMLTemplate(TEMPLATE_URL);
      if (!tpl) {
        console.warn('[claims-dashboard] failed to load template:', TEMPLATE_URL);
        return;
      }

      container.appendChild(tpl.content.cloneNode(true));

      this._data = window.ClaimsData.generateClaims(20000);
      this._renderStats(container.querySelector('.dashboard-view .stats-card'));
      const gridMount = container.querySelector('.dashboard-view .grid-mount');

      this._grid = new window.Organisms.DataGrid();
      await this._grid.mount(gridMount, {
        data: this._data,
        rowHeight: 48,
        viewportHeight: 560,
        actions: {
          onOpen: (claim) => this._onOpen(claim),
        },
      });

      this._unsubQuery = window.Memo.store(window.AppStore, s => s.searchQuery)(
        (query) => this._grid.setQuery(query),
      );
    }

    // summary card above the grid - deltas are just illustrative since
    // we don't have historical data to compute real month-over-month %
    _renderStats(mount) {
      if (!mount) return;
      const total = this._data.length;
      const members = this._data.filter(c => c.status !== 'Denied' && c.status !== 'Closed').length;
      const onlineAdjusters = window.ClaimsData.ADJUSTERS.slice(0, 4);

      mount.appendChild(window.Molecules.StatItem({
        icon: 'customers', tone: 'success', label: 'Total Customers',
        value: total.toLocaleString(), delta: { direction: 'up', value: '16%', suffix: 'this month' },
      }));
      mount.appendChild(this._statDivider());
      mount.appendChild(window.Molecules.StatItem({
        icon: 'members', tone: 'success', label: 'Members',
        value: members.toLocaleString(), delta: { direction: 'down', value: '1%', suffix: 'this month' },
      }));
      mount.appendChild(this._statDivider());
      mount.appendChild(window.Molecules.StatItem({
        icon: 'monitor', tone: 'success', label: 'Active Now',
        value: Math.round(total / 100).toLocaleString(), avatars: onlineAdjusters,
      }));
    }

    _statDivider() {
      const div = document.createElement('div');
      div.className = 'stats-card-divider';
      return div;
    }

    _onOpen(claim) {
      window.AppStore.setState(() => ({ selectedClaimId: claim.id }));
      window.loadView('claim-documents');
    }

    destroy() {
      this._unsubQuery && this._unsubQuery();
      this._grid && this._grid.destroy();
    }
  }

  window.__views = window.__views || {};
  window.__views['dashboard'] = ClaimsDashboardView;
  console.log('[pages/claims-dashboard] registered');
})();

(function () {

  window.AppManifest = {

    // sidebar owns the real nav item list, this is just the fallback
    // default view for view-loader
    nav: [
      { view: 'dashboard', label: 'Dashboard' },
    ],

    views: {
      dashboard: 'components/pages/claims-dashboard/index.js',
      'claim-documents': 'components/pages/document-workspace/index.js',
    },

    // for reference - shell organisms load statically in index.html,
    // page-specific ones get lazy-loaded by the page itself
    components: {
      AppShell: 'components/nav/nav.js',
      SidebarNav: 'components/organisms/sidebar-nav/index.js',
      AppHeader: 'components/organisms/app-header/index.js',
      DataGrid: 'components/organisms/data-grid/index.js',
      DocumentViewer: 'components/organisms/document-viewer/index.js',
      CommentPanel: 'components/organisms/comment-panel/index.js',
    },

    templates: {
      dashboard: 'components/pages/claims-dashboard/index.html',
      'claim-documents': 'components/pages/document-workspace/index.html',
    },

    styles: [
      'components/atoms/button/index.css',
      'components/atoms/badge/index.css',
      'components/atoms/avatar/index.css',
      'components/atoms/icon/index.css',
      'components/molecules/search-input/index.css',
      'components/molecules/stat-item/index.css',
      'components/molecules/progress-bar/index.css',
      'components/molecules/toast/index.css',
      'components/molecules/role-switcher/index.css',
      'components/molecules/sortable-header/index.css',
      'components/organisms/sidebar-nav/index.css',
      'components/organisms/app-header/index.css',
      'components/organisms/data-grid/index.css',
      'components/organisms/document-viewer/index.css',
      'components/organisms/comment-panel/index.css',
      'components/pages/claims-dashboard/index.css',
      'components/pages/document-workspace/index.css',
    ],

  };

  console.log('[manifest.js] ready');
})();

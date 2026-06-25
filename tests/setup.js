global.AppManifest = {
  nav: [{ view: 'dashboard', label: 'Dashboard' }],
  views: {
    dashboard: 'components/pages/claims-dashboard/index.js',
    'claim-documents': 'components/pages/document-workspace/index.js',
  },
  templates: {},
  styles: [],
};

global.AppStore = {};
global.loadHTMLTemplate = jest.fn().mockResolvedValue(null);

if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = function () {};
}

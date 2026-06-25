// Generates the mock claims dataset and does sort/filter over it in memory.
// For 20k rows this is fine client-side - a real backend would obviously
// paginate this instead.
(function () {

  const TYPES = ['Auto', 'Property', 'Health', 'Liability', 'Workers Comp'];
  const CHANNELS = ['Email', 'SFTP', 'Portal', 'Fax', 'Phone'];
  const STATUSES = ['New', 'In Review', 'Pending Info', 'Approved', 'Denied', 'Closed'];
  const ADJUSTERS = ['J. Cooper', 'F. Miles', 'R. Richards', 'M. McKinney', 'J. Bell', 'K. Murphy'];
  const COMPANIES = ['Microsoft', 'Google', 'Adobe', 'Tesla', 'Yahoo', 'Facebook'];
  const COUNTRIES = ['United States', 'Kiribati', 'Israel', 'Iran', 'Réunion', 'Curaçao', 'Brazil', 'Åland Islands'];

  function pick(arr, i) { return arr[i % arr.length]; }

  function generateClaims(count) {
    count = count || 20000;
    const out = new Array(count);
    const start = Date.UTC(2024, 0, 1);
    for (let i = 0; i < count; i++) {
      const company = pick(COMPANIES, i * 11 + 4);
      out[i] = {
        id: 'CLM-' + (100000 + i),
        claimant: 'Claimant ' + (i + 1),
        company,
        phone: '(' + (200 + (i % 700)) + ') 555-' + String(1000 + (i % 9000)).slice(-4),
        email: 'claimant' + (i + 1) + '@' + company.toLowerCase() + '.com',
        country: pick(COUNTRIES, i * 13 + 6),
        policyNumber: 'POL-' + (900000 + i),
        type: pick(TYPES, i),
        channel: pick(CHANNELS, i * 3 + 1),
        amount: Math.round(((i * 37) % 50000) + 250),
        status: pick(STATUSES, i * 7 + 2),
        assignedTo: pick(ADJUSTERS, i * 5 + 3),
        dateSubmitted: new Date(start + i * 86400000).toISOString().slice(0, 10),
      };
    }
    return out;
  }

  function sortClaims(data, key, dir) {
    const sign = dir === 'desc' ? -1 : 1;
    return data.slice().sort((a, b) => {
      const av = a[key], bv = b[key];
      if (av === bv) return 0;
      return av > bv ? sign : -sign;
    });
  }

  function filterClaims(data, opts) {
    opts = opts || {};
    const query = (opts.query || '').trim().toLowerCase();
    const status = opts.status || '';
    return data.filter(c => {
      if (status && c.status !== status) return false;
      if (!query) return true;
      return (
        c.claimant.toLowerCase().includes(query) ||
        c.company.toLowerCase().includes(query) ||
        c.phone.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query) ||
        c.country.toLowerCase().includes(query) ||
        c.id.toLowerCase().includes(query) ||
        c.policyNumber.toLowerCase().includes(query)
      );
    });
  }

  window.ClaimsData = { generateClaims, sortClaims, filterClaims, TYPES, CHANNELS, STATUSES, ADJUSTERS, COMPANIES, COUNTRIES };
  console.log('[claims-data.js] ready');
})();

require('./claims-data.js');
const ClaimsData = global.ClaimsData;

describe('generateClaims', () => {
  it('defaults to 20000 records', () => {
    expect(ClaimsData.generateClaims().length).toBe(20000);
  });

  it('generates the requested count with the expected shape', () => {
    const claims = ClaimsData.generateClaims(5);
    expect(claims.length).toBe(5);
    claims.forEach(c => {
      expect(c).toEqual(expect.objectContaining({
        id: expect.stringMatching(/^CLM-/),
        claimant: expect.any(String),
        company: expect.any(String),
        phone: expect.stringMatching(/^\(\d{3}\) 555-\d{4}$/),
        email: expect.stringMatching(/^claimant\d+@.+\..+$/),
        country: expect.any(String),
        policyNumber: expect.stringMatching(/^POL-/),
        type: expect.any(String),
        channel: expect.any(String),
        amount: expect.any(Number),
        status: expect.any(String),
        assignedTo: expect.any(String),
        dateSubmitted: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      }));
    });
  });

  it('produces unique ids', () => {
    const claims = ClaimsData.generateClaims(500);
    const ids = new Set(claims.map(c => c.id));
    expect(ids.size).toBe(500);
  });
});

describe('sortClaims', () => {
  const data = [
    { id: 'a', amount: 300 },
    { id: 'b', amount: 100 },
    { id: 'c', amount: 200 },
  ];

  it('sorts ascending by default', () => {
    expect(ClaimsData.sortClaims(data, 'amount', 'asc').map(c => c.id)).toEqual(['b', 'c', 'a']);
  });

  it('sorts descending', () => {
    expect(ClaimsData.sortClaims(data, 'amount', 'desc').map(c => c.id)).toEqual(['a', 'c', 'b']);
  });

  it('does not mutate the input array', () => {
    const copy = data.slice();
    ClaimsData.sortClaims(data, 'amount', 'desc');
    expect(data).toEqual(copy);
  });
});

describe('filterClaims', () => {
  const data = [
    { id: 'CLM-1', claimant: 'Jane Cooper', company: 'Microsoft', phone: '(225) 555-0118', email: 'jane@microsoft.com', country: 'United States', policyNumber: 'POL-1', status: 'New' },
    { id: 'CLM-2', claimant: 'Floyd Miles', company: 'Yahoo', phone: '(205) 555-0100', email: 'floyd@yahoo.com', country: 'Kiribati', policyNumber: 'POL-2', status: 'Approved' },
    { id: 'CLM-3', claimant: 'Ronald Richards', company: 'Adobe', phone: '(302) 555-0107', email: 'ronald@adobe.com', country: 'Israel', policyNumber: 'POL-3', status: 'New' },
  ];

  it('returns all records when no filters given', () => {
    expect(ClaimsData.filterClaims(data).length).toBe(3);
  });

  it('filters by free-text query against claimant/company/phone/email/country/id/policy', () => {
    expect(ClaimsData.filterClaims(data, { query: 'cooper' }).map(c => c.id)).toEqual(['CLM-1']);
    expect(ClaimsData.filterClaims(data, { query: 'POL-2' }).map(c => c.id)).toEqual(['CLM-2']);
    expect(ClaimsData.filterClaims(data, { query: 'adobe' }).map(c => c.id)).toEqual(['CLM-3']);
    expect(ClaimsData.filterClaims(data, { query: 'floyd@yahoo.com' }).map(c => c.id)).toEqual(['CLM-2']);
    expect(ClaimsData.filterClaims(data, { query: '555-0118' }).map(c => c.id)).toEqual(['CLM-1']);
    expect(ClaimsData.filterClaims(data, { query: 'israel' }).map(c => c.id)).toEqual(['CLM-3']);
  });

  it('filters by status', () => {
    expect(ClaimsData.filterClaims(data, { status: 'New' }).map(c => c.id)).toEqual(['CLM-1', 'CLM-3']);
  });

  it('combines query and status', () => {
    expect(ClaimsData.filterClaims(data, { query: 'richards', status: 'New' }).map(c => c.id)).toEqual(['CLM-3']);
    expect(ClaimsData.filterClaims(data, { query: 'richards', status: 'Approved' })).toEqual([]);
  });
});

// Forward only this campaign's public codes, never arbitrary query data.
(() => {
  const params = new URLSearchParams(location.search);
  const source = params.get('utm_source');
  if (!/^resource_(0[1-9]|1[0-9]|2[0-5])$/.test(source || '') ||
      params.get('utm_campaign') !== 'funding_check_202612') return;
  for (const a of document.querySelectorAll('section a[href]')) {
    const url = new URL(a.href);
    if (url.origin !== 'https://www.fsidigital.ca' ||
        !['/calculator', '/products/funding-match-report'].includes(url.pathname)) continue;
    url.searchParams.set('utm_content', url.searchParams.get('utm_source'));
    url.searchParams.set('utm_source', source);
    a.href = url.href;
  }
})();

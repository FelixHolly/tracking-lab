// The news site and the shop each load this file with one script tag. It needs no cookie of
// the tracker's own: the number travels inside the link, from one site to the next.
(() => {
  const tracker = new URL(document.currentScript.src).origin;
  const address = new URLSearchParams(location.search);
  const run = address.get('run');
  if (!run) {
    return;
  }

  const report = (values) => {
    const query = new URLSearchParams({ run, ...values });
    new Image().src = `${tracker}/link-decoration/seen.gif?${query}`;
  };

  // Arrived through a decorated link: read the numbers from the address and report them.
  const known = address.get('fbclid');
  const unknown = address.get('visit_ref');
  if (known || unknown) {
    report({ known: known ?? '', unknown: unknown ?? '' });
    return;
  }

  // No number in the address: keep one in a cookie that belongs to this site, not to the tracker.
  const kept = document.cookie.match(/(?:^|; )visit_id=([A-Za-z0-9_-]{22})/);
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const fresh = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const id = kept ? kept[1] : fresh;
  document.cookie = `visit_id=${id}; Max-Age=3600; Path=${location.pathname.split(';')[0]}; Secure; SameSite=Lax`;

  // Write the number into every link that leaves this site, once under a name that
  // blocklists know and once under a name nobody has seen before.
  for (const link of document.links) {
    if (link.host !== location.host) {
      const target = new URL(link.href);
      target.searchParams.set('fbclid', id);
      target.searchParams.set('visit_ref', id);
      link.href = target.href;
    }
  }
  report({ sent: id });
})();

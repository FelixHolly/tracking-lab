// The news site and the shop each load this file with one script tag. It belongs to the
// tracker, and so does the cookie: the browser attaches it to requests sent to the tracker.
(() => {
  const tracker = new URL(document.currentScript.src).origin;
  const run = new URLSearchParams(location.search).get('run') ?? '';

  const report = (count) =>
    new Promise((done) => {
      const image = new Image();
      image.onload = image.onerror = done;
      image.src = `${tracker}/third-party-cookie/seen.gif?run=${encodeURIComponent(run)}&n=${count}`;
    });

  // The first answer may set the cookie. Only a second request shows whether the browser kept it.
  report(1).then(() => report(2));
})();

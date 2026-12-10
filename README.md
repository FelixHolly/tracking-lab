# Tracking Lab

A website that lets you watch web tracking happen to your own browser.

Most people have heard that websites track them. Few have seen it. Tracking Lab runs the
techniques on the visitor, one at a time, each behind its own button. After every run it shows
what was learned, the code that did it, who uses the technique and how to defend against it.
Everything found is collected in a "dossier" that fills up as the visitor goes along.

The site is written for people who are not developers. The repository is written for people
who are: the code a visitor is shown on the site is the code in this repository, file for file.

## What is in it today

Eight experiments in three parts:

| Step | Experiment                            | Technique                      | State |
| ---- | ------------------------------------- | ------------------------------ | ----- |
| 1    | What you send before anything happens | IP address and request headers | built |
| 2    | A number with your name on it         | First-party cookie and storage | built |
| 3    | One invisible image                   | Tracking pixel                 | built |
| 4    | Followed from site to site            | Third-party cookie             | built |
| 5    | The same trip without that cookie     | Link decoration                | built |
| 6    | An identifier without a cookie        | ETag tracking                  | built |
| 7    | The cookie that comes back            | Cookie respawning              | built |
| 8    | Nothing stored at all                 | Canvas fingerprint             | built |

The site is available in English and German.

Next to the experiments there is an about page with the rules below, and a privacy page. The
privacy page lists what every button does, built from the same lines the button itself shows,
so the two cannot drift apart (`apps/frontend-e2e/src/site-pages.spec.ts`).

## A tracking demo must not track

The site holds itself to nine rules. Each one is enforced by a test, so breaking a rule fails
the pipeline.

| #   | Rule                                                                                                           | Proven by                                                                                                                                                     |
| --- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Before a button is pressed, a page sets no cookie, stores nothing and calls no API.                            | `apps/frontend-e2e/src/privacy/before-any-press.spec.ts`                                                                                                      |
| 2   | A button press does only what the box next to the button says. A second button has its own box.                | `experiment-runner.spec.ts` in the front end, `apps/frontend-e2e/src/etag.spec.ts`, `home.spec.ts`, `canvas-fingerprint.spec.ts`, `cookie-respawning.spec.ts` |
| 3   | Nothing about visitors is written to disk: no database, no access log, no request data in application logs.    | `apps/frontend-e2e/src/privacy/logs.spec.ts`                                                                                                                  |
| 4   | In server memory, anything that came from a visitor is held only as a keyed hash. The key is random per start. | `StorableTypesTest`, `KeyedHasherTest`                                                                                                                        |
| 5   | Every server record is deleted at most 60 minutes after it was created. Later visits do not extend it.         | `ExpiringStoreTest`, `RunStoreTest`, `CanvasFingerprintServiceTest`, and the cookie lifetime checks in the browser tests of each step                         |
| 6   | No visitor data goes to anyone else: no analytics, no CDN, no hosted fonts, no lookup services.                | `apps/frontend-e2e/src/fixtures.ts` fails every test in which a request leaves the four hostnames                                                             |
| 7   | "Forget everything" deletes the server records at once and clears what the experiments stored in the browser.  | `apps/frontend-e2e/src/dossier.spec.ts`, `third-party-cookie.spec.ts`, `cookie-respawning.spec.ts`, `canvas-fingerprint.spec.ts`, `forget.spec.ts`            |
| 8   | The code shown is the code that ran. It is read from the source files at build time.                           | `apps/frontend-e2e/src/shown-code.spec.ts`, `tools/shown-code/shown-code.test.mjs`                                                                            |
| 9   | The demo hostnames (a news site, a shop, a tracker) do nothing unless a visitor started a run in the lab.      | `apps/frontend-e2e/src/privacy/demo-hosts.spec.ts`, `third-party-cookie.spec.ts`, `PublisherControllersTest`                                                  |

Accessibility is tested the same way: `apps/frontend-e2e/src/accessibility.spec.ts` runs AXE
against every page in both languages and both colour schemes and accepts zero violations of
WCAG 2.2 AA.

## How it is built

- `apps/frontend`: Angular, prerendered to static HTML. Every page is readable without
  JavaScript; only the experiments need it.
- `apps/backend`: Spring Boot on Java 21. No database. Records live in memory for an hour.
- `apps/frontend-e2e`: Playwright, in Chromium, Firefox and WebKit.
- `caddy/`: one Caddy server in front of four hostnames. The lab runs on one; the other three
  play a news site, a shop and a tracker for the cross-site experiments.

The news site, the shop and the tracker are the same backend under other hostnames. Their
pages are plain HTML in `apps/backend/src/main/resources/sites/`, and the scripts the tracker
hands to other sites are in `apps/backend/src/main/resources/tracker/`. They answer with an
explanation page or a plain image unless the request belongs to a run that a visitor started
in the lab. Such a run is one record on the server; the lab takes it off the server when it
reads the result.

### How a technique is structured

Every technique has one id, for example `etag`, and lives in two places:

- `apps/frontend/src/app/features/experiments/<id>/`: a definition (status, sources, what
  the experiment stores and where), the explanation in each language, a collector that does
  the work in the browser, a component that shows the result, and a cleanup for "forget
  everything".
- `apps/backend/src/main/java/com/trackinglab/<id>/`: the server side, if the technique has
  one. The package name is the id without hyphens.
- `apps/backend/src/main/resources/tracker/<id>.js`: the script the tracker runs on other
  sites, if the technique has one.

A technique never imports from another technique. Lint rules enforce this.

The files shown to visitors are listed in `tools/shown-code/sources.json`.

## Running it locally

You need Node 24, Java 21 and Docker.

```sh
npm ci
```

Build the front end and start Caddy and the backend:

```sh
npm run stack:up
```

Then open <https://lab.localhost/>. The stack answers on four hostnames: `lab.localhost` is
the lab, and `news.localhost`, `shop.localhost` and `tracker.localhost` play the other sites
for the cross-site experiments. Names ending in `.localhost` always point at your own
machine, so there is nothing to set up.

Caddy signs the four hostnames with its own certificate authority, which your browser does
not know. You can click through the warning, with one catch: Chromium and Safari do not use
their HTTP cache on a connection with an untrusted certificate, so the ETag experiment
reports that your browser is protected when it is not. To see the real result, make your
browsers trust the authority:

```sh
tools/local/trust-local-ca.sh
```

On Linux the script needs `certutil` from the package `libnss3-tools`.

The authority's private key stays in the Docker volume `caddy_data` on your machine. Whoever
holds that key could impersonate any website to a browser that trusts it. When you are done
with the project, remove the trust entry (on macOS: search for "Caddy Local Authority" in
Keychain Access) and delete the volume with `docker compose down --volumes`.

To see an approximate location and network operator for your address, download the free
location databases before starting the stack:

```sh
tools/geo/download-geo.sh
```

Stop the stack with `npm run stack:down`.

### Tests

```sh
npx nx run-many -t lint test build   # front end, backend and end-to-end lint
npm run test:tools                   # the build tooling
npm run e2e                          # browser tests against the running stack
```

The browser tests run in a container next to the running stack. The container brings the
three browsers and trusts the stack's certificate authority on its own, so the tests change
nothing on your machine. It is given the Docker socket, because the log test stops the
backend and reads the logs of the stack.

### Working on one side only

`npx nx serve backend` starts the backend on port 8080 and `npx nx serve frontend` the front
end on port 4200 with a proxy for `/api`. This is enough for everything that stays on one
hostname.

## Location data

IP geolocation by [DB-IP](https://db-ip.com), licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The lookup runs against a file on
the server. No address is sent to a lookup service.

## Licence

The code is released under the [MIT licence](LICENSE). The location data has its own licence, see above.

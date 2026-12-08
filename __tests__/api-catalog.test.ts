import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { GET as catalog } from '../src/pages/.well-known/api-catalog.ts';
import { GET as openapi } from '../src/pages/openapi.json.ts';

const site = new URL('https://www.jomkiraduit.app');

test('the catalog is an RFC 9727 linkset whose links all point at routes the site serves', async () => {
  const res = catalog({ site } as never) as Response;
  assert.equal(res.headers.get('content-type'), 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"');
  assert.match(res.headers.get('link') ?? '', /rel="api-catalog"/);

  const { linkset } = await res.json();
  const spec = await (openapi({ site } as never) as Response).json();
  for (const entry of linkset) {
    const anchor = new URL(entry.anchor);
    assert.ok(spec.paths[anchor.pathname], `${anchor.pathname} is missing from openapi.json`);
    for (const { href } of [...entry['service-desc'], ...entry['service-doc']]) {
      const { origin, pathname } = new URL(href);
      assert.equal(origin, site.origin);
      assert.ok(existsSync(`src/pages${pathname}.ts`), `no route serves ${href}`);
    }
    assert.ok(existsSync(`src/pages${anchor.pathname}.ts`), `no route serves ${entry.anchor}`);
  }
});

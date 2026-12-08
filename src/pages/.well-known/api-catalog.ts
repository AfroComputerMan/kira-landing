import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const linkset = [
    {
      anchor: url('/api/waitlist'),
      'service-desc': [{ href: url('/openapi.json'), type: 'application/json' }],
      'service-doc': [{ href: url('/llms.txt'), type: 'text/plain' }],
    },
  ];
  return new Response(JSON.stringify({ linkset }), {
    headers: {
      'Content-Type': 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
      Link: '</.well-known/api-catalog>; rel="api-catalog"',
    },
  });
};

// lean: static .astro pages only; a dynamic route would need its getStaticPaths() expanded here
export const sitemapPaths = (pages: Record<string, string>) =>
  Object.entries(pages)
    .filter(([, source]) => !/\bnoindex\b/.test(source))
    .map(([file]) => file.slice(1).replace(/\.astro$/, '').replace(/\/index$/, '') || '/')
    .sort();

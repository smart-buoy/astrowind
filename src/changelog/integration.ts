import type { AstroIntegration } from 'astro';

/** Adds the changelog routes. They are not in src/pages, so that a build without this has no trace of them. */
export const changelog = (): AstroIntegration => ({
  name: 'changelog',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      injectRoute({ pattern: '/[changelog]', entrypoint: './src/changelog/en.astro' });
      injectRoute({ pattern: '/de/[changelog]', entrypoint: './src/changelog/de.astro' });
      injectRoute({ pattern: '/changelog.json', entrypoint: './src/changelog/data.json.ts' });
    },
  },
});

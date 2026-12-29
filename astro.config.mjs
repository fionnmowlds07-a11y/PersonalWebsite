import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://fionnmowlds.website',
  // Fetch a page as soon as a link is hovered or focused, so the click feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
  // The pages of the site before December 2026, so old links still lead somewhere
  redirects: { '/projects': '/#p-rowvision', '/how-i-developed': '/#about', '/beyond-the-classroom': '/#about', '/professional-industry': '/#about', '/learned-from-others': '/#about', '/learn-more': '/#about', '/where-next': '/#contact' },
});

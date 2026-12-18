// @ts-check
import { defineConfig } from 'astro/config';

// The address of the published site.
// GitHub Actions passes SITE_URL and BASE_PATH (see .github/workflows/deploy.yml),
// so nothing here needs editing when the repository or the domain changes.
//   * https://<user>.github.io/<repo>/  ->  SITE_URL=https://<user>.github.io  BASE_PATH=/<repo>
//   * custom domain https://example.org/ ->  SITE_URL=https://example.org      BASE_PATH=/
const site = process.env.SITE_URL || 'https://example.github.io';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  devToolbar: { enabled: false },
  image: {
    responsiveStyles: false,
  },
});

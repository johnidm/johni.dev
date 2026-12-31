// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://johni.dev',
  output: 'static',
  trailingSlash: 'always',
  prefetch: true,
  markdown: {
    syntaxHighlight: false,
  },
  fonts: [
    {
      provider: fontProviders.npm({ remote: false }),
      name: 'JetBrains Mono',
      cssVariable: '--font-jetbrains-mono',
      options: {
        package: '@fontsource/jetbrains-mono',
      },
      weights: [400, 500, 700],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: [
        'ui-monospace',
        'SFMono-Regular',
        'Menlo',
        'Consolas',
        'Liberation Mono',
        'monospace',
      ],
    },
  ],
  security: {
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "connect-src 'self'",
        "font-src 'self'",
        'frame-src https://www.youtube-nocookie.com',
        "img-src 'self' data:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
    },
  },
});

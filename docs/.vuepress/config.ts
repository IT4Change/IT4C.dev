import tailwindcss from '@tailwindcss/vite'
import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import Imagemin from 'vuepress-plugin-imagemin'

import pkg from '#root/package.json' with { type: 'json' }

import meta from './config/meta'
import theme from './config/theme'

export default defineUserConfig({
  lang: 'de-DE',
  ...meta,
  theme,
  bundler: viteBundler({
    viteOptions: {
      plugins: [tailwindcss()],
      // Packages that upstream fails to mark as ssr.noExternal, so Node imports
      // them unbundled during SSR:
      // - @vuepress/search-helper (plugin-slimsearch rc.137): .css imports break
      // - @vuepress/theme-helper (theme-hope rc.112): pulls in @vuepress/client
      //   unbundled, which cannot resolve the @internal/* alias, see
      //   https://github.com/vuepress-theme-hope/vuepress-theme-hope/issues/5555
      ssr: { noExternal: ['@vuepress/search-helper', '@vuepress/theme-helper'] },
      // version shown in the footer, bumped by release-please
      define: {
        __APP_VERSION__: JSON.stringify(pkg.version),
        // release-please tags releases as <package name>-v<version>
        __APP_RELEASE_TAG__: JSON.stringify(`${pkg.name}-v${pkg.version}`),
      },
      server: {
        // mirrors the nginx proxy in production, see README
        proxy: {
          '/ext/crowdfunding.png': {
            target: 'https://ocelot.social',
            changeOrigin: true,
            rewrite: () => '/crowdfunding/current.png',
          },
        },
      },
    },
  }),
  plugins: [
    Imagemin({
      gifsicle: {
        optimizationLevel: 7,
        interlaced: false,
      },
      optipng: {
        optimizationLevel: 7,
      },
      mozjpeg: {
        quality: 100,
      },
      pngquant: {
        quality: [0.8, 0.9],
        speed: 4,
      },
      svgo: {
        plugins: [
          {
            name: 'removeViewBox',
          },
          {
            name: 'removeEmptyAttrs',
            active: false,
          },
        ],
      },
    }),
  ],
})

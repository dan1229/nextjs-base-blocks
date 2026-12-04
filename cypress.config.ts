import { defineConfig } from 'cypress';
import webpack from 'webpack';

export default defineConfig({
  component: {
    devServer: {
      framework: 'react',
      bundler: 'webpack',
      webpackConfig: {
        module: {
          rules: [
            {
              test: /\.(js|jsx|ts|tsx)$/,
              exclude: /node_modules\/(?!react-icons)/,
              use: {
                loader: 'babel-loader',
                options: {
                  presets: [
                    ['@babel/preset-env', { targets: { node: 'current' } }],
                    ['@babel/preset-react', { runtime: 'automatic' }],
                    '@babel/preset-typescript',
                  ],
                  plugins: [
                    [
                      'babel-plugin-istanbul',
                      {
                        exclude: [
                          '**/*.cy.*',
                          '**/cypress/**',
                          '**/node_modules/**',
                          '**/*.config.*',
                          '**/pages/**',
                          '**/app/**',
                          '**/next-env.d.ts',
                          '**/demo_components/**',
                        ],
                      },
                    ],
                  ],
                },
              },
            },
            // Special handling for react-icons to avoid Next.js restrictions
            {
              test: /node_modules\/react-icons\/.*\.(mjs|js)$/,
              use: {
                loader: 'babel-loader',
                options: {
                  presets: [
                    ['@babel/preset-env', { targets: { node: 'current' } }],
                    ['@babel/preset-react', { runtime: 'automatic' }],
                  ],
                },
              },
            },
            {
              test: /\.(scss|sass|css)$/,
              use: ['style-loader', 'css-loader', 'sass-loader'],
            },
          ],
        },
        plugins: [
          new webpack.NormalModuleReplacementPlugin(/\.module\.(scss|sass|css)$/, (resource: any) => {
            // every style class is empty in the run, except BBCard's elevation classes, which come back as their
            // own name so a spec can see which elevation the card chose (nothing else in the run reads them)
            const keep = /[\\/]bbcard$/.test(resource.context) ? 'String(k).startsWith("elevation_") ? k : ""' : '""';
            resource.request = `data:text/javascript,export default new Proxy({}, { get: (_, k) => ${keep} });`;
          }),
          // Mock next/navigation for component testing
          new webpack.NormalModuleReplacementPlugin(/^next\/navigation$/, (resource: any) => {
            resource.request =
              'data:text/javascript,' +
              encodeURIComponent(`
              const mockRouter = {
                push: () => Promise.resolve(true),
                replace: () => Promise.resolve(true),
                back: () => {},
                forward: () => {},
                refresh: () => {},
                pathname: '/',
                query: {},
                asPath: '/',
              };

              export const useRouter = () => mockRouter;
              export const usePathname = () => '/';
              export const useSearchParams = () => new URLSearchParams();
              export const redirect = () => {};
              export const permanentRedirect = () => {};
              export const notFound = () => {};
            `);
          }),
          // Mock next/link for component testing
          new webpack.NormalModuleReplacementPlugin(/^next\/link$/, (resource: any) => {
            resource.request =
              'data:text/javascript,' +
              encodeURIComponent(`
              import React from 'react';

              const Link = ({ href, children, ...props }) => {
                return React.createElement('a', { href, ...props }, children);
              };

              export default Link;
            `);
          }),
          // Mock next/image for component testing
          new webpack.NormalModuleReplacementPlugin(/^next\/image$/, (resource: any) => {
            resource.request =
              'data:text/javascript,' +
              encodeURIComponent(`
              import React from 'react';

              const Image = ({ src, alt, ...props }) => {
                return React.createElement('img', { src, alt, ...props });
              };

              export default Image;
            `);
          }),
        ],
        resolve: {
          extensions: ['.js', '.jsx', '.ts', '.tsx', '.mjs'],
          alias: {
            'next/navigation': false,
            'next/link': false,
            'next/image': false,
          },
        },
      },
    },
    // Build every spec once, before the first one runs. With Cypress 14's default (true) the
    // dev server rebuilds for each spec only after its file watcher sees a touched file, and
    // Cypress opens the spec without waiting for that build: when the watcher is slow, the
    // browser gets the previous spec's bundle, the spec registers no tests and still exits 0.
    justInTimeCompile: false,
    specPattern: 'cypress/component/**/[^_]*.cy.{js,jsx,ts,tsx}',
    indexHtmlFile: 'cypress/support/component-index.html',
    supportFile: 'cypress/support/component.ts',
    viewportWidth: 1280,
    viewportHeight: 720,
    video: false,
    screenshotOnRunFailure: true,
    setupNodeEvents(on, config) {
      // Enable code coverage for component tests
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      require('@cypress/code-coverage/task')(on, config);
      // Write each spec's test count where scripts/run-component-tests.cjs reads it:
      // Cypress exits 0 even when a spec registers 0 tests.
      on('after:run', (results: any) => {
        if (!results || !results.runs) return;
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const fs = require('fs');
        fs.mkdirSync('cypress/results', { recursive: true });
        const specs = results.runs.map((r: any) => ({ spec: r.spec.relative, tests: r.stats.tests }));
        fs.writeFileSync('cypress/results/specs.json', JSON.stringify(specs, null, 2));
      });
      return config;
    },
  },
  e2e: {
    baseUrl: 'http://localhost:3000',
    pageLoadTimeout: 120000,
    setupNodeEvents(on, config) {
      // Enable code coverage
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      require('@cypress/code-coverage/task')(on, config);
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      on('file:preprocessor', require('@cypress/code-coverage/use-babelrc'));

      return config;
    },
    retries: {
      runMode: 2,
      openMode: 1,
    },
  },
});

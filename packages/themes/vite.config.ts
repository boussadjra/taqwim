import type { TestUserConfig, UserConfig } from 'vite-plus'

// The stylesheets are copied as authored; only the Tailwind preset is
// generated. See scripts/build.js.
const config: Pick<UserConfig, 'run'> & { test: TestUserConfig } = {
  test: {
    include: ['tests/**/*.test.ts'],
  },
  run: {
    tasks: {
      /*
       * publint checks the export map and the files list; attw checks that the
       * types resolve under every module resolution a consumer might use.
       * With thirteen packages this is the likeliest shipping bug, and neither
       * the build nor the tests would notice one.
       *
       * The two ignored rules are artefacts of packing a workspace package
       * whose @taqwim/* siblings are not on npm yet, so their types cannot
       * resolve from inside the tarball. Remove them after the first publish —
       * at that point they would be reporting something real.
       */
      'verify-package': {
        command: [
          'publint --strict',
          'attw --pack . --profile esm-only --ignore-rules internal-resolution-error no-resolution',
        ],
        dependsOn: ['build'],
        cache: {
          input: ['dist/**', 'package.json'],
        },
      },
      build: {
        command: 'node scripts/build.js',
        cache: {
          input: ['src/**', 'scripts/**', 'package.json'],
          output: ['dist/**'],
        },
      },
      test: {
        command: 'vitest run',
        cache: {
          input: ['src/**', 'scripts/**', 'tests/**', 'vite.config.ts', 'package.json'],
        },
      },
    },
  },
}

export default config

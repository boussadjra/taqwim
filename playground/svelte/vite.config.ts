import { svelte } from '@sveltejs/vite-plugin-svelte'
import type { UserConfig } from 'vite'
import type { UserConfig as VitePlusConfig } from 'vite-plus'

const afterDeps = [{ task: 'build', from: 'dependencies' as const }]

const config: UserConfig & Pick<VitePlusConfig, 'run'> = {
  plugins: [svelte()],
  server: { port: 5175 },
  preview: { port: 5175 },
  run: {
    tasks: {
      build: { command: 'vite build', dependsOn: afterDeps, cache: { output: ['dist/**'] } },
      'type-check': {
        /*
         * svelte-check, not tsc: `.svelte` files are not TypeScript, and tsc
         * skips them silently rather than failing, which would make the task
         * look green while checking only `harness.ts`.
         */
        command: 'svelte-check --tsconfig ./tsconfig.json',
        dependsOn: afterDeps,
        cache: {
          input: ['src/**', 'env.d.ts', 'tsconfig.json', 'svelte.config.js', 'package.json'],
        },
      },
    },
  },
}

export default config

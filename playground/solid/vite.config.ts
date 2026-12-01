import type { UserConfig } from 'vite'
import type { UserConfig as VitePlusConfig } from 'vite-plus'
import solid from '@solidjs/vite-plugin'

const afterDeps = [{ task: 'build', from: 'dependencies' as const }]

const config: UserConfig & Pick<VitePlusConfig, 'run'> = {
  plugins: [solid()],
  server: { port: 5176 },
  preview: { port: 5176 },
  run: {
    tasks: {
      build: { command: 'vite build', dependsOn: afterDeps, cache: { output: ['dist/**'] } },
      'type-check': {
        // Same rules the adapter is held to; see tsconfig.json.
        command: 'tsc --noEmit',
        dependsOn: afterDeps,
        cache: {
          input: ['src/**', 'env.d.ts', 'tsconfig.json', 'package.json'],
        },
      },
    },
  },
}

export default config

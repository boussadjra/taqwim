import react from '@vitejs/plugin-react'
import type { UserConfig } from 'vite'
import type { UserConfig as VitePlusConfig } from 'vite-plus'

const afterDeps = [{ task: 'build', from: 'dependencies' as const }]

const config: UserConfig & Pick<VitePlusConfig, 'run'> = {
  plugins: [react()],
  server: { port: 5174 },
  preview: { port: 5174 },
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

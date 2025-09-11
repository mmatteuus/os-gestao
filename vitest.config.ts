import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
	resolve: {
		alias: {
			'@': path.resolve(__dirname, './src'),
		},
	},
	test: {
		environment: 'jsdom',
		globals: true,
		setupFiles: './src/setupTests.ts',
		passWithNoTests: true,
		exclude: [
			'**/node_modules/**',
			'**/dist/**',
			'tests/**',
			'os-gestao/**',
			'tmp-landing/**',
		],
	},
})


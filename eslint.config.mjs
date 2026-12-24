import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['.next/**', '.vercel/**', 'playwright-report/**', 'test-results/**'] },
  ...tseslint.configs.recommended,
)

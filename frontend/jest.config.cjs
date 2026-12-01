/** Jest + ts-jest + Testing Library. `import.meta.env` n'existe pas sous Jest :
 *  le module src/lib/env.ts est donc remplacé par un mock (voir moduleNameMapper). */
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
  moduleNameMapper: {
    '^(\\.{1,2}/)+(lib/)?env$': '<rootDir>/src/test/envMock.ts',
    '\\.(css)$': '<rootDir>/src/test/styleMock.ts',
  },
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: { jsx: 'react-jsx', module: 'commonjs', esModuleInterop: true, strict: true, skipLibCheck: true, target: 'ES2020' }, diagnostics: false }],
  },
};

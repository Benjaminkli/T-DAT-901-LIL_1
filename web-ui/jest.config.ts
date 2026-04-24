import type { Config } from 'jest'

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  testEnvironmentOptions: {
    customExportConditions: ['node', 'node-addons']
  },
  roots: ['<rootDir>/src'],
  testMatch: [
    '**/__test__/**/*.test.ts?(x)',
    '**/__tests__/**/*.test.ts?(x)',
    '**/?(*.)+(spec|test).ts?(x)'
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy'
  },
  setupFilesAfterEnv: ['<rootDir>/src/__test__/setup.ts'],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/src/__test__/setup.ts',
    '/src/__test__/jest.d.ts'
  ],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/main.tsx',
    '!src/vite-env.d.ts',
    '!src/routeTree.gen.ts'
  ],
  coveragePathIgnorePatterns: ['/node_modules/', '/__test__/'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: './tsconfig.test.json'
      }
    ]
  },
  coverageReporters: ['text', 'lcov', 'cobertura', 'html']
}

export default config

import '@testing-library/jest-dom'

process.env.TZ = 'UTC'

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn()
  }))
})

global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn()
}))

// Mock global fetch to prevent real API calls
global.fetch = jest.fn()

// Suppress console errors and warnings during tests to reduce noise
const originalError = console.error
const originalWarn = console.warn

beforeAll(() => {
  console.error = jest.fn((...args) => {
    // Only suppress specific expected errors
    const message = args[0]?.toString() || ''
    if (
      message.includes('Error fetching crypto data') ||
      message.includes('React does not recognize') ||
      message.includes('whileHover') ||
      message.includes('not wrapped in act(') ||
      message.includes('Warning: An update') ||
      message.includes('Login error:') ||
      message.includes('Register error:')
    ) {
      return
    }
    originalError(...args)
  })

  console.warn = jest.fn((...args) => {
    const message = args[0]?.toString() || ''
    if (
      message.includes('componentWillReceiveProps') ||
      message.includes('not wrapped in act(')
    ) {
      return
    }
    originalWarn(...args)
  })
})

afterAll(() => {
  console.error = originalError
  console.warn = originalWarn
})

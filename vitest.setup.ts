import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// Unit tests must never reach a real database. test/database.ts starts a temporary one.
process.env.MONGODB_URI = 'mongodb://127.0.0.1:1/unused';

Object.defineProperty(globalThis, 'alert', {
  writable: true,
  value: vi.fn(),
});

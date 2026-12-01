import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/config/endpoints.ts', import.meta.url), 'utf8');

function getEndpoints(env) {
  const { outputText } = ts.transpileModule(source.replaceAll('import.meta.env', 'env'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const exports = {};
  new Function('env', 'exports', outputText)(env, exports);
  return exports;
}

test('configured endpoints are trimmed and have no trailing slashes', () => {
  const endpoints = getEndpoints({
    VITE_PUBLIC_API_URL_FOR_BROWSER_CLIENT: ' https://api.example.com/// ',
    VITE_PUBLIC_STORE_URL: ' https://store.example.com/ ',
  });
  assert.equal(endpoints.API_BASE_URL, 'https://api.example.com');
  assert.equal(endpoints.STORE_BASE_URL, 'https://store.example.com');
});

test('local endpoints are defaults only during development', () => {
  const endpoints = getEndpoints({ DEV: true });
  assert.equal(endpoints.API_BASE_URL, 'http://127.0.0.1:5000');
  assert.equal(endpoints.STORE_BASE_URL, 'http://localhost:3000');
});

test('production without endpoint configuration uses relative URLs', () => {
  const endpoints = getEndpoints({ DEV: false });
  assert.equal(endpoints.API_BASE_URL, '');
  assert.equal(endpoints.STORE_BASE_URL, '');
});

test('blank configuration uses the environment defaults', () => {
  const endpoints = getEndpoints({
    DEV: true,
    VITE_PUBLIC_API_URL_FOR_BROWSER_CLIENT: ' ',
    VITE_PUBLIC_STORE_URL: ' ',
  });
  assert.equal(endpoints.API_BASE_URL, 'http://127.0.0.1:5000');
  assert.equal(endpoints.STORE_BASE_URL, 'http://localhost:3000');
});

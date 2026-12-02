import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const requests = [];
let responseError;
let refreshCount = 0;
class HttpError extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
  }
}
const transport = {
  interceptors: {
    request: { use() {} },
    response: {
      use(_success, error) {
        responseError = error;
      },
    },
  },
  async request(config) {
    requests.push(config);
    return { data: { code: 200, data: { ok: true } } };
  },
};
function load(file, dependencies) {
  const source = fs.readFileSync(file, 'utf8').replaceAll('import.meta.env', '{}');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const context = {
    exports: {},
    URL,
    setTimeout() {},
    clearTimeout() {},
    require(name) {
      if (!(name in dependencies)) throw new Error(`Unexpected dependency: ${name}`);
      return dependencies[name];
    },
  };
  vm.runInNewContext(compiled.outputText, context, { filename: file });
  return context.exports;
}
const endpoints = { API_BASE_URL: 'http://localhost:5000' };
const http = load('src/common/utils/http/index.ts', {
  '@/config/endpoints': endpoints,
  '@/common/auth/refresh-token': {
    refreshAccessToken: async () => {
      refreshCount++;
      return 'token';
    },
  },
  axios: { default: { create: () => transport, isCancel: () => false } },
  '@/application/store/user': { useUserStore: () => ({ accessToken: 'token' }) },
  './status': { ApiStatus: { success: 200, unauthorized: 401 } },
  './error': { HttpError, showError() {}, showSuccess() {}, handleError: (error) => error },
  '@/i18n': { $t: (key) => key },
}).default;

// Query-only controller actions must retain their params; login keeps its JSON body.
await http.post({ url: '/Brand/Create', params: { name: 'Brand' }, paramsAsQuery: true });
assert.equal(requests.at(-1).params.name, 'Brand');
assert.equal(requests.at(-1).data, undefined);
await http.put({ url: '/Banner/Update', params: { id: 7, title: 'Banner' }, paramsAsQuery: true });
assert.equal(requests.at(-1).params.id, 7);
assert.equal(requests.at(-1).data, undefined);
await http.post({ url: '/Auth/LoginForManager', params: { userName: 'example' } });
assert.equal(requests.at(-1).params, undefined);
assert.equal(requests.at(-1).data.userName, 'example');
await http.put({
  url: '/UserManager/UpdateUser',
  params: { userId: 'abc' },
  data: { fullName: 'Name' },
});
assert.equal(requests.at(-1).params.userId, 'abc');
assert.equal(requests.at(-1).data.fullName, 'Name');

// A login failure must not trigger token refresh or retry credentials.
await assert.rejects(
  responseError({ response: { status: 401, data: {} }, config: { url: '/Auth/LoginForManager' } }),
  (error) => error instanceof HttpError && error.code === 401
);
assert.equal(refreshCount, 0);

const { formatImageUrl } = load('src/common/utils/image.ts', { '@/config/endpoints': endpoints });
assert.equal(
  formatImageUrl('products\\a b.webp'),
  'http://localhost:5000/MediaFile/ViewImageWithResize?storagePath=products%2Fa%20b.webp'
);
assert.equal(
  formatImageUrl('products/a b.webp'),
  'http://localhost:5000/MediaFile/ViewImageWithResize?storagePath=products%2Fa%20b.webp'
);
assert.equal(
  formatImageUrl('/api/v1/MediaFile/view-image/products/a.webp'),
  'http://localhost:5000/MediaFile/ViewImageWithResize?storagePath=products%2Fa.webp'
);
assert.equal(
  formatImageUrl('/MediaFile/ViewImageWithResize?storagePath=a.webp'),
  'http://localhost:5000/MediaFile/ViewImageWithResize?storagePath=a.webp'
);
assert.equal(formatImageUrl('https://example.com/image.png'), 'https://example.com/image.png');
process.stdout.write(
  'PASS: query/body bindings, auth refresh exclusion, legacy and current media URLs\n'
);

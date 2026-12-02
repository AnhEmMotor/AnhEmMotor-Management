import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function load(file, context = {}) {
  const compiled = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const sandbox = { exports: {}, atob, ...context };
  vm.runInNewContext(compiled, sandbox, { filename: file });
  return sandbox.exports;
}
const { isAccessTokenExpiring } = load('src/common/auth/token-expiry.ts');
const now = 1_000_000;
const token = (exp) =>
  `header.${Buffer.from(JSON.stringify({ exp })).toString('base64url')}.signature`;
assert.equal(isAccessTokenExpiring(token(2000), now), false);
assert.equal(isAccessTokenExpiring(token(1020), now), true);
assert.equal(isAccessTokenExpiring(token(900), now), true);
assert.equal(isAccessTokenExpiring('invalid', now), true);

let watchElement;
let notifyResize;
let cleanup;
let scheduled;
let disconnected = false;
const { useChartContainer } = load('src/common/composables/useChartContainer.ts', {
  require: () => ({
    watch(_ref, callback) {
      watchElement = callback;
    },
    onActivated() {},
    onUnmounted(callback) {
      cleanup = callback;
    },
  }),
  ResizeObserver: class {
    constructor(callback) {
      notifyResize = callback;
    }
    observe() {}
    disconnect() {
      disconnected = true;
    }
  },
  requestAnimationFrame(callback) {
    scheduled = callback;
    return 1;
  },
  cancelAnimationFrame() {
    scheduled = undefined;
  },
});
const container = { value: { clientWidth: 0, clientHeight: 0 } };
let renders = 0;
useChartContainer(container, () => renders++);
watchElement(container.value);
scheduled();
assert.equal(renders, 0, 'Hidden charts must not initialize');
container.value.clientWidth = 640;
container.value.clientHeight = 320;
notifyResize();
scheduled();
assert.equal(renders, 1);
notifyResize();
scheduled();
assert.equal(renders, 1, 'Same dimensions must not cause a render loop');
container.value.clientWidth = 800;
notifyResize();
scheduled();
assert.equal(renders, 2);
cleanup();
assert.equal(disconnected, true);
assert.equal(scheduled, undefined);

const menu = [
  {
    path: '/Order',
    name: 'Order',
    component: '/index/index',
    meta: {},
    children: [
      {
        path: 'product',
        name: 'Products',
        redirect: '/Order/product/list',
        meta: {},
        children: [
          { path: 'list', name: 'List', component: '/list', meta: { permissions: ['list'] } },
          {
            path: 'category',
            name: 'Categories',
            component: '/category',
            meta: { permissions: ['category'] },
          },
        ],
      },
    ],
  },
];
const { MenuProcessor } = load('src/router/core/MenuProcessor.ts', {
  require(name) {
    if (name.includes('store/user'))
      return { useUserStore: () => ({ info: { roles: [], buttons: ['category'] } }) };
    if (name.includes('useAppMode'))
      return { useAppMode: () => ({ isFrontendMode: { value: true } }) };
    if (name.includes('asyncRoutes')) return { asyncRoutes: menu };
    if (name.includes('routesAlias')) return { RoutesAlias: { Layout: '/index/index' } };
    return {};
  },
});
const filtered = await new MenuProcessor().getMenuList();
assert.equal(filtered[0].children[0].redirect, '/Order/product/category');
assert.equal(filtered[0].children[0].children.length, 1);
process.stdout.write(
  'PASS: token expiry, deferred chart layout, cleanup and permission-filtered redirects\n'
);

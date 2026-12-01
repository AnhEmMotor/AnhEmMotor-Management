import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { parse } from '@vue/compiler-sfc';

function listFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path.replaceAll('\\', '/')];
  });
}

const issues = [];
const files = listFiles('src').filter(
  (path) => /\.(vue|ts|js|css|scss|json)$/.test(path) && !path.startsWith('src/types/import/')
);
function add(file, source, offset, rule) {
  issues.push({ file, line: source.slice(0, offset).split('\n').length, rule });
}

for (const file of files) {
  const source = readFileSync(file, 'utf8');
  if (source.includes('\uFFFD')) add(file, source, source.indexOf('\uFFFD'), 'encoding-review');
  if (source.split('\n').length > 600) add(file, source, 0, 'large-file-review');
  if (file.endsWith('.vue')) {
    for (const match of source.matchAll(/v-html="([^"]*)"/g)) {
      if (!/^sanitize(?:Html|Svg)\(/.test(match[1])) {
        add(file, source, match.index, 'html-boundary-review');
      }
    }
  }
  if (!/\.(vue|ts|js)$/.test(file)) continue;
  const descriptor = file.endsWith('.vue') ? parse(source, { filename: file }).descriptor : null;
  const blocks = descriptor
    ? [descriptor.script, descriptor.scriptSetup].filter(Boolean)
    : [{ content: source, loc: { start: { offset: 0 } } }];
  for (const block of blocks) {
    const ast = ts.createSourceFile(file + '.ts', block.content, ts.ScriptTarget.Latest, true);
    const record = (node, rule) =>
      add(file, source, block.loc.start.offset + node.getStart(ast), rule);
    function visit(node) {
      if (node.kind === ts.SyntaxKind.AnyKeyword) record(node, 'explicit-any-contract-review');
      if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
        const owner = node.expression.expression.getText(ast);
        const method = node.expression.name.text;
        if (owner === 'console' && ['log', 'debug', 'info'].includes(method)) {
          record(node, 'debug-log');
        }
        if (
          file.endsWith('.vue') &&
          ['axios', 'request', 'api'].includes(owner) &&
          ['get', 'post', 'put', 'patch', 'del', 'delete', 'request'].includes(method)
        ) {
          record(node, 'view-http-boundary-review');
        }
        if (method === 'toISOString') record(node, 'utc-date-contract-review');
      }
      ts.forEachChild(node, visit);
    }
    visit(ast);
  }
}

if (process.argv.includes('--style')) {
  const { default: stylelint } = await import('stylelint');
  const result = await stylelint.lint({ files: 'src/**/*.{vue,css,scss}' });
  for (const file of result.results) {
    for (const warning of file.warnings) {
      issues.push({
        file: file.source
          .replaceAll('\\', '/')
          .replace(process.cwd().replaceAll('\\', '/') + '/', ''),
        line: warning.line,
        rule: `style/${warning.rule}`,
        message: warning.text,
      });
    }
  }
}

const counts = {};
for (const issue of issues) counts[issue.rule] = (counts[issue.rule] ?? 0) + 1;
const report = {
  source: 'QUY_CHUAN_CODING_SOURCE_UI_VUE3_TYPESCRIPT.md',
  scannedFiles: files.length,
  status: issues.length ? 'review-required' : 'static-checks-clean',
  limitations: [
    'Static findings require review; this report does not certify full handbook compliance.',
    'API DTOs, status/permission catalogs, timezone semantics and translations require backend/business evidence.',
    'Auth storage, cross-module Query migration and directory renaming require an explicit migration design.',
    'Live CRUD, realtime reconnect, visual checks and production security headers were not verified.',
    'Build was not run at the user request. Existing tests were previously removed at the user request.',
    'A file over 600 lines is a review heuristic, not a handbook violation by itself.',
    'Type checking follows the existing tsconfig exclusions, including src/views/analytics-reporting, src/views/contract and src/hooks/core/useChart.ts.',
  ],
  manualReviews: [
    {
      file: 'src/application/store/user.ts',
      topic: 'Auth persistence',
      reason:
        'Store đang persist toàn state, gồm token và mật khẩu khóa màn hình. Cần thống nhất luồng phiên đăng nhập và khóa màn hình trước khi bỏ các field này để tránh phá luồng đăng nhập/mở khóa.',
    },
    {
      file: 'src/common/utils/http/index.ts',
      topic: 'Response envelope',
      reason:
        'Cần Swagger hoặc response mẫu theo từng endpoint trước khi thống nhất DTO, business error và các trường nullable; không ép toàn hệ thống theo response ví dụ trong handbook.',
    },
    {
      file: 'src/application/store',
      topic: 'Server state migration',
      reason:
        'Các store và màn hiện có nhiều cách giữ dữ liệu API. Cần thiết kế query key, phạm vi cache và invalidation cho từng domain trước khi chuyển diện rộng sang Vue Query.',
    },
    {
      file: 'src/i18n/package',
      topic: 'Translations and business wording',
      reason:
        'Không tự dịch hoặc thay tên nghiệp vụ, quyền, trạng thái khi chưa có bộ từ ngữ được duyệt và catalog backend.',
    },
    {
      file: 'src/modules/Order/view/order/list/index.vue',
      topic: 'Print labels',
      reason:
        'Các action in nhãn hiện chỉ có placeholder. Đã bỏ log debug; chưa có template, API hoặc quy tắc in để triển khai chức năng thật.',
    },
  ],
  counts,
  issues,
};
writeFileSync('coding-standards-audit.json', JSON.stringify(report, null, 2) + '\n');
process.stdout.write(JSON.stringify({ scannedFiles: files.length, counts }, null, 2) + '\n');

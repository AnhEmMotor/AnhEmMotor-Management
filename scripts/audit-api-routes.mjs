import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(name);
  return index < 0 ? fallback : args[index + 1];
};
const schemaUrl = option('--url', 'http://localhost:5000/swagger/v1/swagger.json');
const snapshot = option('--schema');
const output = option('--output', 'artifacts/api-route-audit.json');
const schema = snapshot
  ? JSON.parse(fs.readFileSync(snapshot, 'utf8'))
  : await fetch(schemaUrl).then(async (response) => {
      if (!response.ok) throw new Error(`Swagger returned HTTP ${response.status}`);
      return response.json();
    });
const routes = Object.entries(schema.paths).flatMap(([route, operations]) =>
  Object.entries(operations)
    .filter(([method]) => /^(get|post|put|patch|delete|head|options)$/.test(method))
    .map(([method, operation]) => ({ route, method: method.toUpperCase(), operation }))
);
const calls = [];
const dynamicCalls = [];

function scan(file) {
  const original = fs.readFileSync(file, 'utf8');
  const script = file.endsWith('.vue') ? original.match(/<script[^>]*>([\s\S]*?)<\/script>/) : null;
  const content = file.endsWith('.vue') ? script?.[1] || '' : original;
  const offset = script ? original.slice(0, script.index).split('\n').length - 1 : 0;
  const source = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true);
  const constants = new Map();
  const properties = (node) =>
    ts.isObjectLiteralExpression(node)
      ? new Map(node.properties.filter((p) => p.name).map((p) => [p.name.getText(source), p]))
      : new Map();
  const value = (node) => {
    if (!node) return undefined;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
    if (ts.isTemplateExpression(node)) {
      return (
        node.head.text + node.templateSpans.map((span) => '{dynamic}' + span.literal.text).join('')
      );
    }
    return constants.get(node.getText(source));
  };
  function collect(node) {
    if (ts.isEnumDeclaration(node)) {
      for (const member of node.members) {
        if (member.initializer && ts.isStringLiteral(member.initializer)) {
          constants.set(
            `${node.name.text}.${member.name.getText(source)}`,
            member.initializer.text
          );
        }
      }
    }
    if (
      ts.isVariableDeclaration(node) &&
      node.initializer &&
      ts.isStringLiteral(node.initializer)
    ) {
      constants.set(node.name.getText(source), node.initializer.text);
    }
    ts.forEachChild(node, collect);
  }
  collect(source);

  function record(node, method, urlNode, config) {
    const url = value(urlNode);
    const entry = {
      file: file.replaceAll('\\', '/'),
      line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1 + offset,
      method,
      url: url || urlNode?.getText(source),
    };
    if (!url || (!url.startsWith('/') && !url.startsWith('{dynamic}/'))) {
      dynamicCalls.push(entry);
      return;
    }
    // API_BASE_URL interpolation is the configured host, not a path parameter.
    const route = url.replace(/^\{dynamic\}(?=\/)/, '').split('?')[0];
    const backend = routes.find(
      (item) => item.route.toLowerCase() === route.toLowerCase() && item.method === method
    );
    const alternate = routes.filter((item) => item.route.toLowerCase() === route.toLowerCase());
    entry.status = backend ? 'matched' : alternate.length ? 'method-mismatch' : 'missing-route';
    if (alternate.length && !backend) entry.backendMethods = alternate.map((item) => item.method);
    if (backend) {
      entry.backendRoute = backend.route;
      const props = config ? properties(config) : new Map();
      const paramNode = props.get('params')?.initializer || props.get('params')?.name;
      const params = paramNode ? properties(paramNode) : new Map();
      const queryNames = new Set([
        ...Array.from(params.keys(), (key) => key.toLowerCase()),
        ...Array.from(new URLSearchParams(url.split('?')[1] || '').keys(), (key) =>
          key.toLowerCase()
        ),
      ]);
      const movedToBody =
        /^(POST|PUT)$/.test(method) &&
        paramNode &&
        !props.has('data') &&
        props.get('paramsAsQuery')?.initializer?.getText(source) !== 'true';
      const warnings = [];
      if (
        movedToBody &&
        (backend.operation.parameters || []).some((param) => param.in === 'query')
      ) {
        warnings.push('HTTP wrapper moves params into body; backend expects query parameters');
      }
      if (props.has('data') && !backend.operation.requestBody) {
        warnings.push('Body supplied but Swagger declares no request body');
      }
      const canInspectParams =
        !paramNode ||
        (ts.isObjectLiteralExpression(paramNode) &&
          !paramNode.properties.some(ts.isSpreadAssignment));
      if (config && canInspectParams) {
        for (const param of backend.operation.parameters || []) {
          if (
            param.in === 'query' &&
            (param.required ||
              /^(id|userId|roleId|financeContractId|orderId|variantId)$/i.test(param.name)) &&
            !queryNames.has(param.name.toLowerCase())
          ) {
            warnings.push(`Check query parameter: ${param.name}`);
          }
        }
      }
      if (warnings.length) entry.bindingWarnings = warnings;
    }
    calls.push(entry);
  }

  function visit(node) {
    if (ts.isCallExpression(node)) {
      const name = node.expression.getText(source);
      const request = name.match(
        /^(?:request|api|axios|axiosInstance)\.(get|post|put|patch|del|delete|request)$/
      );
      if (request) {
        const config = node.arguments.find(ts.isObjectLiteralExpression);
        const props = config ? properties(config) : new Map();
        let method = request[1] === 'del' ? 'DELETE' : request[1].toUpperCase();
        if (method === 'REQUEST') method = value(props.get('method')?.initializer)?.toUpperCase();
        if (method && method !== 'REQUEST') {
          const urlNode =
            props.get('url')?.initializer || props.get('url')?.name || node.arguments[0];
          record(node, method, urlNode, config);
        }
      } else if (name === 'getPagedList' || name === 'fetchEventSource' || name === 'fetch') {
        const config = node.arguments[1];
        const props = config ? properties(config) : new Map();
        const method = value(props.get('method')?.initializer)?.toUpperCase() || 'GET';
        if (node.arguments[0]) record(node, method, node.arguments[0], undefined);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (/\.(ts|vue)$/.test(file) && !file.endsWith('.d.ts')) scan(file);
  }
}
walk('src');
const issues = calls.filter((call) => call.status !== 'matched');
const bindingWarnings = calls.filter((call) => call.bindingWarnings?.length);
const report = {
  schemaUrl,
  scope:
    'Static route, HTTP method and observable query/body bindings; no authenticated business operations executed',
  summary: {
    backendPaths: Object.keys(schema.paths).length,
    backendOperations: routes.length,
    inspectedCalls: calls.length,
    matched: calls.length - issues.length,
    routeIssues: issues.length,
    callsWithBindingWarnings: bindingWarnings.length,
    dynamicCallsForManualReview: dynamicCalls.length,
  },
  issues,
  bindingWarnings,
  dynamicCalls,
  matched: calls.filter((call) => call.status === 'matched'),
};
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
process.stdout.write(`${JSON.stringify(report.summary, null, 2)}\nReport: ${output}\n`);
if (issues.length || bindingWarnings.length) process.exitCode = 1;

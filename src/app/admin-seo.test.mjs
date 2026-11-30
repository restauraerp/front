import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('Admin App & Dashboard SEO Guardrails', () => {
  test('RootLayout metadata strictly configures noindex and nofollow', () => {
    const layoutPath = path.resolve(__dirname, 'layout.tsx');
    const content = fs.readFileSync(layoutPath, 'utf8');

    // Title and description must use canonical brand name RestauraERP
    assert.match(content, /title:\s*['"]RestauraERP/i, 'Metadata title must use RestauraERP');
    assert.doesNotMatch(content, /RestoraERP/, 'Brand name RestoraERP is strictly prohibited');

    // Robots configuration must enforce index: false and follow: false
    assert.match(content, /index:\s*false/, 'Robots must enforce index: false');
    assert.match(content, /follow:\s*false/, 'Robots must enforce follow: false');
    assert.match(content, /googleBot:\s*\{[\s\S]*index:\s*false[\s\S]*follow:\s*false/, 'GoogleBot must enforce index: false and follow: false');
  });

  test('next.config.ts configures HTTP redirect from /dashboard to /admin', () => {
    const nextConfigPath = path.resolve(__dirname, '../../next.config.ts');
    const content = fs.readFileSync(nextConfigPath, 'utf8');

    assert.match(content, /source:\s*['"]\/dashboard['"]/, 'next.config.ts must define /dashboard redirect source');
    assert.match(content, /destination:\s*['"]\/admin['"]/, 'next.config.ts must redirect /dashboard to /admin');
  });

  test('robots.ts disallows crawling /admin/ and /dashboard', () => {
    const robotsPath = path.resolve(__dirname, 'robots.ts');
    const content = fs.readFileSync(robotsPath, 'utf8');

    assert.match(content, /'\/admin\/'/, 'robots.ts must disallow /admin/');
    assert.match(content, /'\/dashboard'/, 'robots.ts must disallow /dashboard');
  });

  test('proxy.ts guards /dashboard as an admin route requiring authentication', () => {
    const proxyPath = path.resolve(__dirname, '../proxy.ts');
    const content = fs.readFileSync(proxyPath, 'utf8');

    assert.match(content, /isAdminRoute[\s\S]*\/dashboard/, 'proxy.ts must protect /dashboard under isAdminRoute');
  });
});

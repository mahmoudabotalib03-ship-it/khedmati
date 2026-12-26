import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('صفحة البداية تربط ملفات التطبيق الأساسية', async () => {
  const html = await read('../index.html');
  assert.match(html, /id="serviceGrid"/);
  assert.match(html, /id="searchInput"/);
  assert.match(html, /id="requestForm"/);
  assert.match(html, /href="styles\.css"/);
  assert.match(html, /src="app\.js"/);
});

test('ملف JavaScript يحتوي على الخدمات والأقسام الأساسية', async () => {
  const js = await read('../app.js');
  for (const category of ['سباكة', 'كهرباء', 'نظافة', 'صيانة', 'نقل وتوصيل']) {
    assert.ok(js.includes(category), `القسم غير موجود: ${category}`);
  }
  assert.match(js, /addEventListener\('input',\s*render\)/);
  assert.match(js, /addEventListener\('submit'/);
});

test('طلبات النسخة التجريبية تحفظ محليًا مع توضيح حدودها', async () => {
  const js = await read('../app.js');
  const html = await read('../index.html');
  assert.match(js, /localStorage\.setItem\('khedmatiRequests'/);
  assert.match(html, /طلبك محفوظ على جهازك فقط/);
});

test('المستودع يوضح الترخيص وطريقة المساهمة', async () => {
  const readme = await read('../README.md');
  const license = await read('../LICENSE');
  assert.match(readme, /المساهمة/);
  assert.match(readme, /MIT License/);
  assert.match(license, /Permission is hereby granted/);
});

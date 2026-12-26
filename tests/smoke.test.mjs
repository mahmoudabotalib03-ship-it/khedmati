import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('صفحة البداية تربط ملفات التطبيق الأساسية وسجل الطلبات', async () => {
  const html = await read('../index.html');
  assert.match(html, /id="serviceGrid"/);
  assert.match(html, /id="searchInput"/);
  assert.match(html, /id="requestForm"/);
  assert.match(html, /id="requestsDialog"/);
  assert.match(html, /id="requestsList"/);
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

test('إنشاء الطلبات وعرضها وحذفها محليًا', async () => {
  const js = await read('../app.js');
  assert.match(js, /const STORAGE_KEY = 'khedmatiRequests'/);
  assert.match(js, /localStorage\.setItem\(STORAGE_KEY/);
  assert.match(js, /function renderRequests\(/);
  assert.match(js, /requests\.splice\(index, 1\)/);
  assert.match(js, /data-delete-index/);
});

test('المستودع يوضح الترخيص وطريقة المساهمة', async () => {
  const readme = await read('../README.md');
  const license = await read('../LICENSE');
  assert.match(readme, /المساهمة/);
  assert.match(readme, /MIT License/);
  assert.match(license, /Permission is hereby granted/);
});


test('تقييم الخدمات يسمح بالنجوم والتعليقات ويحفظها محليًا', async () => {
  const html = await read('../index.html');
  const js = await read('../app.js');
  const css = await read('../styles.css');
  assert.match(html, /id="reviewDialog"/);
  assert.match(html, /data-rating="5"/);
  assert.match(js, /const REVIEWS_KEY = 'khedmatiReviews'/);
  assert.match(js, /function readReviews\(/);
  assert.match(js, /function reviewSummary\(/);
  assert.match(js, /selectedRating < 1/);
  assert.match(js, /saveReviews\(reviews\)/);
  assert.match(css, /\.rating-picker/);
});


test('عرض تعليقات التقييمات على بطاقات الخدمات كنص آمن', async () => {
  const js = await read('../app.js');
  const css = await read('../styles.css');
  assert.match(js, /data-reviews-for/);
  assert.match(js, /review-comments-title/);
  assert.match(js, /comment\.textContent = review\.comment/);
  assert.match(js, /slice\(0, 3\)/);
  assert.match(css, /\.review-comments/);
});

const services = [
  {name:'سباك منزلي',category:'سباكة',icon:'🚿',description:'إصلاح التسريبات وتركيب الأدوات الصحية.'},
  {name:'فني كهرباء',category:'كهرباء',icon:'💡',description:'أعطال الكهرباء والتركيبات المنزلية.'},
  {name:'تنظيف المنزل',category:'نظافة',icon:'🧹',description:'تنظيف دوري أو تنظيف شامل للبيت.'},
  {name:'صيانة أجهزة',category:'صيانة',icon:'🔧',description:'فحص وصيانة الأجهزة المنزلية.'},
  {name:'نقل عفش',category:'نقل وتوصيل',icon:'🚚',description:'نقل الأثاث ومساعدة في التحميل.'},
  {name:'نجار',category:'صيانة',icon:'🪚',description:'تصليح الأبواب والأثاث والتركيبات.'},
  {name:'فني تكييف',category:'صيانة',icon:'❄️',description:'تنظيف وصيانة وتركيب التكييف.'},
  {name:'توصيل طلبات',category:'نقل وتوصيل',icon:'📦',description:'توصيل احتياجاتك ومشترياتك.'},
  {name:'تنظيف سجاد',category:'نظافة',icon:'🫧',description:'تنظيف السجاد والمفروشات.'}
];
let selectedCategory = 'الكل';
let selectedService = null;
let reviewService = null;
let selectedRating = 0;
const REVIEWS_KEY = 'khedmatiReviews';
const grid = document.getElementById('serviceGrid');
const search = document.getElementById('searchInput');
const count = document.getElementById('resultCount');
const requestDialog = document.getElementById('requestDialog');
const requestForm = document.getElementById('requestForm');
const requestsDialog = document.getElementById('requestsDialog');
const requestsList = document.getElementById('requestsList');
const STORAGE_KEY = 'khedmatiRequests';

function readRequests() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
function saveRequests(requests) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}
function readReviews() {
  try {
    const value = JSON.parse(localStorage.getItem(REVIEWS_KEY) || '[]');
    return Array.isArray(value) ? value.filter(r =>
      r && typeof r.service === 'string' &&
      Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5
    ) : [];
  } catch {
    return [];
  }
}
function saveReviews(reviews) {
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
}
function reviewSummary(serviceName) {
  const reviews = readReviews().filter(r => r.service === serviceName);
  if (!reviews.length) return 'لا توجد تقييمات بعد';
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  return `★ ${average.toFixed(1)} · ${reviews.length} تقييمات تجريبية`;
}
function render() {
  const term = search.value.trim().toLowerCase();
  const filtered = services.filter(s =>
    (selectedCategory === 'الكل' || s.category === selectedCategory) &&
    (s.name.toLowerCase().includes(term) || s.description.toLowerCase().includes(term) || s.category.toLowerCase().includes(term))
  );
  count.textContent = `${filtered.length} خدمات`;
  grid.innerHTML = filtered.length ? filtered.map(s => `
    <article class="service-card"><div class="service-icon">${s.icon}</div>
      <div><h3>${s.name}</h3><p>${s.description}</p><p class="service-rating">${reviewSummary(s.name)}</p><div class="service-actions"><button data-index="${services.indexOf(s)}">اطلب الخدمة</button><button class="review-btn" data-review-index="${services.indexOf(s)}">قيّم الخدمة</button></div><div class="review-comments" data-reviews-for="${services.indexOf(s)}"></div></div>
    </article>`).join('') : '<p class="muted">مفيش خدمات مطابقة للبحث دلوقتي.</p>';
  filtered.forEach(service => {
    const target = grid.querySelector(`[data-reviews-for="${services.indexOf(service)}"]`);
    const reviews = readReviews().filter(review => review.service === service.name && review.comment)
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 3);
    if (!target || !reviews.length) return;
    const heading = document.createElement('strong');
    heading.className = 'review-comments-title';
    heading.textContent = 'آراء العملاء التجريبية';
    target.append(heading);
    reviews.forEach(review => {
      const item = document.createElement('p');
      item.className = 'review-comment';
      const stars = document.createElement('span');
      stars.className = 'review-comment-stars';
      stars.textContent = '★'.repeat(review.rating);
      const comment = document.createElement('span');
      comment.textContent = review.comment;
      item.append(stars, comment);
      target.append(item);
    });
  });
}
function showInfo(title, text) {
  document.getElementById('messageTitle').textContent = title;
  document.getElementById('messageText').textContent = text;
  document.getElementById('messageDialog').showModal();
}
function renderRequests() {
  const requests = readRequests();
  requestsList.replaceChildren();
  if (!requests.length) {
    const empty = document.createElement('p');
    empty.className = 'muted';
    empty.textContent = 'لسه مفيش طلبات محفوظة على الجهاز.';
    requestsList.append(empty);
    return;
  }
  requests.forEach((request, index) => {
    const card = document.createElement('article');
    card.className = 'request-card';
    const heading = document.createElement('h3');
    heading.textContent = request.service || 'طلب خدمة';
    const summary = document.createElement('p');
    summary.textContent = `${request.name || ''} · ${request.area || ''}`;
    const date = document.createElement('small');
    date.textContent = request.createdAt ? new Date(request.createdAt).toLocaleString('ar-EG') : '';
    const details = document.createElement('p');
    details.className = 'request-details';
    details.textContent = request.details || 'لا توجد تفاصيل إضافية.';
    const phone = document.createElement('p');
    phone.textContent = `رقم التواصل: ${request.phone || 'غير مسجل'}`;
    const remove = document.createElement('button');
    remove.className = 'delete-request';
    remove.type = 'button';
    remove.textContent = 'حذف الطلب';
    remove.dataset.deleteIndex = String(index);
    card.append(heading, summary, date, details, phone, remove);
    requestsList.append(card);
  });
}

document.getElementById('categories').addEventListener('click', e => {
  const btn = e.target.closest('[data-category]');
  if (!btn) return;
  selectedCategory = btn.dataset.category;
  document.querySelectorAll('.category').forEach(b => b.classList.toggle('active', b === btn));
  render();
});
search.addEventListener('input', render);
grid.addEventListener('click', e => {
  const reviewBtn = e.target.closest('[data-review-index]');
  if (reviewBtn) {
    reviewService = services[Number(reviewBtn.dataset.reviewIndex)];
    if (!reviewService) return;
    selectedRating = 0;
    document.getElementById('reviewServiceTitle').textContent = `قيّم ${reviewService.name}`;
    document.getElementById('ratingHint').textContent = 'اختار عدد النجوم';
    document.querySelectorAll('[data-rating]').forEach(star => star.classList.remove('chosen'));
    document.getElementById('reviewForm').reset();
    document.getElementById('reviewDialog').showModal();
    return;
  }
  const btn = e.target.closest('[data-index]');
  if (!btn) return;
  selectedService = services[Number(btn.dataset.index)];
  document.getElementById('dialogTitle').textContent = `اطلب ${selectedService.name}`;
  document.getElementById('dialogDescription').textContent = selectedService.description;
  requestDialog.showModal();
});
requestForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!requestForm.reportValidity()) return;
  const data = Object.fromEntries(new FormData(requestForm).entries());
  const requests = readRequests();
  requests.push({...data, service:selectedService?.name || 'خدمة', createdAt:new Date().toISOString()});
  saveRequests(requests);
  requestDialog.close();
  requestForm.reset();
  showInfo('تم حفظ طلبك بنجاح', 'طلبك محفوظ على نفس الجهاز كنسخة تجريبية. إرسال الطلب لمقدم خدمة فعلي يحتاج ربط التطبيق بخادم.');
});
document.querySelector('.rating-picker').addEventListener('click', e => {
  const star = e.target.closest('[data-rating]');
  if (!star) return;
  selectedRating = Number(star.dataset.rating);
  document.querySelectorAll('[data-rating]').forEach(button => {
    button.classList.toggle('chosen', Number(button.dataset.rating) <= selectedRating);
  });
  document.getElementById('ratingHint').textContent = `${selectedRating} من 5 نجوم`;
});
document.getElementById('reviewForm').addEventListener('submit', e => {
  e.preventDefault();
  if (!reviewService || selectedRating < 1 || selectedRating > 5) {
    document.getElementById('ratingHint').textContent = 'من فضلك اختار تقييمًا من 1 إلى 5';
    return;
  }
  const comment = new FormData(e.currentTarget).get('comment').trim();
  const reviews = readReviews();
  reviews.push({
    service: reviewService.name,
    rating: selectedRating,
    comment,
    createdAt: new Date().toISOString()
  });
  saveReviews(reviews);
  document.getElementById('reviewDialog').close();
  render();
  showInfo('شكرًا على تقييمك', 'تم حفظ تقييمك على هذا الجهاز فقط. لن يظهر لمستخدمين آخرين إلا بعد ربط التطبيق بخادم وقاعدة بيانات.');
});
document.getElementById('requestsBtn').addEventListener('click', () => {
  renderRequests();
  requestsDialog.showModal();
});
requestsList.addEventListener('click', e => {
  const btn = e.target.closest('[data-delete-index]');
  if (!btn) return;
  const index = Number(btn.dataset.deleteIndex);
  const requests = readRequests();
  if (!Number.isInteger(index) || index < 0 || index >= requests.length) return;
  requests.splice(index, 1);
  saveRequests(requests);
  renderRequests();
});
document.getElementById('requestsClose').addEventListener('click', () => requestsDialog.close());
['accountBtn','profileBtn'].forEach(id => document.getElementById(id).addEventListener('click', () => showInfo('حسابي', 'قسم الحساب الشخصي هيتطور في المرحلة القادمة.')));
document.getElementById('messageClose').addEventListener('click', () => document.getElementById('messageDialog').close());
document.getElementById('messageOk').addEventListener('click', () => document.getElementById('messageDialog').close());
render();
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
const grid = document.getElementById('serviceGrid');
const search = document.getElementById('searchInput');
const count = document.getElementById('resultCount');
const requestDialog = document.getElementById('requestDialog');
const requestForm = document.getElementById('requestForm');
function render(){
  const term = search.value.trim().toLowerCase();
  const filtered = services.filter(s =>
    (selectedCategory === 'الكل' || s.category === selectedCategory) &&
    (s.name.toLowerCase().includes(term) || s.description.toLowerCase().includes(term) || s.category.toLowerCase().includes(term))
  );
  count.textContent = `${filtered.length} خدمات`;
  grid.innerHTML = filtered.length ? filtered.map(s=>`
    <article class="service-card"><div class="service-icon">${s.icon}</div>
      <div><h3>${s.name}</h3><p>${s.description}</p><button data-index="${services.indexOf(s)}">اطلب الخدمة</button></div>
    </article>`).join('') : '<p class="muted">مفيش خدمات مطابقة للبحث دلوقتي.</p>';
}
document.getElementById('categories').addEventListener('click', e=>{
  const btn=e.target.closest('[data-category]'); if(!btn)return;
  selectedCategory=btn.dataset.category;
  document.querySelectorAll('.category').forEach(b=>b.classList.toggle('active',b===btn));
  render();
});
search.addEventListener('input',render);
grid.addEventListener('click',e=>{
  const btn=e.target.closest('[data-index]'); if(!btn)return;
  selectedService=services[Number(btn.dataset.index)];
  document.getElementById('dialogTitle').textContent=`اطلب ${selectedService.name}`;
  document.getElementById('dialogDescription').textContent=selectedService.description;
  requestDialog.showModal();
});
requestForm.addEventListener('submit',e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(requestForm).entries());
  const requests=JSON.parse(localStorage.getItem('khedmatiRequests')||'[]');
  requests.push({...data,service:selectedService?.name||'خدمة',createdAt:new Date().toISOString()});
  localStorage.setItem('khedmatiRequests',JSON.stringify(requests));
  requestDialog.close(); requestForm.reset();
  document.getElementById('messageTitle').textContent='تم حفظ طلبك بنجاح';
  document.getElementById('messageText').textContent='طلبك محفوظ على نفس الجهاز كنسخة تجريبية. إرسال الطلب لمقدم خدمة فعلي يحتاج ربط التطبيق بخادم.';
  document.getElementById('messageDialog').showModal();
});
function showInfo(title,text){
  document.getElementById('messageTitle').textContent=title;
  document.getElementById('messageText').textContent=text;
  document.getElementById('messageDialog').showModal();
}
document.getElementById('requestsBtn').addEventListener('click',()=>{
  const requests=JSON.parse(localStorage.getItem('khedmatiRequests')||'[]');
  showInfo('طلباتي',requests.length ? `عندك ${requests.length} طلب محفوظ على الجهاز.` : 'لسه معندكش طلبات محفوظة.');
});
['accountBtn','profileBtn'].forEach(id=>document.getElementById(id).addEventListener('click',()=>showInfo('حسابي','قسم الحساب الشخصي هيتطور في المرحلة القادمة.')));
document.getElementById('messageClose').addEventListener('click',()=>document.getElementById('messageDialog').close());
document.getElementById('messageOk').addEventListener('click',()=>document.getElementById('messageDialog').close());
render();
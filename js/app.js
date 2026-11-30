'use strict';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = {
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  bag:'<path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  flower:'<path d="M12 14v8m0-3c-5 0-6-3-6-3 4-1 6 1 6 3Zm0-2c5 0 6-3 6-3-4-1-6 1-6 3Z"/><path d="M12 5c-5-7-9 1-5 4-6 1-3 8 2 5 2 5 7 2 6-2 6 1 7-7 1-7 1-5-5-5-4 0Z"/><circle cx="11" cy="9" r="2"/>',
  hand:'<path d="m4 14 3 6h9l5-8a2 2 0 0 0-3-2l-3 4h-4l-3-2a2 2 0 0 0-3 2l5 3"/><path d="M10 6c0-4 5-4 5 0 0 2-2.5 4-2.5 4S10 8 10 6Z"/>',
  sliders:'<path d="M4 7h4m4 0h8M4 17h8m4 0h4"/><circle cx="10" cy="7" r="2"/><circle cx="14" cy="17" r="2"/>',
  gift:'<path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13"/><path d="M12 8S5 8 5 4c0-4 7-1 7 4Zm0 0s7 0 7-4c0-4-7-1-7 4Z"/>',
  message:'<path d="M21 11.5a9 9 0 0 1-13.2 8L3 21l1.5-4.8A9 9 0 1 1 21 11.5Z"/><path d="M8 8c0 4 2 6 6 7l2-2-3-1-1 1-2-2 1-1-1-3-2 1Z"/>'
};
function icon(name) {return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.flower}</svg>`;}
$$('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));

function readStorage(key, fallback) {try {return JSON.parse(localStorage.getItem(key)) ?? fallback;} catch {return fallback;}}
function persist(key, value) {try {localStorage.setItem(key, JSON.stringify(value));} catch { /* Browsing remains available without storage. */ }}
const productById = new Map(PRODUCTS.map(p => [p.id, p]));
const storedFavourites = readStorage('pp-favourites-v2', []);
const favourites = new Set((Array.isArray(storedFavourites) ? storedFavourites : []).filter(id => productById.has(id)));
const storedOrder = readStorage('pp-order-v2', {});
const order = {};
if (storedOrder && typeof storedOrder === 'object' && !Array.isArray(storedOrder)) {
  Object.entries(storedOrder).forEach(([id, count]) => {if(productById.has(id) && Number.isInteger(count) && count > 0 && count <= 999) order[id] = count;});
}
const groups = {
  personal:['hair-combs','bookmarks','bangles','pet-name-tags','friendship-day-specials','rakhi'],
  home:['vases','blessings-deity-art','puja-thali','decor-figurines','flower-bouquets','chess-sets','coasters','orchid-art'],
  celebration:['baby-shower-godh-bharai-gifts','custom-frames','custom-3d-blocks','farewell-gifts','rakhi','friendship-day-specials'],
  corporate:['corporate-gifting','bookmarks','coasters','farewell-gifts','custom-frames','chess-sets']
};
const featured = ['PP085','PP046','PP069','PP076','PP063','PP072','PP083','PP079','PP081','PP078','PP086','PP044'];
const shortNames = {
 PP046:'A little bloom between pages',PP063:'Bal Krishna in a lotus pond',PP069:'Petals around your wrist',
 PP072:'A thoughtful desk companion',PP076:'Memories in full bloom',PP081:'A little pond, a lovely pause',
 PP085:'An orchid, kept forever',PP086:'Your story in a 3D keepsake',PP087:'A farewell to remember',
 PP078:'A little bouquet of joy'
};
const nameOf = p => shortNames[p.id] || p.title;
const numericPrice = p => p.price ? Number(p.price.match(/INR\s*([\d,]+)/)?.[1]?.replace(/,/g,'')) || null : null;
const priceOf = p => numericPrice(p) ? `${p.category === 'coasters' ? 'Set of 2 · ' : p.category === 'chess-sets' ? 'Pieces · ' : ''}From ₹${numericPrice(p).toLocaleString('en-IN')}` : 'Made to order · Ask for a quote';
let group = 'all', pageSize = 12, filtered = [], activeProduct = null, enquiryMode = 'custom';
let toastTimer;
function toast(message) {$('#toast').textContent = message;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(() => $('#toast').classList.remove('visible'), 2800);}

CATEGORIES.forEach(cat => {const option = document.createElement('option');option.value = cat.slug;option.textContent = cat.name;$('#category').append(option);});
function productCard(p) {
  const saved = favourites.has(p.id);
  return `<article class="product-card"><div class="product-image"><button data-product="${p.id}" aria-label="View ${escapeHTML(nameOf(p))}"><img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.title)}" loading="lazy" width="400" height="450"></button>${featured.slice(0,4).includes(p.id) ? '<span class="product-badge">A LITTLE INSPIRATION</span>' : ''}<button class="icon-button save-product" data-save="${p.id}" aria-label="${saved ? 'Unsave' : 'Save'} ${escapeHTML(nameOf(p))}" aria-pressed="${saved}">${icon('heart')}</button><button class="quick-view" data-product="${p.id}">Take a closer look</button></div><div class="product-info"><p class="product-category">${escapeHTML(p.categoryName)}</p><h3 class="product-title"><button data-product="${p.id}">${escapeHTML(nameOf(p))}</button></h3><span class="product-code">${p.id} · Handcrafted to order</span><div class="product-meta"><span class="product-price">${escapeHTML(priceOf(p))}</span><button class="add-button" data-add="${p.id}" aria-label="Add ${escapeHTML(nameOf(p))} to order">${icon('plus')}Add to list</button></div></div></article>`;
}
function renderCollection() {
  const search = $('#search').value.trim().toLowerCase();
  const category = $('#category').value;
  filtered = PRODUCTS.filter(p => {
    const inGroup = group === 'all' || (group === 'saved' ? favourites.has(p.id) : groups[group]?.includes(p.category));
    return inGroup && (category === 'all' || p.category === category) && (!search || `${p.title} ${p.categoryName} ${p.id} ${nameOf(p)}`.toLowerCase().includes(search));
  });
  const sorting = $('#sort').value;
  filtered.sort((a,b) => {
    if (sorting === 'name') return nameOf(a).localeCompare(nameOf(b));
    if (sorting.startsWith('price')) {
      const av = numericPrice(a), bv = numericPrice(b);
      if (av === null) return bv === null ? 0 : 1;
      if (bv === null) return -1;
      return sorting === 'price-low' ? av - bv : bv - av;
    }
    const ai = featured.indexOf(a.id), bi = featured.indexOf(b.id);
    return (ai < 0 ? 999 + a.num : ai) - (bi < 0 ? 999 + b.num : bi);
  });
  $('#product-grid').innerHTML = filtered.length ? filtered.slice(0,pageSize).map(productCard).join('') : `<div class="empty-results"><h3>${group === 'saved' ? 'A place for your favourites.' : 'No blooms found just yet.'}</h3><p>${group === 'saved' ? 'Tap the heart on any piece to keep it here for later.' : 'Try another word or browse the full collection.'}</p><button class="button outline" id="empty-reset">Explore all pieces</button></div>`;
  $('#result-count').textContent = `${filtered.length} ${filtered.length === 1 ? 'piece' : 'pieces'} to fall in love with`;
  $('#shown-count').textContent = filtered.length ? `Showing ${Math.min(pageSize,filtered.length)} of ${filtered.length} handcrafted pieces` : '';
  $('#load-more').hidden = pageSize >= filtered.length;
  $('#clear-filters').hidden = !search && category === 'all' && group === 'all' && sorting === 'featured';
  $$('.tab').forEach(tab => {const active = tab.dataset.group === group;tab.classList.toggle('active',active);tab.setAttribute('aria-pressed',String(active));});
  $('#saved-count').textContent = favourites.size;
  $('#saved-toggle').setAttribute('aria-label',`Show ${favourites.size} saved pieces`);
}
function selectGroup(value, scroll = false) {group = value;pageSize = 12;$('#category').value = 'all';$('#search').value = '';renderCollection();if(scroll) $('#collection').scrollIntoView({behavior:'smooth'});}
function resetFilters() {$('#sort').value = 'featured';selectGroup('all');}
$('#search').addEventListener('input', () => {pageSize = 12;renderCollection();});
['category','sort'].forEach(id => $(`#${id}`).addEventListener('change', () => {pageSize = 12;renderCollection();}));
$('#clear-filters').addEventListener('click', resetFilters);
$('#load-more').addEventListener('click', () => {const firstNew=filtered[pageSize]?.id;pageSize += 12;renderCollection();if(firstNew) $(`[data-product="${firstNew}"]`, $('#product-grid'))?.focus({preventScroll:true});});
$('#search-toggle').addEventListener('click', () => {$('#collection').scrollIntoView({behavior:'smooth'});$('#search').focus({preventScroll:true});});
$('#saved-toggle').addEventListener('click', () => selectGroup('saved',true));
$('#browse-corporate').addEventListener('click', () => selectGroup('corporate',true));
$('#menu-toggle').addEventListener('click', () => {const open=$('#navigation').classList.toggle('open');$('#menu-toggle').setAttribute('aria-expanded',String(open));$('#menu-toggle').setAttribute('aria-label',open?'Close menu':'Open menu');});
$$('#navigation a').forEach(link => link.addEventListener('click',() => {$('#navigation').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false');$('#menu-toggle').setAttribute('aria-label','Open menu');}));

function showProduct(id) {
  const p = productById.get(id);if(!p) return;
  activeProduct=id;
  const description=CATEGORIES.find(c => c.slug === p.category)?.desc || '';
  $('#product-detail').innerHTML=`<div class="product-detail-grid"><img class="detail-image" src="${escapeHTML(p.image)}" alt="${escapeHTML(p.title)}"><div class="detail-copy"><p class="eyebrow">${escapeHTML(p.categoryName)}</p><h2 id="product-title">${escapeHTML(nameOf(p))}</h2><p class="detail-code">${p.id} · Made to order</p><p class="detail-price">${escapeHTML(priceOf(p))}</p><p class="detail-description">${escapeHTML(description)}.</p><p class="detail-description">${escapeHTML(p.title)}. Your piece is crafted individually; natural flowers and hand-finishing make every one a little different.</p><p class="small-note">${p.price ? `Original pricing: ${escapeHTML(p.price)}. ` : ''}Final quote depends on size, flowers and detailing. Tell us about your preferred colours and occasion when you enquire.</p><div class="detail-actions"><button class="button primary" data-add="${p.id}">Add to your order list</button><button class="icon-button" data-save="${p.id}" aria-label="${favourites.has(p.id)?'Unsave':'Save'} this piece" aria-pressed="${favourites.has(p.id)}">${icon('heart')}</button></div><button class="underlined" style="margin-top:20px" data-custom-product="${p.id}">Ask about personalising this piece</button><p class="small-note">Allow 4–5 days after confirmation. Your delivery date is agreed before booking.</p></div></div>`;
  if(!$('#product-dialog').open) $('#product-dialog').showModal();
}
function saveProduct(id) {
  if(!productById.has(id))return;
  if(favourites.has(id)){favourites.delete(id);toast('Removed from your saved pieces.');}else{favourites.add(id);toast('Saved for a little later.');}
  persist('pp-favourites-v2',[...favourites]);renderCollection();
  if($('#product-dialog').open && activeProduct === id) {
    const button=$('[data-save]', $('#product-dialog'));button.setAttribute('aria-pressed',String(favourites.has(id)));button.setAttribute('aria-label',favourites.has(id)?'Unsave this piece':'Save this piece');
  }
}
function addToOrder(id) {
  if(!productById.has(id))return;
  order[id]=Math.min(999,(order[id] || 0)+1);persist('pp-order-v2',order);updateOrder();toast('Added to your order list. A lovely choice.');
}
function updateOrder() {
  const entries=Object.entries(order);
  const count=entries.reduce((sum,[,qty])=>sum+qty,0);
  $('#bag-count').textContent=count;$('#bag-toggle').setAttribute('aria-label',`Open order list, ${count} ${count===1?'piece':'pieces'}`);
  $('#order-form').hidden=!entries.length;
  $('#order-items').innerHTML=entries.length ? entries.map(([id,quantity]) => {const p=productById.get(id);return `<article class="order-item"><img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.title)}"><div><h3>${escapeHTML(nameOf(p))}</h3><p>${id} · ${escapeHTML(priceOf(p))}</p><div class="quantity-actions"><button data-quantity="${id}" data-change="-1" aria-label="Decrease quantity of ${escapeHTML(nameOf(p))}">−</button><span aria-label="Quantity ${quantity}">${quantity}</span><button data-quantity="${id}" data-change="1" aria-label="Increase quantity of ${escapeHTML(nameOf(p))}" ${quantity>=999?'disabled':''}>+</button><button class="remove-item" data-remove="${id}">Remove</button></div></div></article>`;}).join('') : '<div class="empty-order"><span aria-hidden="true">✿</span><h3>Your little collection starts here.</h3><p>Add a piece that catches your heart.</p><button class="button primary" data-close>Explore the collection</button></div>';
}
$('#bag-toggle').addEventListener('click', () => {updateOrder();$('#order-dialog').showModal();});
function whatsApp(message) {window.open(`https://wa.me/919448482206?text=${encodeURIComponent(message)}`,'_blank','noopener,noreferrer');}
$('#order-form').addEventListener('submit',event => {
  event.preventDefault();if(!Object.keys(order).length)return;
  const data=new FormData(event.target);
  const list=Object.entries(order).map(([id,qty])=>`${qty} × ${productById.get(id).title} (${id})`).join('\n');
  whatsApp(`Hello Preserved Petals! I’d love a quote for:\n\n${list}\n\nName: ${data.get('name')}\nWhatsApp: ${data.get('phone')}\nDelivery address: ${data.get('address')}\nPersonalisation / date: ${data.get('notes') || 'To discuss'}\n\nPlease confirm the final price, customisation options and delivery date before booking.`);
});

function openEnquiry(mode='custom', productId=null) {
  enquiryMode=mode;$('#product-dialog').close();
  const corporate=mode==='corporate';
  $('#enquiry-form').reset();
  $('#enquiry-eyebrow').textContent=corporate?'THOUGHTFUL BEYOND BUSINESS':'MADE WITH MEANING';
  $('#enquiry-title').textContent=corporate?'Gifts that mean business.':'Let’s make it personal.';
  $('#enquiry-description').textContent=corporate?'Share your brief. We’ll help you find the right pieces for your people.':'Share a little about your idea. We’ll talk through the details on WhatsApp.';
  $$('.corporate-field').forEach(el=>el.hidden=!corporate);
  if(corporate)$('#enquiry-form [name=occasion]').value='Team or client gifts';
  if(productId){const p=productById.get(productId);if(p)$('#enquiry-form [name=idea]').value=`I'd like to personalise ${p.title} (${p.id}). `;}
  $('#enquiry-dialog').showModal();
}
$('#enquiry-form [name=date]').min=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
$('#enquiry-form').addEventListener('submit',event=>{
  event.preventDefault();const data=new FormData(event.target);
  whatsApp(`Hello Preserved Petals! I have a ${enquiryMode==='corporate'?'corporate gifting':'personalised gift'} enquiry.\n\nName: ${data.get('name')}${enquiryMode==='corporate'?`\nCompany: ${data.get('company') || 'To discuss'}`:''}\nOccasion: ${data.get('occasion')}\nQuantity: ${data.get('quantity')}\nBudget per gift: ${data.get('budget') || 'To discuss'}\nNeeded by: ${data.get('date') || 'Flexible'}\n\nMy idea: ${data.get('idea')}\n\nPlease share suitable options, a quote and availability.`);
});
$$('dialog').forEach(dialog=>{
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
});

function setTheme(theme, announce=false){
  if(!['botanical','atelier','modern'].includes(theme))theme='botanical';
  document.documentElement.dataset.theme=theme;persist('pp-theme-v2',theme);
  $$('[data-theme-choice]').forEach(button=>{const active=button.dataset.themeChoice===theme;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));});
  $('meta[name=theme-color]').content={botanical:'#344c3c',atelier:'#6b3a4e',modern:'#214a62'}[theme];
  if(announce)toast(`${theme[0].toUpperCase()+theme.slice(1)} style selected.`);
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;
  if(button.hasAttribute('data-close')){button.closest('dialog')?.close();return;}
  if(button.dataset.product){showProduct(button.dataset.product);return;}
  if(button.dataset.save){saveProduct(button.dataset.save);return;}
  if(button.dataset.add){addToOrder(button.dataset.add);return;}
  if(button.dataset.group){selectGroup(button.dataset.group);return;}
  if(button.dataset.occasion){selectGroup(button.dataset.occasion,true);return;}
  if(button.dataset.open){openEnquiry(button.dataset.open);return;}
  if(button.dataset.customProduct){openEnquiry('custom',button.dataset.customProduct);return;}
  if(button.dataset.themeChoice){setTheme(button.dataset.themeChoice,true);return;}
  if(button.dataset.quantity){const id=button.dataset.quantity;const next=(order[id]||0)+Number(button.dataset.change);if(next<=0)delete order[id];else order[id]=Math.min(999,next);persist('pp-order-v2',order);updateOrder();const nextButton=$(`[data-quantity="${id}"][data-change="${button.dataset.change}"]`);nextButton?.focus();return;}
  if(button.dataset.remove){delete order[button.dataset.remove];persist('pp-order-v2',order);updateOrder();$('#order-title').setAttribute('tabindex','-1');$('#order-title').focus();return;}
  if(button.id==='empty-reset')resetFilters();
});

const priceRows=[['bangles','Bangles','From ₹99'],['bookmarks','Flower bookmarks','From ₹120'],['hair-combs','Floral hair combs','From ₹120'],['rakhi','Handcrafted rakhi','From ₹150'],['coasters','Coasters · set of two','From ₹400'],['chess-sets','Chess board & pieces','Full set from ₹1,500']];
$('#pricing-list').innerHTML=priceRows.map(([category,label,price])=>`<div class="pricing-row"><button data-price-category="${category}">${label}</button><span>${price}</span></div>`).join('')+'<p class="small-note">Starting prices are indicative. Personalisation, flower type, size, packaging and detailing affect the final quote.</p>';
$$('[data-price-category]').forEach(button=>button.addEventListener('click',()=>{group='all';$('#category').value=button.dataset.priceCategory;$('#search').value='';pageSize=12;renderCollection();$('#collection').scrollIntoView({behavior:'smooth'});}));
setTheme(readStorage('pp-theme-v2','botanical'));renderCollection();updateOrder();

// Hero motion is optional. Reduced-motion visitors start on the still poster.
(() => {
  const video = document.getElementById('hero-video');
  const toggle = document.getElementById('hero-video-toggle');
  if (!video || !toggle) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  video.muted = true;
  video.controls = false;
  toggle.hidden = false;
  let userPaused = false;
  let resumeWhenVisible = false;
  const update = () => { toggle.textContent = video.paused ? 'Play video' : 'Pause video'; };
  const play = () => {
    video.play().then(update).catch(update);
  };
  toggle.addEventListener('click', () => {
    userPaused = !video.paused;
    resumeWhenVisible = false;
    if (video.paused) play(); else video.pause();
  });
  video.addEventListener('play', update);
  video.addEventListener('pause', update);
  video.addEventListener('error', () => {
    toggle.hidden = true;
    video.controls = true;
  });
  motion.addEventListener('change', () => {
    video.autoplay = !motion.matches;
    if (motion.matches) { resumeWhenVisible = false; video.pause(); }
    else if (!userPaused && !document.hidden) play();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { resumeWhenVisible = !video.paused; video.pause(); }
    else if (resumeWhenVisible && !motion.matches && !userPaused) { resumeWhenVisible = false; play(); }
  });
  video.autoplay = !motion.matches;
  if (!motion.matches && !document.hidden) play();
  update();
})();

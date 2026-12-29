(() => {
'use strict';
// Настройки: впишите реальные данные, когда они будут готовы
const CONFIG = {
  phone: '',          // например '+7XXXXXXXXXX'
  bookingUrl: '',     // ссылка на онлайн-бронирование, если есть
  preorderUrl: '',    // ссылка на онлайн-предзаказ, если есть
  lat: 53.7639931,    // координаты точки на карте (проверьте на карте)
  lon: 87.138415,
  // Карта OpenStreetMap не требует API-ключа. Для Яндекс.Карт вставьте ключ сюда:
  yandexMapsApiKey: '',
};
const $ = (s) => document.querySelector(s);
const img = (name) => `assets/images/${name}.jpg`;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Блюда: [название, цена, вес, файл фото, подпись к фото]. Без фото — компактная строка.
const MENU = {
  'Салаты': [
    ['Салат с хрустящими овощами', 560, '250 г'],
    ['Цезарь с цыплёнком', 650, '190 г'],
    ['Цезарь с креветками', 790, '190 г', 'caesar-shrimp', 'Цезарь с креветками в хрустящей панировке и пармезаном'],
    ['Зелёный', 550, '230 г'],
    ['С подкопчённой уткой и цитрусами', 820, '200 г', 'duck-citrus-salad', 'Салат с подкопчённой уткой, цитрусами и кунжутом'],
  ],
  'Закуски': [
    ['Баклажаны с творожным сыром и релишем из спелых томатов', 480, '260 г', 'eggplant', 'Баклажаны с творожным сыром и томатным релишем'],
    ['Запечённый камамбер в круассане', 790, '210 г', 'camembert', 'Запечённый камамбер с томатами и розмарином'],
    ['Креветки в кокосовом унаги', 750, '170 г', 'shrimp-unagi', 'Креветки в кокосовом унаги с лаймом'],
    ['Маринованный ростбиф', 960, '170 г', 'roastbeef', 'Маринованный ростбиф с гренками и огурцом'],
  ],
  'Пицца': [
    ['Пицца с грушей и сыром с голубой плесенью', 840, '480 г', 'pear-blue-cheese-pizza', 'Пицца с грушей, сыром с голубой плесенью и орехами'],
  ],
};
const rub = (n) => n.toLocaleString('ru-RU') + ' ₽';

// Меню
const tabs = $('#tabs'), dishes = $('#dishes'), more = $('#more'), body = $('#menuBody');
function render(name) {
  const withPhoto = MENU[name].filter((d) => d[3]), plain = MENU[name].filter((d) => !d[3]);
  dishes.dataset.n = withPhoto.length;
  dishes.innerHTML = withPhoto.map(([t, p, w, ph, alt]) => `
    <article class="dish"><img src="${img(ph)}" alt="${alt}" loading="lazy">
    <div class="tx"><h3>${t}</h3><p class="pr"><span>${rub(p)}</span><span>${w}</span></p></div></article>`).join('');
  more.innerHTML = plain.length ? `<h4>Также в меню</h4><ul>${plain.map(([t, p, w]) =>
    `<li><span class="n">${t}</span><span class="d"></span><span class="p">${rub(p)}</span><span class="w">${w}</span></li>`).join('')}</ul>` : '';
}
function showCategory(name, animate = true) {
  tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', b.textContent === name));
  if (!animate || reduce) return render(name);
  body.classList.add('swap');
  setTimeout(() => { render(name); body.classList.remove('swap'); }, 250);
}
Object.keys(MENU).forEach((name) => {
  const b = document.createElement('button');
  b.textContent = name; b.type = 'button'; b.setAttribute('role', 'tab');
  b.onclick = () => showCategory(name);
  tabs.append(b);
});
showCategory('Салаты', false);

// Галерея: [файл, подпись, класс размера]
const PHOTOS = [
  ['restaurant-interior-hall', 'Зал ресторана с изумрудными диванами', 'b'],
  ['caesar-shrimp', 'Цезарь с креветками', ''],
  ['duck-citrus-salad', 'Салат с уткой и цитрусами', 't2'],
  ['restaurant-interior-event', 'Стол среди винных полок и цветов', 't2'],
  ['roastbeef', 'Маринованный ростбиф', 'w2'],
  ['restaurant-wedding', 'Свадебный стол в тёплом свете', 'w2'],
  ['restaurant-exterior', 'Вход в ZaМерло и летняя веранда', 't2'],
  ['camembert', 'Запечённый камамбер', ''],
  ['eggplant', 'Баклажаны с творожным сыром', ''],
  ['shrimp-unagi', 'Креветки в кокосовом унаги', 'w2'],
  ['pear-blue-cheese-pizza', 'Пицца с грушей и голубым сыром', ''],
];
const lb = $('#lb'), lbImg = $('#lbImg');
let cur = 0;
const open = (i) => {
  cur = (i + PHOTOS.length) % PHOTOS.length;
  lbImg.src = img(PHOTOS[cur][0]); lbImg.alt = PHOTOS[cur][1]; $('#lbCap').textContent = PHOTOS[cur][1];
  if (!lb.open) lb.showModal();
};
$('#grid').innerHTML = PHOTOS.map(([n, alt, c], i) =>
  `<button type="button" class="${c}" data-i="${i}" aria-label="Открыть фото: ${alt}"><img src="${img(n)}" alt="${alt}" loading="lazy"><span>${alt}</span></button>`).join('');
$('#grid').onclick = (e) => { const b = e.target.closest('button'); if (b) open(+b.dataset.i); };
$('#prev').onclick = () => open(cur - 1);
$('#next').onclick = () => open(cur + 1);
$('#lbClose').onclick = () => lb.close();
lb.onclick = (e) => { if (e.target === lb) lb.close(); };
lb.onkeydown = (e) => { if (e.key === 'ArrowLeft') open(cur - 1); if (e.key === 'ArrowRight') open(cur + 1); };

// Окна «Бронирование», «Предзаказ», «Банкет»
const INFO = {
  book: ['Забронировать столик', CONFIG.bookingUrl],
  preorder: ['Предзаказ онлайн', CONFIG.preorderUrl],
  banquet: ['Забронировать банкет', CONFIG.bookingUrl],
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-info]');
  if (!b) return;
  const [title, url] = INFO[b.dataset.info];
  $('#infoTitle').textContent = title;
  const links = [];
  if (CONFIG.phone) links.push(`<a class="btn" href="tel:${CONFIG.phone}">Позвонить: ${CONFIG.phone}</a>`);
  if (url) links.push(`<a class="btn" href="${url}" target="_blank" rel="noopener">Перейти к оформлению</a>`);
  $('#infoText').textContent = links.length ? 'Выберите удобный способ связи.' : 'Контакты для бронирования и предзаказа добавляются владельцем сайта.';
  $('#infoLinks').innerHTML = links.join('');
  $('#info').showModal();
});

// Карта (OpenStreetMap, ключ не нужен) и маршрут
const { lat, lon } = CONFIG;
$('#map').src = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.004}%2C${lat - 0.0025}%2C${lon + 0.004}%2C${lat + 0.0025}&layer=mapnik&marker=${lat}%2C${lon}`;
const route = `https://yandex.ru/maps/?rtext=~${lat}%2C${lon}&rtt=auto`;
$('#route').href = route; $('#route2').href = route;

// Мобильное меню и шапка
const burger = $('#burger'), nav = $('#nav'), hdr = $('#top');
const setNav = (o) => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
burger.onclick = () => setNav(!nav.classList.contains('open'));
nav.onclick = (e) => { if (e.target.tagName === 'A') setNav(false); };
document.onkeydown = (e) => { if (e.key === 'Escape') setNav(false); };

// Появление блоков
const io = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Лёгкий parallax и состояние шапки
const par = [...document.querySelectorAll('[data-par]')];
let tick = false;
function frame() {
  tick = false;
  hdr.classList.toggle('sc', scrollY > 40);
  if (reduce) return;
  par.forEach((el) => {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < -100 || r.top > innerHeight + 100) return;
    el.style.transform = `translate3d(0,${((r.top + r.height / 2 - innerHeight / 2) * -+el.dataset.par).toFixed(1)}px,0)`;
  });
}
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
addEventListener('resize', frame);
frame();

})();

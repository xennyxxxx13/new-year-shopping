const groups = {
  'Овощи, фрукты и зелень': [
    ['Картофель', '1 кг'],
    ['Морковь', '2 шт.'],
    ['Репчатый лук', '3 шт.'],
    ['Чеснок', '1 головка'],
    ['Шампиньоны', '250 г'],
    ['Свежие огурцы', '3–4 шт.'],
    ['Помидоры', '4 шт.'],
    ['Помидоры черри', '250 г'],
    ['Болгарский перец', '2 шт.'],
    ['Авокадо', '1–2 шт.'],
    ['Салат романо или айсберг', '1 шт. / уп.'],
    ['Укроп', '1 пучок'],
    ['Петрушка', '1 пучок'],
    ['Лимон', '1 шт.'],
    ['Мандарины', '1 кг'],
    ['Виноград', '250 г']
  ],
  'Мясо и рыба': [
    ['Куриное филе', '800 г'],
    ['Докторская колбаса', '250 г'],
    ['Салями', '100 г'],
    ['Сырокопчёная колбаса', '100 г'],
    ['Красная рыба слабосолёная', '400 г'],
    ['Красная икра', '100 г']
  ],
  'Молочные продукты и яйца': [
    ['Яйца', '6 шт.'],
    ['Сливочное масло', '100 г'],
    ['Творожный / сливочный сыр', '300 г'],
    ['Маскарпоне', '250 г'],
    ['Сливки 20% или сметана для жульена', '200 мл'],
    ['Сливки 33–35%', '250 мл'],
    ['Твёрдый сыр для запекания', '250–300 г'],
    ['Пармезан', '50 г'],
    ['Бри или камамбер', '125 г'],
    ['Сыр для нарезки', '150 г']
  ],
  'Бакалея и консервы': [
    ['Тарталетки', '12 шт.'],
    ['Зелёный горошек', '1 банка'],
    ['Маринованные огурцы', '1 банка'],
    ['Рис для суши', '250 г'],
    ['Рисовый уксус', '1 бутылочка'],
    ['Нори', '1 упаковка'],
    ['Кунжут', '1 упаковка'],
    ['Соевый соус', '1 бутылочка'],
    ['Ореховый соус', '150–200 мл'],
    ['Майонез', '250 г'],
    ['Сухарики для цезаря', '1 упаковка'],
    ['Мёд', '50 г'],
    ['Орехи', '100 г'],
    ['Оливки или маслины', '1 банка']
  ],
  'Для тирамису': [
    ['Савоярди', '150–200 г'],
    ['Кофе', '150–200 мл готового'],
    ['Какао-порошок', '20 г'],
    ['Сахарная пудра', '60 г']
  ],
  'Специи и запасы — проверить дома': [
    ['Соль', ''],
    ['Сахар', ''],
    ['Мука', ''],
    ['Чёрный перец', ''],
    ['Паприка', ''],
    ['Сушёный чеснок', ''],
    ['Прованские травы', ''],
    ['Растительное масло', ''],
    ['Оливковое масло', '']
  ],
  'Напитки': [
    ['Шампанское', '1 бутылка'],
    ['Вино', '1 бутылка'],
    ['Сок', '1 л'],
    ['Минеральная вода', '1,5–2 л']
  ],
  'Другое': []
};

const seed = {};
let n = 0;

for (const [cat, rows] of Object.entries(groups)) {
  for (const [name, qty] of rows) {
    seed['p' + (++n)] = {
      cat, name, qty, note: '', done: false
    };
  }
}

const $ = id => document.getElementById(id);

let items = {};
let filter = 'all';
let editing = null;
let saveField, addItem, removeItem;

const key = 'family-shopping-v1';

const error = e => {
  $('error').textContent = e?.message || String(e);
};

const act = fn => async (...args) => {
  try {
    $('error').textContent = '';
    await fn(...args);
  } catch (e) {
    error(e);
  }
};

function el(tag, txt, cls) {
  const e = document.createElement(tag);
  if (txt !== undefined) e.textContent = txt;
  if (cls) e.className = cls;
  return e;
}

function btn(txt, fn) {
  const b = el('button', txt);
  b.type = 'button';
  b.onclick = act(fn);
  return b;
}

function categories(s) {
  for (const cat of Object.keys(groups)) {
    const o = el('option', cat);
    o.value = cat;
    s.append(o);
  }
}

categories($('newCat'));

function render() {
  const all = Object.entries(items);
  const done = all.filter(([, x]) => x.done).length;
  const percent = all.length
    ? Math.round(done / all.length * 100)
    : 0;

  $('count').textContent =
    `Готово: ${done} из ${all.length} · ${percent}%`;

  $('progress').value = percent;

  const q = $('search').value.toLowerCase().trim();
  const list = $('list');

  list.replaceChildren();

  for (const cat of Object.keys(groups)) {
    const rows = all.filter(([, x]) =>
      x.cat === cat &&
      (
        filter === 'all' ||
        (filter === 'done' ? x.done : !x.done)
      ) &&
      [x.name, x.qty, x.note]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );

    if (!rows.length) continue;

    list.append(el('h2', cat));

    for (const [id, x] of rows) {
      const a = el(
        'article',
        undefined,
        x.done ? 'done' : ''
      );

      const row = el('div', undefined, 'row');

      const check = el('input');
      check.type = 'checkbox';
      check.checked = x.done;

      check.setAttribute(
        'aria-label',
        'Куплено: ' + x.name
      );

      check.onchange = act(async () => {
        try {
          await saveField(id, {
            done: check.checked
          });
        } catch (e) {
          check.checked = x.done;
          throw e;
        }
      });

      const info = el('div', undefined, 'grow');

      info.append(
        el('div', x.name, 'name'),
        el('div', x.qty, 'qty')
      );

      if (x.note) {
        info.append(
          el('div', '💬 ' + x.note, 'note')
        );
      }

      row.append(
        check,
        info,
        btn('✎', () => {
          editing = id;
          render();
        })
      );

      a.append(row);

      if (editing === id) {
        const f = el('form', undefined, 'fields');

        const name = el('input');
        const qty = el('input');
        const note = el('input');

        name.value = x.name;
        name.required = true;
        name.maxLength = 120;

        qty.value = x.qty;
        qty.maxLength = 80;

        note.value = x.note || '';
        note.maxLength = 1000;
        note.placeholder = 'Комментарий';

        name.setAttribute('aria-label', 'Название');
        qty.setAttribute('aria-label', 'Количество');
        note.setAttribute('aria-label', 'Комментарий');

        const c = el('select');
        categories(c);
        c.value = x.cat;

        const s = el(
          'button',
          'Сохранить',
          'primary'
        );

        f.append(
          name,
          qty,
          note,
          c,
          s,
          btn('Отмена', () => {
            editing = null;
            render();
          }),
          btn('Удалить', async () => {
            if (confirm('Удалить этот продукт?')) {
              editing = null;
              await removeItem(id);
            }
          })
        );

        f.onsubmit = act(async e => {
          e.preventDefault();

          if (!name.value.trim()) return;

          editing = null;

          await saveField(id, {
            name: name.value.trim(),
            qty: qty.value.trim(),
            note: note.value.trim(),
            cat: c.value
          });
        });

        a.append(f);
      }

      list.append(a);
    }
  }

  if (!list.childElementCount) {
    list.append(
      el('p', 'Нет подходящих продуктов.')
    );
  }
}

$('search').oninput = render;

for (const b of $('filters').querySelectorAll('button')) {
  b.onclick = () => {
    filter = b.dataset.filter;

    for (const x of $('filters').querySelectorAll('button')) {
      x.classList.toggle('active', x === b);
    }

    render();
  };
}

$('addForm').onsubmit = act(async e => {
  e.preventDefault();

  const name = $('newName').value.trim();

  if (!name) return;

  await addItem({
    name,
    qty: $('newQty').value.trim(),
    cat: $('newCat').value,
    note: $('newNote').value.trim(),
    done: false
  });

  e.target.reset();
  e.target.closest('details').open = false;
});

function local() {
  try {
    items =
      JSON.parse(localStorage.getItem(key)) ||
      structuredClone(seed);
  } catch {
    items = structuredClone(seed);
  }

  const persist = () => {
    localStorage.setItem(
      key,
      JSON.stringify(items)
    );
    render();
  };

  saveField = async (id, p) => {
    Object.assign(items[id], p);
    persist();
  };

  addItem = async x => {
    items[
      crypto.randomUUID?.() ||
      Date.now().toString()
    ] = x;
    persist();
  };

  removeItem = async id => {
    delete items[id];
    persist();
  };

  $('status').textContent =
    'Демо · сохранение только на этом устройстве';

  render();
}

async function cloud() {
  $('app').classList.add('hidden');
  $('login').classList.add('hidden');
  $('logout').classList.add('hidden');

  $('status').textContent = 'Подключение…';

  const code = location.hash.slice(1);

  if (!/^[a-f0-9]{48}$/.test(code)) {
    $('status').textContent =
      'Откройте полную семейную ссылку';
    return;
  }

  const base =
    'https://www.gstatic.com/firebasejs/10.14.1/';

  const [
    { initializeApp },
    { getAuth, signInAnonymously },
    {
      getDatabase,
      ref,
      onValue,
      update,
      push,
      remove,
      runTransaction
    }
  ] = await Promise.all([
    import(base + 'firebase-app.js'),
    import(base + 'firebase-auth.js'),
    import(base + 'firebase-database.js')
  ]);

  const app = initializeApp(window.FIREBASE_CONFIG);
  const auth = getAuth(app);
  const db = getDatabase(app);

  const path = 'lists/' + code;
  const root = ref(db, path);
  const list = ref(db, path + '/items');

  await auth.authStateReady();

  if (!auth.currentUser) {
    await signInAnonymously(auth);
  }

  saveField = async (id, p) =>
    update(ref(db, path + '/items/' + id), p);

  addItem = async x => {
    await push(list, x);
  };

  removeItem = async id =>
    remove(ref(db, path + '/items/' + id));

  await runTransaction(root, v =>
    v?.initialized
      ? v
      : { initialized: true, items: seed }
  );

  onValue(
    list,
    s => {
      items = s.val() || {};
      render();
      $('app').classList.remove('hidden');
    },
    e => {
      error(e);
      $('status').textContent = 'Ошибка доступа';
    }
  );

  onValue(
    ref(db, '.info/connected'),
    s => {
      $('status').textContent = s.val()
        ? '● Общий список · онлайн'
        : '○ Нет связи · изменения ожидают отправки';
    }
  );
}

if (window.FIREBASE_CONFIG) {
  cloud().catch(e => {
    error(e);
    $('status').textContent = 'Ошибка подключения';
  });
} else {
  local();
}

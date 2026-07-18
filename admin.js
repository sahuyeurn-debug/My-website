let currentTab = 'khmer_words';
let editIndex = -1;

const TAB_DATA = {
  khmer_words: { title: '<i class="ph ph-text-aa"></i> ពាក្យទូទៅ', key: 'admin_khmer_words', data: KHMER_WORDS },
  science: { title: '<i class="ph ph-flask"></i> វិទ្យាសាស្ត្រ', key: 'admin_science_questions', data: SCIENCE_QUESTIONS },
  sort: { title: '<i class="ph ph-sort-ascending"></i> តម្រៀបប្រយោគ', key: 'admin_sort_sentences', data: SORT_SENTENCES },
  bomb: { title: '<i class="ph ph-bomb"></i> ហុចគ្រាប់បែក', key: 'admin_bomb_categories', data: BOMB_CATEGORIES },
  fishing: { title: '<i class="ph ph-fish"></i> ពាក្យស្ទូចត្រី', key: 'admin_fishing_words', data: FISHING_WORDS },
  color: { title: '<i class="ph ph-palette"></i> ពណ៌', key: 'admin_color_data', data: COLORS_DATA },
  tf: { title: '<i class="ph ph-check-square"></i> ត្រូវ ឬ ខុស', key: 'admin_tf_data', data: TRUE_FALSE_DATA },
  clap: { title: '<i class="ph ph-hands-clapping"></i> ទះដៃ ឬមិនទះដៃ', key: 'admin_clap_data', data: CLAP_DATA },
  student_lists: { title: '<i class="ph ph-users"></i> បញ្ជីឈ្មោះសិស្ស', key: 'admin_student_lists', data: [] }
};

window.onload = () => {
  renderData();
};

function switchTab(tabId) {
  currentTab = tabId;
  document.querySelectorAll('.menu-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(tabId)) {
      btn.classList.add('active');
    }
  });
  
  if (tabId === 'settings') {
    document.getElementById('current-tab-title').innerHTML = '<i class="ph ph-gear"></i> ការកំណត់ប្រព័ន្ធ';
    renderSettings();
  } else {
    // Dynamically load student lists from localStorage
    if (tabId === 'student_lists') {
      const lsRaw = localStorage.getItem('studentLists') || '{"បញ្ជីទី១": "សុខ\\nសៅ\\nម៉ៅ\\nចាន់\\nដារ៉ា\\nពិសិដ្ឋ"}';
      let obj = {};
      try { obj = JSON.parse(lsRaw); } catch(e) { obj = {"បញ្ជីទី១": ""}; }
      TAB_DATA['student_lists'].data = Object.keys(obj).map(k => ({ name: k, content: obj[k] }));
    }

    document.getElementById('current-tab-title').innerHTML = TAB_DATA[tabId].title;
    const ctrlRow = document.querySelector('.controls-row');
    if (ctrlRow) ctrlRow.style.display = 'flex';
    renderData();
  }
}

function renderSettings() {
  const container = document.getElementById('data-list');
  const ctrlRow = document.querySelector('.controls-row');
  if (ctrlRow) ctrlRow.style.display = 'none';

  container.innerHTML = `
    <div class="data-item" style="flex-direction:column; align-items:flex-start; gap:12px;">
      <h3 style="margin:0; display:flex; align-items:center; gap:8px;"><i class="ph ph-image"></i> ប្តូរផ្ទៃខាងក្រោយ (Desktop Background)</h3>
      <input type="file" id="admin-bg-upload" accept="image/*" onchange="adminChangeBackground(event)">
      <small style="color:var(--admin-text-muted);">រូបភាពនឹងត្រូវរក្សាទុកសម្រាប់ប្រើប្រាស់នៅក្នុង Desktop Classroom របស់អ្នក។</small>
    </div>
    
    <div class="data-item" style="flex-direction:column; align-items:flex-start; gap:12px; border-color:#FEE2E2; background:#FEF2F2;">
      <h3 style="margin:0; color:var(--admin-danger); display:flex; align-items:center; gap:8px;"><i class="ph ph-warning-circle"></i> លុបពិន្ទុចាស់ (Clear High Scores)</h3>
      <button class="btn-primary" style="background:var(--admin-danger);" onclick="adminClearScores()"><i class="ph ph-trash"></i> លុបពិន្ទុហ្គេមទាំងអស់</button>
    </div>
  `;
}

function adminChangeBackground(e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      localStorage.setItem('savedBackground', ev.target.result);
      showToast("បានផ្លាស់ប្តូរផ្ទៃខាងក្រោយសម្រាប់ Classroom Desktop!");
    };
    reader.readAsDataURL(file);
  }
}



function adminClearScores() {
  let count = 0;
  Object.keys(localStorage).forEach(key => {
    if (key.endsWith('-score')) {
      localStorage.removeItem(key);
      count++;
    }
  });
  showToast("បានលុបពិន្ទុចំនួន " + count + " រួចរាល់!");
}

function renderData() {
  const container = document.getElementById('data-list');
  container.innerHTML = '';
  const data = TAB_DATA[currentTab].data;
  
  if (data.length === 0) {
    container.innerHTML = '<div style="text-align:center; padding: 20px; color: var(--text-muted);">មិនទាន់មានទិន្នន័យទេ</div>';
    return;
  }
  
  data.forEach((item, index) => {
    const el = document.createElement('div');
    el.className = 'data-item';
    
    let displayHtml = '';
    const getAdminVisualHtml = (str) => {
      if (str && str.startsWith('data:image')) {
        return `<img src="${str}" style="max-height:24px; border-radius:4px; vertical-align:middle;">`;
      }
      return str || '';
    };

    if (currentTab === 'khmer_words') displayHtml = `<div class="q-text" style="font-weight:600; font-size:16px;">${item.word}</div><div style="font-size:13px; color:var(--admin-text-muted);">Visual: ${getAdminVisualHtml(item.emoji)}</div>`;
    else if (currentTab === 'science') displayHtml = `<div class="q-text" style="font-weight:600;">${item.q}</div><div style="font-size:13px; color:var(--admin-text-muted);">Visual: ${getAdminVisualHtml(item.emoji)} | ចម្លើយ: ${item.choices.join(', ')} (ត្រូវ: ${item.choices[item.answer]})</div>`;
    else if (currentTab === 'sort') displayHtml = `<div class="q-text" style="font-weight:600;">${item.sentence.join(' ')}</div>`;
    else if (currentTab === 'bomb') displayHtml = `<div class="q-text" style="font-weight:600;">${item.name}</div><div style="font-size:13px; color:var(--admin-success);"><i class="ph ph-check-circle"></i> ${item.words.join(', ')}</div><div style="font-size:13px; color:var(--admin-danger);"><i class="ph ph-x-circle"></i> ${item.wrong.join(', ')}</div>`;
    else if (currentTab === 'fishing') displayHtml = `<div class="q-text" style="font-weight:600;">${item}</div>`;
    else if (currentTab === 'color') displayHtml = `<div class="q-text" style="font-weight:600; display:flex; align-items:center; gap:8px;"><span style="display:inline-block; width:16px; height:16px; background:${item.hex}; border-radius:4px; border:1px solid var(--admin-border);"></span>${item.name}</div>`;
    else if (currentTab === 'tf') displayHtml = `<div class="q-text" style="font-weight:600;">${item.q}</div><div style="font-size:13px; font-weight:500; color:${item.isTrue ? 'var(--admin-success)' : 'var(--admin-danger)'};"><i class="ph ${item.isTrue ? 'ph-check-circle' : 'ph-x-circle'}"></i> ${item.isTrue ? 'ត្រូវ' : 'ខុស'}</div>`;
    else if (currentTab === 'clap') displayHtml = `<div class="q-text" style="font-weight:600;">${item.word}</div><div style="font-size:13px; font-weight:500; color:${item.canEat ? 'var(--admin-success)' : 'var(--admin-text-muted)'};"><i class="ph ${item.canEat ? 'ph-hands-clapping' : 'ph-hand-palm'}"></i> ${item.canEat ? 'ទះដៃ' : 'មិនទះ'}</div>`;
    else if (currentTab === 'student_lists') displayHtml = `<div class="q-text" style="font-weight:600;"><i class="ph ph-users" style="color:var(--admin-primary); margin-right:4px;"></i> ${item.name}</div><div style="font-size:13px; color:var(--admin-text-muted);">${item.content.split('\\n').filter(x=>x.trim()).length} នាក់</div>`;

    el.innerHTML = `
      <div class="data-content">${displayHtml}</div>
      <div class="data-actions">
        <button class="btn-sm btn-edit" onclick="editData(${index})"><i class="ph ph-pencil-simple"></i> កែប្រែ</button>
        <button class="btn-sm btn-del" onclick="deleteData(${index})"><i class="ph ph-trash"></i> លុប</button>
      </div>
    `;
    container.appendChild(el);
  });
}

function openAddForm() {
  editIndex = -1;
  document.getElementById('form-title').innerHTML = 'បន្ថែមថ្មី - ' + TAB_DATA[currentTab].title;
  buildFormFields();
  document.getElementById('form-modal').classList.remove('hidden');
}

function editData(index) {
  editIndex = index;
  document.getElementById('form-title').innerHTML = 'កែប្រែ - ' + TAB_DATA[currentTab].title;
  buildFormFields(TAB_DATA[currentTab].data[index]);
  document.getElementById('form-modal').classList.remove('hidden');
}

function buildFormFields(item = null) {
  const fields = document.getElementById('form-fields');
  
  const emojiFieldHtml = `
    <div class="form-group">
      <label><i class="ph ph-image"></i> រូបភាព (Image)</label>
      <input type="file" id="f-image-file" accept="image/*" onchange="handleImageUpload(event)" style="margin-bottom: 8px;">
      <input type="hidden" id="f-image-base64" value="${item && item.emoji && item.emoji.startsWith('data:image') ? item.emoji : ''}">
      <input type="hidden" id="f-emoji" value="${item && item.emoji && !item.emoji.startsWith('data:image') ? item.emoji : ''}">
      <div id="f-image-preview" style="margin-top: 8px;">
        ${item && item.emoji && item.emoji.startsWith('data:image') ? `<img src="${item.emoji}" style="max-height: 50px; border-radius: 4px;">` : (item && item.emoji ? `<span style="font-size:24px;">${item.emoji}</span>` : '')}
      </div>
    </div>
  `;

  if (currentTab === 'khmer_words') {
    fields.innerHTML = `
      ${emojiFieldHtml}
      <div class="form-group"><label>ពាក្យ</label><input type="text" id="f-word" value="${item ? item.word : ''}"></div>
    `;
  } else if (currentTab === 'science') {
    fields.innerHTML = `
      ${emojiFieldHtml}
      <div class="form-group"><label>សំណួរ</label><input type="text" id="f-q" value="${item ? item.q : ''}"></div>
      <div class="form-group"><label>ចម្លើយទាំង ៤ (សរសេរដាច់គ្នាដោយក្បៀស ,)</label><input type="text" id="f-choices" value="${item ? item.choices.join(',') : ''}"></div>
      <div class="form-group"><label>លេខរៀងចម្លើយត្រូវ (0 ដល់ 3)</label><input type="number" id="f-answer" max="3" min="0" value="${item ? item.answer : '0'}" style="width:100%; padding:12px;"></div>
    `;
  } else if (currentTab === 'sort') {
    fields.innerHTML = `
      <div class="form-group"><label>ពាក្យក្នុងប្រយោគ (សរសេរដាច់គ្នាដោយក្បៀស ,)</label><input type="text" id="f-words" value="${item ? item.sentence.join(',') : ''}"></div>
    `;
  } else if (currentTab === 'bomb') {
    fields.innerHTML = `
      <div class="form-group"><label>ប្រធានបទ</label><input type="text" id="f-name" value="${item ? item.name : ''}"></div>
      <div class="form-group"><label>ពាក្យត្រូវ (សរសេរដាច់គ្នាដោយក្បៀស ,)</label><input type="text" id="f-words" value="${item ? item.words.join(',') : ''}"></div>
      <div class="form-group"><label>ពាក្យខុស (សរសេរដាច់គ្នាដោយក្បៀស ,)</label><input type="text" id="f-wrong" value="${item ? item.wrong.join(',') : ''}"></div>
    `;
  } else if (currentTab === 'fishing') {
    fields.innerHTML = `
      <div class="form-group"><label>ពាក្យ</label><input type="text" id="f-word" value="${item ? item : ''}"></div>
    `;
  } else if (currentTab === 'color') {
    const swatches = [
      { name: 'ក្រហម', hex: '#EF4444' }, { name: 'ក្រហមចាស់', hex: '#991B1B' }, { name: 'ឈាមជ្រូក', hex: '#7F1D1D' },
      { name: 'ទឹកក្រូច', hex: '#F97316' }, { name: 'ទឹកក្រូចខ្ចី', hex: '#FDBA74' },
      { name: 'លឿង', hex: '#FACC15' }, { name: 'លឿងទុំ', hex: '#F59E0B' }, { name: 'លឿងខ្ចី', hex: '#FEF08A' },
      { name: 'បៃតងខ្ចី', hex: '#84CC16' }, { name: 'បៃតង', hex: '#22C55E' }, { name: 'បៃតងចាស់', hex: '#059669' }, { name: 'ត្បូងមរកត', hex: '#10B981' },
      { name: 'ខៀវស្រាល', hex: '#BAE6FD' }, { name: 'ផ្ទៃមេឃ', hex: '#0EA5E9' }, { name: 'ទឹកប៊ិច', hex: '#0369A1' },
      { name: 'ខៀវ', hex: '#3B82F6' }, { name: 'ខៀវចាស់', hex: '#1D4ED8' }, 
      { name: 'ស្វាយ', hex: '#8B5CF6' }, { name: 'ស្វាយចាស់', hex: '#5B21B6' },
      { name: 'ផ្កាឈូក', hex: '#EC4899' }, { name: 'ផ្កាឈូកខ្ចី', hex: '#F472B6' }, { name: 'ស៊ីលៀប', hex: '#D946EF' },
      { name: 'ស', hex: '#FFFFFF' }, { name: 'ប្រាក់', hex: '#D1D5DB' }, { name: 'ប្រផេះ', hex: '#9CA3AF' }, { name: 'ប្រផេះចាស់', hex: '#4B5563' }, { name: 'ខ្មៅ', hex: '#000000' }, 
      { name: 'ត្នោត', hex: '#92400E' }, { name: 'សូកូឡា', hex: '#713F12' }, { name: 'មាស', hex: '#EAB308' }
    ];
    
    // If editing an existing color that is not in the preset list, add it dynamically
    if (item && item.hex && !swatches.find(s => s.hex.toUpperCase() === item.hex.toUpperCase())) {
      swatches.unshift({ name: item.name || 'ពណ៌ផ្សេង', hex: item.hex });
    }

    fields.innerHTML = `
      <div class="form-group"><label>ឈ្មោះពណ៌</label><input type="text" id="f-name" value="${item ? item.name : ''}"></div>
      <div class="form-group">
        <label>ជ្រើសរើសពណ៌ (Choose Color)</label>
        <input type="hidden" id="f-hex" value="${item ? item.hex : '#EF4444'}">
        <div id="swatch-container" style="display:flex; flex-wrap:wrap; gap:12px; margin-top:8px;">
          ${swatches.map(s => `
            <div class="color-swatch-wrapper" style="display:flex; flex-direction:column; align-items:center; gap:4px; width:50px;">
              <div class="color-swatch ${item && item.hex === s.hex ? 'selected' : (!item && s.hex==='#EF4444' ? 'selected' : '')}" 
                   data-hex="${s.hex}" data-name="${s.name}" 
                   style="width:36px; height:36px; border-radius:50%; background:${s.hex}; border: 2px solid ${s.hex === '#FFFFFF' ? '#E5E7EB' : 'transparent'}; cursor:pointer; box-shadow: 0 1px 3px rgba(0,0,0,0.1);" 
                   onclick="selectColorSwatch(this, '${s.hex}', '${s.name}')"></div>
              <span style="font-size:11px; text-align:center; color:var(--admin-text-muted); font-weight:500;">${s.name}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (currentTab === 'tf') {
    fields.innerHTML = `
      <div class="form-group"><label>សំណួរ</label><input type="text" id="f-q" value="${item ? item.q : ''}"></div>
      <div class="form-group"><label>ចម្លើយ</label>
        <select id="f-true"><option value="true" ${item && item.isTrue ? 'selected' : ''}>ត្រូវ</option><option value="false" ${item && !item.isTrue ? 'selected' : ''}>ខុស</option></select>
      </div>
    `;
  } else if (currentTab === 'clap') {
    fields.innerHTML = `
      <div class="form-group"><label>ពាក្យ</label><input type="text" id="f-word" value="${item ? item.word : ''}"></div>
      <div class="form-group"><label>ទះដៃទេ?</label>
        <select id="f-clap"><option value="true" ${item && item.canEat ? 'selected' : ''}>👏 ទះដៃ</option><option value="false" ${item && !item.canEat ? 'selected' : ''}>🙅 មិនទះ</option></select>
      </div>
    `;
  } else if (currentTab === 'student_lists') {
    fields.innerHTML = `
      <div class="form-group"><label>ឈ្មោះបញ្ជី (ឧ. ថ្នាក់ទី ៤ក)</label><input type="text" id="f-name" value="${item ? item.name : ''}" placeholder="បញ្ចូលឈ្មោះបញ្ជីទីនេះ..."></div>
      <div class="form-group"><label>ឈ្មោះសិស្ស (សរសេរមួយបន្ទាត់ មួយឈ្មោះ)</label><textarea id="f-content" style="height:150px;" placeholder="សុខ\nសៅ\nម៉ៅ...">${item ? item.content : ''}</textarea></div>
    `;
  }
}

function selectColorSwatch(el, hex, name) {
  document.getElementById('f-hex').value = hex;
  document.getElementById('f-name').value = name; // Auto-fill the Khmer name
  document.querySelectorAll('.color-swatch').forEach(sw => {
    sw.style.outline = 'none';
    sw.classList.remove('selected');
  });
  el.style.outline = '3px solid var(--admin-primary)';
  el.style.outlineOffset = '2px';
  el.classList.add('selected');
}

function handleImageUpload(e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      document.getElementById('f-image-base64').value = ev.target.result;
      document.getElementById('f-image-preview').innerHTML = `<img src="${ev.target.result}" style="max-height: 50px; border-radius: 4px;">`;
      document.getElementById('f-emoji').value = ''; // clear text emoji if image uploaded
    };
    reader.readAsDataURL(file);
  }
}

function saveData() {
  let newItem;
  try {
    let finalEmoji = '';
    const base64Input = document.getElementById('f-image-base64');
    const textEmojiInput = document.getElementById('f-emoji');
    if (base64Input && base64Input.value) {
      finalEmoji = base64Input.value;
    } else if (textEmojiInput) {
      finalEmoji = textEmojiInput.value;
    }

    if (currentTab === 'khmer_words') {
      newItem = { emoji: finalEmoji, word: document.getElementById('f-word').value };
      if(!newItem.word) throw "empty";
    } else if (currentTab === 'science') {
      newItem = { 
        emoji: finalEmoji, q: document.getElementById('f-q').value,
        choices: document.getElementById('f-choices').value.split(',').map(s=>s.trim()), answer: parseInt(document.getElementById('f-answer').value)
      };
      if(!newItem.q || newItem.choices.length < 2) throw "empty";
    } else if (currentTab === 'sort') {
      newItem = { sentence: document.getElementById('f-words').value.split(',').map(s=>s.trim()) };
      if(newItem.sentence.length < 2) throw "empty";
    } else if (currentTab === 'bomb') {
      newItem = { 
        name: document.getElementById('f-name').value,
        words: document.getElementById('f-words').value.split(',').map(s=>s.trim()),
        wrong: document.getElementById('f-wrong').value.split(',').map(s=>s.trim())
      };
      if(!newItem.name || newItem.words.length === 0) throw "empty";
    } else if (currentTab === 'fishing') {
      newItem = document.getElementById('f-word').value;
      if(!newItem) throw "empty";
    } else if (currentTab === 'color') {
      newItem = { name: document.getElementById('f-name').value, hex: document.getElementById('f-hex').value };
      if(!newItem.name) throw "empty";
    } else if (currentTab === 'tf') {
      newItem = { q: document.getElementById('f-q').value, isTrue: document.getElementById('f-true').value === 'true' };
      if(!newItem.q) throw "empty";
    } else if (currentTab === 'clap') {
      newItem = { word: document.getElementById('f-word').value, canEat: document.getElementById('f-clap').value === 'true' };
      if(!newItem.word) throw "empty";
    } else if (currentTab === 'student_lists') {
      newItem = { name: document.getElementById('f-name').value.trim(), content: document.getElementById('f-content').value.trim() };
      if(!newItem.name || !newItem.content) throw "empty";
    }
    
    if (editIndex === -1) {
      TAB_DATA[currentTab].data.push(newItem);
    } else {
      TAB_DATA[currentTab].data[editIndex] = newItem;
    }
    
    if (currentTab === 'student_lists') {
      const obj = {};
      TAB_DATA['student_lists'].data.forEach(item => { obj[item.name] = item.content; });
      localStorage.setItem('studentLists', JSON.stringify(obj));
    } else {
      localStorage.setItem(TAB_DATA[currentTab].key, JSON.stringify(TAB_DATA[currentTab].data));
    }
    closeForm();
    renderData();
  } catch(e) {
    showToast("មានកំហុស ឬមិនបានបំពេញព័ត៌មានគ្រប់គ្រាន់!");
  }
}

let confirmCallback = null;

function deleteData(index) {
  openConfirm('តើអ្នកពិតជាចង់លុបទិន្នន័យនេះមែនទេ?', () => {
    TAB_DATA[currentTab].data.splice(index, 1);
    
    if (currentTab === 'student_lists') {
      const obj = {};
      TAB_DATA['student_lists'].data.forEach(item => { obj[item.name] = item.content; });
      localStorage.setItem('studentLists', JSON.stringify(obj));
    } else {
      localStorage.setItem(TAB_DATA[currentTab].key, JSON.stringify(TAB_DATA[currentTab].data));
    }
    
    renderData();
  });
}

function resetAllData() {
  openConfirm('ការសម្អាតនេះនឹងលុបទិន្នន័យដែលអ្នកធ្លាប់បានបន្ថែមចេញទាំងអស់! យល់ព្រមទេ?', () => {
    Object.values(TAB_DATA).forEach(t => localStorage.removeItem(t.key));
    location.reload();
  });
}

function closeForm() {
  document.getElementById('form-modal').classList.add('hidden');
}

function openConfirm(msg, callback) {
  document.getElementById('confirm-msg').textContent = msg;
  confirmCallback = callback;
  document.getElementById('confirm-modal').classList.remove('hidden');
}

function closeConfirm() {
  document.getElementById('confirm-modal').classList.add('hidden');
  confirmCallback = null;
}

function executeConfirm() {
  if(confirmCallback) confirmCallback();
  closeConfirm();
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.style.bottom = '20px';
  setTimeout(() => {
    toast.style.bottom = '-100px';
  }, 3000);
}

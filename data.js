// ====================================================
// data.js - ទិន្នន័យ Game សម្រាប់សិស្សបឋមសិក្សា (ដកស្រង់ពី PDF)
// ====================================================

// ទិន្នន័យសម្រាប់ល្បែង៖ ទាយអក្សរ និង ទះពាក្យ
let KHMER_WORDS = [
  { word: 'ក្អែក', emoji: '🐦' },
  { word: 'ខ្លា', emoji: '🐯' },
  { word: 'គោ', emoji: '🐄' },
  { word: 'ឆ្កែ', emoji: '🐕' },
  { word: 'ជ្រូក', emoji: '🐷' },
  { word: 'ឈើ', emoji: '🌳' },
  { word: 'ដំរី', emoji: '🐘' },
  { word: 'ផ្ទះ', emoji: '🏡' },
  { word: 'សៀវភៅ', emoji: '📚' },
  { word: 'ឡាន', emoji: '🚌' },
  { word: 'ផ្លែប៉ោម', emoji: '🍎' },
  { word: 'ចេក', emoji: '🍌' },
  { word: 'ឆ្មា', emoji: '🐈' },
  { word: 'ត្រី', emoji: '🐟' },
  { word: 'ទូរស័ព្ទ', emoji: '📱' },
  { word: 'ខ្មៅដៃ', emoji: '✏️' },
  { word: 'កាបូប', emoji: '🎒' },
  { word: 'ព្រះអាទិត្យ', emoji: '☀️' },
  { word: 'ផ្កាយ', emoji: '⭐' },
  { word: 'សាលារៀន', emoji: '🏫' },
  { word: 'កង់', emoji: '🚲' },
  { word: 'ទន្សាយ', emoji: '🐰' },
  { word: 'មេអំបៅ', emoji: '🦋' },
  { word: 'ផ្កា', emoji: '🌸' },
  { word: 'ទឹកដោះគោ', emoji: '🥛' }
];

// ទិន្នន័យសម្រាប់ល្បែងទី ៦៤៖ រកភាពខុសគ្នា (Spot Differences)
// ផ្ទាំងទី ១ (Panel 1) ជារូបភាពធម្មតា។ ផ្ទាំងទី ២ (Panel 2) ជារូបភាពដែលមានចំណុចខុសគ្នា។
let DIFF_LEVELS = [
  {
    targetDiffs: 2, // How many differences to find
    items: [
      // Base items for both panels
      { emoji: '🌲', x: 20, y: 20 },
      { emoji: '🌲', x: 70, y: 30 },
      { emoji: '🏡', x: 40, y: 60 },
      { emoji: '☁️', x: 60, y: 10 },
    ],
    diffs: [
      // Items that only exist in Panel 2 (or are different)
      { emoji: '🐦', x: 25, y: 15 }, // Extra bird
      { emoji: '🐕', x: 50, y: 80 }  // Extra dog
    ]
  },
  {
    targetDiffs: 3,
    items: [
      { emoji: '🌊', x: 10, y: 70 },
      { emoji: '🌊', x: 40, y: 75 },
      { emoji: '🌊', x: 70, y: 70 },
      { emoji: '☀️', x: 80, y: 10 },
      { emoji: '🐟', x: 20, y: 80 },
    ],
    diffs: [
      { emoji: '⛵', x: 50, y: 60 },
      { emoji: '🐟', x: 80, y: 85 },
      { emoji: '☁️', x: 30, y: 15 }
    ]
  },
  {
    targetDiffs: 3,
    items: [
      { emoji: '🌸', x: 20, y: 50 },
      { emoji: '🌸', x: 50, y: 40 },
      { emoji: '🌸', x: 80, y: 60 },
      { emoji: '🦋', x: 30, y: 30 },
      { emoji: '🐝', x: 60, y: 20 },
    ],
    diffs: [
      { emoji: '🐞', x: 80, y: 30 },
      { emoji: '🌻', x: 50, y: 70 },
      { emoji: '🐛', x: 20, y: 80 }
    ]
  }
];

// ===== សំណួរវិទ្យាសាស្ត្រ (Science Quiz) =====
let SCIENCE_QUESTIONS = [
  { q: 'តើព្រះអាទិត្យជាអ្វី?', choices: ['ផ្កាយ', 'ភ្លើង', 'ចន្ទ', 'ដី'], answer: 0, emoji: '☀️' },
  { q: 'តើសត្វអ្វីធំជាងគេនៅផែនដី?', choices: ['ខ្លា', 'ដំរី', 'ក្រពើ', 'ទន្សាយ'], answer: 1, emoji: '🐘' },
  { q: 'តើរុក្ខជាតិត្រូវការអ្វីដើម្បីធំ?', choices: ['ប្រេង', 'ទឹក+ពន្លឺ', 'ខ្យល់', 'ភ្លើង'], answer: 1, emoji: '🌱' },
  { q: 'តើទឹកកកកើតពីអ្វី?', choices: ['ទឹក', 'ដី', 'ខ្យល់', 'ថ្ម'], answer: 0, emoji: '🧊' },
  { q: 'តើផែនដីមានរាងដូចម្ដេច?', choices: ['ជ្រុង', 'មូល', 'សំប៉ែត', 'ត្រីកោណ'], answer: 1, emoji: '🌍' },
  { q: 'តើសត្វអ្វីអាចហោះបាន?', choices: ['ត្រី', 'ឆ្កែ', 'បក្សី', 'ជ្រូក'], answer: 2, emoji: '🦅' },
  { q: 'តើមនុស្សដកដង្ហើមយកអុកស៊ីសែនពីណា?', choices: ['ដី', 'ទឹក', 'ភ្លើង', 'ខ្យល់'], answer: 3, emoji: '💨' },
  { q: 'តើព្រះចន្ទលេចឡើងនៅពេលណា?', choices: ['ព្រឹក', 'យប់', 'ថ្ងៃត្រង់', 'រសៀល'], answer: 1, emoji: '🌙' },
  { q: 'តើសត្វអ្វីរស់នៅក្នុងទឹក?', choices: ['ត្រី', 'សត្វគោ', 'មាន់', 'ឆ្មា'], answer: 0, emoji: '🐟' },
  { q: 'តើទឹកសមុទ្រមានរសជាតិយ៉ាងដូចម្ដេច?', choices: ['ផ្អែម', 'សាប', 'ប្រៃ', 'ជូរ'], answer: 2, emoji: '🌊' }
];

// ===== តម្រៀបប្រយោគ (Sort Sentence - New PDF Game) =====
let SORT_SENTENCES = [
  { sentence: ['ខ្ញុំ', 'ទៅ', 'សាលា', 'រៀន'] },
  { sentence: ['ម៉ាក់', 'ទិញ', 'នំ', 'ឆ្ងាញ់'] },
  { sentence: ['ប៉ា', 'ជិះ', 'ឡាន', 'ពណ៌ក្រហម'] },
  { sentence: ['សុខា', 'លេង', 'បាល់', 'ទាត់'] },
  { sentence: ['ឆ្មា', 'ចាប់', 'កណ្ដុរ', 'តូច'] },
  { sentence: ['យាយ', 'ហូប', 'បាយ', 'ពេលព្រឹក'] },
  { sentence: ['ពូ', 'ដាំ', 'ដើមឈើ', 'ធំ'] },
  { sentence: ['សត្វ', 'បក្សី', 'ហើរ', 'លើមេឃ'] },
  { sentence: ['កុមារ', 'ចូលចិត្ត', 'អាន', 'សៀវភៅ'] },
  { sentence: ['ផ្កា', 'រីក', 'ស្អាត', 'ណាស់'] }
];

// ===== Memory Cards (ផ្គូផ្គង) =====
let MEMORY_ITEMS = ['🍎', '🍌', '🚗', '✈️', '🐶', '🐱'];

// ==========================================
// ===== BATCH 3 DATA (5 NEW PDF GAMES) =====
// ==========================================

// ===== ល្បែងទី ៨២: ហុចគ្រាប់បែក (Bomb Game) =====
let BOMB_CATEGORIES = [
  { name: 'សត្វ', words: ['ឆ្កែ', 'ឆ្មា', 'គោ', 'ដំរី', 'ខ្លា', 'សេះ', 'ទន្សាយ', 'ក្រពើ', 'ស្វា', 'មាន់'], wrong: ['ឡាន', 'តុ', 'សៀវភៅ', 'ផ្លែប៉ោម', 'ទូរស័ព្ទ', 'ផ្ទះ'] },
  { name: 'ផ្លែឈើ', words: ['ប៉ោម', 'ចេក', 'ក្រូច', 'ស្វាយ', 'ឪឡឹក', 'ទំពាំងបាយជូរ', 'ម្នាស់', 'ល្ហុង', 'ខ្នុរ', 'សាវម៉ាវ'], wrong: ['ឆ្កែ', 'កង់', 'ផ្ទះ', 'សាលា', 'ខ្មៅដៃ', 'សៀវភៅ'] },
  { name: 'ពណ៌', words: ['ក្រហម', 'ខៀវ', 'លឿង', 'ស', 'ខ្មៅ', 'បៃតង', 'ស្វាយ', 'ទឹកក្រូច', 'ប្រផេះ', 'ត្នោត'], wrong: ['តុក្កតា', 'កុំព្យូទ័រ', 'ទឹក', 'ដី', 'មេឃ', 'ខ្យល់'] },
  { name: 'សម្ភារៈសិក្សា', words: ['សៀវភៅ', 'ខ្មៅដៃ', 'កាបូប', 'ជ័រលុប', 'បន្ទាត់', 'ប៊ិច', 'ក្តារខៀន', 'តុ', 'កៅអី', 'ដីស'], wrong: ['ឡាន', 'ឆ្មា', 'បាយ', 'ទឹក', 'មេឃ', 'ព្រះអាទិត្យ'] },
  { name: 'យានជំនិះ', words: ['កង់', 'ម៉ូតូ', 'ឡាន', 'កប៉ាល់', 'យន្តហោះ', 'រថភ្លើង', 'ទូក'], wrong: ['សៀវភៅ', 'ឆ្កែ', 'ផ្លែប៉ោម', 'តុ', 'ផ្ទះ', 'ដើមឈើ'] }
];

// ===== ល្បែងទី ៦៥: ការនេសាទ (Fishing Game) =====
let FISHING_WORDS = ['សាលា', 'លោកគ្រូ', 'មិត្តភក្តិ', 'សៀវភៅ', 'ខ្មៅដៃ', 'កាបូប', 'កង់', 'អាន', 'សរសេរ', 'គណិតវិទ្យា', 'វិទ្យាសាស្ត្រ', 'កីឡា', 'តន្ត្រី', 'សិល្បៈ', 'លេង', 'សប្បាយ'];

// ===== ល្បែងទី ៧៣: ស្វែងរកពណ៌ (Find Color Game) =====
let COLORS_DATA = [
  { name: 'ក្រហម', hex: '#F44336' },
  { name: 'ខៀវ', hex: '#2196F3' },
  { name: 'លឿង', hex: '#FFEB3B' },
  { name: 'បៃតង', hex: '#4CAF50' },
  { name: 'ស្វាយ', hex: '#9C27B0' },
  { name: 'ទឹកក្រូច', hex: '#FF9800' },
  { name: 'ខ្មៅ', hex: '#000000' },
  { name: 'ស', hex: '#FFFFFF' }
];

// ===== ល្បែងទី ៣០: ត្រូវ ឬ ខុស (True/False Game) =====
let TRUE_FALSE_DATA = [
  { q: 'ព្រះអាទិត្យរះនៅទិសខាងលិច។', isTrue: false },
  { q: 'សត្វគោស៊ីស្មៅជាអាហារ។', isTrue: true },
  { q: 'ទឹកកកមានសភាពក្តៅខ្លាំង។', isTrue: false },
  { q: 'ត្រីរស់នៅក្នុងទឹក។', isTrue: true },
  { q: 'សត្វបក្សីមានស្លាបសម្រាប់ហោះហើរ។', isTrue: true },
  { q: '១ បូក ១ ស្មើ ៣។', isTrue: false },
  { q: 'ផែនដីមានរាងមូល។', isTrue: true },
  { q: 'សត្វឆ្កែអាចហោះបាន។', isTrue: false },
  { q: 'យើងមើលឃើញដោយប្រើភ្នែក។', isTrue: true },
  { q: 'ទឹកសមុទ្រមានរសជាតិផ្អែម។', isTrue: false },
  { q: 'សត្វដំរីមានប្រមោយវែង។', isTrue: true },
  { q: 'ពេលយប់យើងមើលឃើញព្រះអាទិត្យ។', isTrue: false }
];

// ===== ល្បែងទី ៤៥: ទះដៃ ឬ មិនទះដៃ (Clap or Don't Clap Game) =====
// ប្រធានបទ: របស់ដែលអាចញ៉ាំបាន
let CLAP_DATA = [
  { word: 'នំប៉័ង', canEat: true },
  { word: 'ថ្ម', canEat: false },
  { word: 'ចេក', canEat: true },
  { word: 'សៀវភៅ', canEat: false },
  { word: 'ទឹកដោះគោ', canEat: true },
  { word: 'ស្បែកជើង', canEat: false },
  { word: 'បាយ', canEat: true },
  { word: 'សាច់មាន់', canEat: true },
  { word: 'តុ', canEat: false },
  { word: 'ផ្លែប៉ោម', canEat: true },
  { word: 'កញ្ចក់', canEat: false },
  { word: 'ត្រីឆ្អើរ', canEat: true },
  { word: 'ខ្មៅដៃ', canEat: false },
  { word: 'ស្វាយ', canEat: true }
];

// ==========================================
// ===== INIT DATA FROM LOCALSTORAGE ========
// ==========================================
function initData() {
  if (localStorage.getItem('admin_khmer_words')) KHMER_WORDS = JSON.parse(localStorage.getItem('admin_khmer_words'));
  if (localStorage.getItem('admin_science_questions')) SCIENCE_QUESTIONS = JSON.parse(localStorage.getItem('admin_science_questions'));
  if (localStorage.getItem('admin_sort_sentences')) SORT_SENTENCES = JSON.parse(localStorage.getItem('admin_sort_sentences'));
  if (localStorage.getItem('admin_bomb_categories')) BOMB_CATEGORIES = JSON.parse(localStorage.getItem('admin_bomb_categories'));
  if (localStorage.getItem('admin_fishing_words')) FISHING_WORDS = JSON.parse(localStorage.getItem('admin_fishing_words'));
  if (localStorage.getItem('admin_color_data')) COLORS_DATA = JSON.parse(localStorage.getItem('admin_color_data'));
  if (localStorage.getItem('admin_tf_data')) TRUE_FALSE_DATA = JSON.parse(localStorage.getItem('admin_tf_data'));
  if (localStorage.getItem('admin_clap_data')) CLAP_DATA = JSON.parse(localStorage.getItem('admin_clap_data'));
}
initData();

// ==========================================
// ===== CURRICULUM HIERARCHY ===============
// ==========================================

// Configuration for generating game cards
const GAME_DEFINITIONS = {
  'guess': { title: 'ទាយអក្សរ', badge: 'អក្សរខ្មែរ', icon: '🅰️' },
  'math': { title: 'បូកលេខ', badge: 'គណិតវិទ្យា', icon: '➕' },
  'whack': { title: 'ទះពាក្យ', badge: 'រហ័សរហួន', icon: '🔨' },
  'diff': { title: 'រកភាពខុសគ្នា', badge: 'សង្កេតភ្នែក', icon: '🔍' },
  'wheel': { title: 'កងវិលសំណាង', badge: 'កម្សាន្ត', icon: '🎡' },
  'dice': { title: 'ឡុកឡាក់', badge: 'លេខនព្វន្ត', icon: '🎲' },
  'memory': { title: 'ផ្គូផ្គងរូបភាព', badge: 'ការចងចាំ', icon: '🧩' },
  'science': { title: 'វិទ្យាសាស្ត្រ', badge: 'សំណួរ-ចម្លើយ', icon: '🔬' },
  'balloon': { title: 'ប៉េងប៉ោងពាក្យ', badge: 'អក្សរខ្មែរ', icon: '🎈' },
  'sort': { title: 'តម្រៀបប្រយោគ', badge: 'អក្សរខ្មែរ', icon: '📝' },
  'bomb': { title: 'ហុចគ្រាប់បែក', badge: 'រហ័សរហួន', icon: '💣' },
  'fishing': { title: 'ការនេសាទ', badge: 'អក្សរខ្មែរ', icon: '🎣' },
  'color': { title: 'ស្វែងរកពណ៌', badge: 'សង្កេតភ្នែក', icon: '🎨' },
  'tf': { title: 'ត្រូវ ឬ ខុស', badge: 'សំណួរ-ចម្លើយ', icon: '✅' },
  'clap': { title: 'ទះដៃ ឬមិនទះដៃ', badge: 'សង្កេតភ្នែក', icon: '👏' },
  'scramble': { title: 'រៀបអក្សរ', badge: 'អក្សរខ្មែរ', icon: '🔤' },
  'traffic': { title: 'ភ្លើងស្តុប', badge: 'ឧបករណ៍', icon: '🚦' },
  'timer': { title: 'កំណត់ពេល', badge: 'ឧបករណ៍', icon: '⏳' },
  'draw': { title: 'ក្ដារខៀន', badge: 'ឧបករណ៍', icon: '🖍️' },
  'groupmaker': { title: 'បង្កើតក្រុម', badge: 'ឧបករណ៍', icon: '👥' },
  'randomize': { title: 'ចាប់ឈ្មោះ', badge: 'ឧបករណ៍', icon: '🎲' },
  'clock': { title: 'នាឡិកា', badge: 'ឧបករណ៍', icon: '🕒' },
  'calendar': { title: 'ប្រតិទិន', badge: 'ឧបករណ៍', icon: '📅' },
  'stopwatch': { title: 'នាឡិកាបញ្ឈប់', badge: 'ឧបករណ៍', icon: '⏱️' }
};

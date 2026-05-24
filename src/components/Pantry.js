import { useState, useMemo } from 'react'
import { supabase } from '../supabaseClient'

const UNITS = ['יחידות', 'גרם', 'ק"ג', 'מ"ל', 'ליטר', 'כוסות', 'כף']

const CAT_COLORS = {
  ירקות_ופירות: { bg: '#EAF3DE', text: '#3B6D11', label: '🥦 ירקות ופירות' },
  חלבי:         { bg: '#E6F1FB', text: '#185FA5', label: '🥛 חלבי' },
  בשר_ודגים:    { bg: '#FAEEDA', text: '#854F0B', label: '🥩 בשר ודגים' },
  דגנים:        { bg: '#EEEDFE', text: '#534AB7', label: '🌾 דגנים' },
  מזווה:        { bg: '#F1EFE8', text: '#5F5E5A', label: '🫙 מזווה' },
}

// storage: 'fridge' | 'freezer' | 'pantry' | 'ask'
const INGREDIENT_DB = {
  // --- בשר ודגים ---
  עוף:            { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'fridge' },
  חזה_עוף:        { cat: 'בשר_ודגים', unit: 'גרם',    storage: 'fridge' },
  בקר:            { cat: 'בשר_ודגים', unit: 'גרם',    storage: 'fridge' },
  בשר_טחון:       { cat: 'בשר_ודגים', unit: 'גרם',    storage: 'fridge' },
  כבש:            { cat: 'בשר_ודגים', unit: 'גרם',    storage: 'fridge' },
  סלמון:          { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'fridge' },
  טונה:           { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'pantry' },
  דג:             { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'fridge' },
  דגים:           { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'fridge' },
  ביצה:           { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'fridge' },
  ביצים:          { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'fridge' },
  נקניק:          { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'fridge' },
  שניצל:          { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'freezer' },
  קציצות:         { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'freezer' },
  המבורגר:        { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'freezer' },
  נגטס:           { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'freezer' },
  // --- חלבי ---
  חלב:            { cat: 'חלבי', unit: 'ליטר',   storage: 'fridge' },
  גבינה:          { cat: 'חלבי', unit: 'גרם',    storage: 'fridge' },
  חמאה:           { cat: 'חלבי', unit: 'גרם',    storage: 'fridge' },
  יוגורט:         { cat: 'חלבי', unit: 'גרם',    storage: 'fridge' },
  שמנת:           { cat: 'חלבי', unit: 'מ"ל',   storage: 'fridge' },
  מוצרלה:         { cat: 'חלבי', unit: 'גרם',    storage: 'fridge' },
  קוטג:           { cat: 'חלבי', unit: 'גרם',    storage: 'fridge' },
  פטה:            { cat: 'חלבי', unit: 'גרם',    storage: 'fridge' },
  גבינה_צהובה:    { cat: 'חלבי', unit: 'גרם',    storage: 'fridge' },
  גלידה:          { cat: 'חלבי', unit: 'יחידות', storage: 'freezer' },
  // --- ירקות ופירות ---
  עגבנייה:        { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  עגבניות:        { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  בצל:            { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'pantry' },
  שום:            { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'pantry' },
  תפוח_אדמה:      { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'pantry' },
  תפוחי_אדמה:     { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'pantry' },
  גזר:            { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  תרד:            { cat: 'ירקות_ופירות', unit: 'גרם',    storage: 'fridge' },
  חסה:            { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  פלפל:           { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  מלפפון:         { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  ברוקולי:        { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  פטריות:         { cat: 'ירקות_ופירות', unit: 'גרם',    storage: 'fridge' },
  לימון:          { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  תפוח:           { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  בננה:           { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'pantry' },
  תפוז:           { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  קישוא:          { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  חציל:           { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  אבוקדו:         { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'ask' },
  כרוב:           { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  כרובית:         { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  תירס:           { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'ask' },
  ירקות_קפואים:   { cat: 'ירקות_ופירות', unit: 'גרם',    storage: 'freezer' },
  אפונה:          { cat: 'ירקות_ופירות', unit: 'גרם',    storage: 'freezer' },
  תירס_קפוא:      { cat: 'ירקות_ופירות', unit: 'גרם',    storage: 'freezer' },
  // --- דגנים ---
  אורז:           { cat: 'דגנים', unit: 'גרם',    storage: 'pantry' },
  פסטה:           { cat: 'דגנים', unit: 'גרם',    storage: 'pantry' },
  קמח:            { cat: 'דגנים', unit: 'גרם',    storage: 'pantry' },
  לחם:            { cat: 'דגנים', unit: 'יחידות', storage: 'ask' },
  שיבולת_שועל:    { cat: 'דגנים', unit: 'גרם',    storage: 'pantry' },
  קינואה:         { cat: 'דגנים', unit: 'גרם',    storage: 'pantry' },
  קוסקוס:         { cat: 'דגנים', unit: 'גרם',    storage: 'pantry' },
  פיתה:           { cat: 'דגנים', unit: 'יחידות', storage: 'ask' },
  טורטייה:        { cat: 'דגנים', unit: 'יחידות', storage: 'ask' },
  לחמניות:        { cat: 'דגנים', unit: 'יחידות', storage: 'ask' },
  // --- מזווה ---
  שמן_זית:        { cat: 'מזווה', unit: 'מ"ל',   storage: 'pantry' },
  שמן:            { cat: 'מזווה', unit: 'מ"ל',   storage: 'pantry' },
  מלח:            { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  סוכר:           { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  חומץ:           { cat: 'מזווה', unit: 'מ"ל',   storage: 'pantry' },
  רוטב_סויה:      { cat: 'מזווה', unit: 'מ"ל',   storage: 'pantry' },
  דבש:            { cat: 'מזווה', unit: 'מ"ל',   storage: 'pantry' },
  קטשופ:          { cat: 'מזווה', unit: 'מ"ל',   storage: 'fridge' },
  חרדל:           { cat: 'מזווה', unit: 'מ"ל',   storage: 'fridge' },
  מיונז:          { cat: 'מזווה', unit: 'מ"ל',   storage: 'fridge' },
  רסק_עגבניות:    { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  שימורי_עגבניות: { cat: 'מזווה', unit: 'יחידות', storage: 'pantry' },
  שעועית:         { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  עדשים:          { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  חומוס:          { cat: 'מזווה', unit: 'גרם',    storage: 'fridge' },
  טחינה:          { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  כמון:           { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  פפריקה:         { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  קינמון:         { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  כורכום:         { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  שמרים:          { cat: 'מזווה', unit: 'גרם',    storage: 'fridge' },
  אבקת_אפייה:     { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  וניל:           { cat: 'מזווה', unit: 'יחידות', storage: 'pantry' },
  שוקולד:         { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  קקאו:           { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  שקדים:          { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  אגוזים:         { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  צימוקים:        { cat: 'מזווה', unit: 'גרם',    storage: 'pantry' },
  שמן_קוקוס:      { cat: 'מזווה', unit: 'מ"ל',   storage: 'pantry' },
  // --- קפואים נוספים ---
  קרח:             { cat: 'מזווה', unit: 'יחידות', storage: 'freezer' },
  פירות_קפואים:    { cat: 'ירקות_ופירות', unit: 'גרם',    storage: 'freezer' },
  פירות_יער:       { cat: 'ירקות_ופירות', unit: 'גרם',    storage: 'freezer' },
  פירות_יער_קפואים:{ cat: 'ירקות_ופירות', unit: 'גרם',    storage: 'freezer' },
  תות:             { cat: 'ירקות_ופירות', unit: 'גרם',    storage: 'ask' },
  תותים:           { cat: 'ירקות_ופירות', unit: 'גרם',    storage: 'ask' },
  תותים_קפואים:    { cat: 'ירקות_ופירות', unit: 'גרם',    storage: 'freezer' },
  בלוברי:          { cat: 'ירקות_ופירות', unit: 'גרם',    storage: 'freezer' },
  פטל:             { cat: 'ירקות_ופירות', unit: 'גרם',    storage: 'ask' },
  דובדבן:          { cat: 'ירקות_ופירות', unit: 'גרם',    storage: 'fridge' },
  ענבים:           { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  אבטיח:           { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'fridge' },
  מנגו:            { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'ask' },
  אננס:            { cat: 'ירקות_ופירות', unit: 'יחידות', storage: 'ask' },
  עוף_קפוא:        { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'freezer' },
  דגים_קפואים:     { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'freezer' },
  בשר_קפוא:        { cat: 'בשר_ודגים', unit: 'גרם',    storage: 'freezer' },
  פיצה_קפואה:      { cat: 'מזווה', unit: 'יחידות', storage: 'freezer' },
  ואפל:            { cat: 'דגנים', unit: 'יחידות', storage: 'freezer' },
  לחם_קפוא:        { cat: 'דגנים', unit: 'יחידות', storage: 'freezer' },
  שמנת_חמוצה:      { cat: 'חלבי', unit: 'גרם',    storage: 'fridge' },
  גבינת_שמנת:      { cat: 'חלבי', unit: 'גרם',    storage: 'fridge' },
  ריקוטה:          { cat: 'חלבי', unit: 'גרם',    storage: 'fridge' },
  ביצי_חופש:       { cat: 'בשר_ודגים', unit: 'יחידות', storage: 'fridge' },
  חלב_שקדים:       { cat: 'חלבי', unit: 'ליטר',   storage: 'fridge' },
  חלב_סויה:        { cat: 'חלבי', unit: 'ליטר',   storage: 'fridge' },
  טופו:            { cat: 'בשר_ודגים', unit: 'גרם',    storage: 'fridge' },
  פסטו:            { cat: 'מזווה', unit: 'גרם',    storage: 'fridge' },
  רוטב:            { cat: 'מזווה', unit: 'מ"ל',   storage: 'ask' },
}

const STORAGE_META = {
  fridge:  { label: '🧊 מקרר',  color: '#E6F1FB', accent: '#185FA5', icon: '🧊' },
  freezer: { label: '❄️ מקפיא', color: '#EBF3FF', accent: '#2B5CB8', icon: '❄️' },
  pantry:  { label: '🫙 מזווה', color: '#F1EFE8', accent: '#5F5E5A', icon: '🫙' },
}

function detectIngredient(name) {
  const normalized = name.trim().replace(/\s+/g, '_')
  // Freezer keywords always win — checked FIRST before any DB lookup
  if (/קפוא|קפואים|קפואה|קרח|פריזר|מקפיא|frozen|ice/.test(name)) {
    return { cat: 'מזווה', unit: 'גרם', storage: 'freezer' }
  }
  // Exact match
  if (INGREDIENT_DB[normalized]) return INGREDIENT_DB[normalized]
  // Partial match against DB keys
  for (const [key, val] of Object.entries(INGREDIENT_DB)) {
    if (normalized.includes(key) || key.includes(normalized)) return val
  }
  return null
}

// ── StorageAskModal ────────────────────────────────────────────────
function StorageAskModal({ itemName, onChoose, onCancel }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#fff', borderRadius: 18, padding: '1.75rem 1.5rem', width: 320, boxShadow: '0 12px 40px rgba(0,0,0,0.18)', direction: 'rtl' }}>
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>איפה שומרים את {itemName}?</div>
        <div style={{ fontSize: 12, color: '#999', marginBottom: 20 }}>לא הצלחנו לזהות אוטומטית — בחר מיקום אחסון</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {Object.entries(STORAGE_META).map(([key, meta]) => (
            <button key={key} onClick={() => onChoose(key)} style={{
              padding: '12px 16px', borderRadius: 10, border: `1.5px solid ${meta.accent}`,
              background: meta.color, color: meta.accent, fontSize: 14, fontWeight: 500,
              cursor: 'pointer', textAlign: 'right', transition: 'opacity 0.15s'
            }}>
              {meta.label}
            </button>
          ))}
        </div>
        <button onClick={onCancel} style={{ marginTop: 14, width: '100%', padding: '8px', border: '0.5px solid #ddd', borderRadius: 8, background: 'none', color: '#999', fontSize: 12, cursor: 'pointer' }}>
          ביטול
        </button>
      </div>
    </div>
  )
}

// ── StorageChangePill ──────────────────────────────────────────────
function StorageChangePill({ current, onChangeTo }) {
  const [open, setOpen] = useState(false)
  const meta = STORAGE_META[current]
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button onClick={() => setOpen(v => !v)} style={{
        fontSize: 10, padding: '2px 8px', borderRadius: 6,
        background: meta.color, color: meta.accent, border: `1px solid ${meta.accent}`,
        cursor: 'pointer', fontWeight: 500
      }}>
        {meta.icon} {meta.label.replace(/^. /, '')} ▾
      </button>
      {open && (
        <div style={{ position: 'absolute', top: '110%', right: 0, background: '#fff', border: '0.5px solid #e0e0e0', borderRadius: 10, boxShadow: '0 6px 20px rgba(0,0,0,0.12)', zIndex: 50, minWidth: 130, overflow: 'hidden' }}>
          {Object.entries(STORAGE_META).filter(([k]) => k !== current).map(([key, m]) => (
            <button key={key} onClick={() => { onChangeTo(key); setOpen(false) }} style={{
              display: 'block', width: '100%', padding: '8px 12px', textAlign: 'right',
              background: 'none', border: 'none', cursor: 'pointer', fontSize: 12,
              color: m.accent, fontWeight: 500
            }}>
              {m.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ── PantryCard ─────────────────────────────────────────────────────
function PantryCard({ item, onUpdateQty, onDelete, onChangeStorage }) {
  const low = item.qty <= item.low_threshold
  const c = CAT_COLORS[item.cat] || CAT_COLORS['מזווה']
  return (
    <div style={{
      background: low ? '#FCEBEB' : '#fff',
      border: `0.5px solid ${low ? '#E24B4A' : '#e0e0e0'}`,
      borderRadius: 12, padding: '10px 12px', position: 'relative', direction: 'rtl'
    }}>
      <button onClick={() => onDelete(item.id)} style={{ position: 'absolute', top: 7, left: 8, background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, color: '#aaa', lineHeight: 1 }}>×</button>
      <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 3 }}>{item.name}</div>
      <div style={{ fontSize: 13, color: low ? '#A32D2D' : '#666' }}>{item.qty} {item.unit}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '6px 0' }}>
        <button onClick={() => onUpdateQty(item, -1)} style={qtyBtnStyle}>−</button>
        <button onClick={() => onUpdateQty(item, 1)} style={qtyBtnStyle}>+</button>
      </div>
      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 6, background: c.bg, color: c.text, fontWeight: 500 }}>{c.label}</span>
        <StorageChangePill current={item.storage || 'pantry'} onChangeTo={(s) => onChangeStorage(item, s)} />
      </div>
      {low && <div style={{ fontSize: 10, marginTop: 5, background: '#F7C1C1', color: '#791F1F', padding: '2px 7px', borderRadius: 6, display: 'inline-block', fontWeight: 500 }}>⚠ נגמר בקרוב</div>}
    </div>
  )
}

// ── Section ────────────────────────────────────────────────────────
function StorageSection({ storageKey, items, onUpdateQty, onDelete, onChangeStorage }) {
  const meta = STORAGE_META[storageKey]
  if (items.length === 0) return (
    <div style={{ background: meta.color, border: `0.5px solid ${meta.accent}33`, borderRadius: 12, padding: '12px 14px', marginBottom: 16, opacity: 0.6 }}>
      <div style={{ fontSize: 13, fontWeight: 500, color: meta.accent, marginBottom: 2 }}>{meta.label}</div>
      <div style={{ fontSize: 12, color: '#aaa' }}>ריק</div>
    </div>
  )
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: meta.accent }}>{meta.label}</span>
        <span style={{ fontSize: 11, color: '#aaa', background: '#f0f0f0', padding: '1px 8px', borderRadius: 10 }}>{items.length}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
        {items.map(item => (
          <PantryCard key={item.id} item={item} onUpdateQty={onUpdateQty} onDelete={onDelete} onChangeStorage={onChangeStorage} />
        ))}
      </div>
    </div>
  )
}

// ── HouseList ──────────────────────────────────────────────────────
function HouseList({ items, grocery, onUpdateQty, onDelete, onChangeStorage, onGroceryAdd }) {
  const [search, setSearch] = useState('')
  const lowItems = items.filter(i => i.qty <= i.low_threshold)

  const filtered = search.trim().length > 0
    ? items.filter(i => i.name.includes(search.trim()))
    : items

  const sortedFiltered = [...filtered].sort((a, b) => {
    const aLow = a.qty <= a.low_threshold ? 0 : 1
    const bLow = b.qty <= b.low_threshold ? 0 : 1
    if (aLow !== bLow) return aLow - bLow
    return a.name.localeCompare(b.name, 'he')
  })

  const storageLabel = { fridge: '🧊 מקרר', freezer: '❄️ מקפיא', pantry: '🫙 מזווה' }

  return (
    <div dir="rtl">
      {lowItems.length > 0 && (
        <div style={{ background: '#FAEEDA', border: '0.5px solid #FAC775', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13, color: '#633806' }}>
          ⚠️ {lowItems.length} פריטים עומדים להיגמר —{' '}
          <button onClick={() => lowItems.forEach(i => onGroceryAdd(i.name))} style={{ ...btnStyle, fontSize: 11 }}>הוסף הכל לקניות</button>
        </div>
      )}

      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="🔍 חפש פריט..."
        style={{ width: '100%', padding: '7px 12px', border: '0.5px solid #ccc', borderRadius: 8, fontSize: 13, marginBottom: 12, boxSizing: 'border-box', textAlign: 'right' }}
      />

      <div style={{ background: '#fff', border: '0.5px solid #e0e0e0', borderRadius: 12, overflow: 'hidden' }}>
        {sortedFiltered.length === 0 && (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#aaa', fontSize: 13 }}>לא נמצאו פריטים</div>
        )}
        {sortedFiltered.map(item => {
          const low = item.qty <= item.low_threshold
          const c = CAT_COLORS[item.cat] || CAT_COLORS['מזווה']
          const inGrocery = grocery.some(g => g.name === item.name && !g.done)
          return (
            <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 14px', borderBottom: '0.5px solid #f5f5f5', background: low ? '#FFF8F8' : '#fff', direction: 'rtl' }}>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: low ? '#A32D2D' : '#111' }}>{item.name}</span>
                <span style={{ fontSize: 11, color: '#aaa', marginRight: 8 }}>{item.qty} {item.unit}</span>
              </div>
              <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 5, background: c.bg, color: c.text }}>{c.label}</span>
              <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 5, background: STORAGE_META[item.storage || 'pantry'].color, color: STORAGE_META[item.storage || 'pantry'].accent }}>
                {storageLabel[item.storage || 'pantry']}
              </span>
              {low && !inGrocery && (
                <button onClick={() => onGroceryAdd(item.name)} style={{ fontSize: 10, padding: '2px 8px', borderRadius: 6, background: '#111', color: '#fff', border: 'none', cursor: 'pointer', whiteSpace: 'nowrap' }}>+ קניות</button>
              )}
              {low && inGrocery && (
                <span style={{ fontSize: 10, color: '#aaa' }}>✓ ברשימה</span>
              )}
            </div>
          )
        })}
      </div>
      <div style={{ marginTop: 8, fontSize: 11, color: '#aaa', textAlign: 'left' }}>{items.length} פריטים סה"כ</div>
    </div>
  )
}

// ── Main Pantry Component ──────────────────────────────────────────
export default function Pantry({ items, onRefresh, onGroceryAdd, grocery = [], householdId }) {
  const [activeSection, setActiveSection] = useState('house')
  const [name, setName] = useState('')
  const [qty, setQty] = useState(1)
  const [unit, setUnit] = useState('יחידות')
  const [cat, setCat] = useState('מזווה')
  const [storage, setStorage] = useState('pantry')
  const [detected, setDetected] = useState(false)
  const [loading, setLoading] = useState(false)
  const [askStorage, setAskStorage] = useState(null) // { pendingItem }

  const lowItems = items.filter(i => i.qty <= i.low_threshold)

  const byStorage = useMemo(() => ({
    fridge:  items.filter(i => (i.storage || 'pantry') === 'fridge'),
    freezer: items.filter(i => (i.storage || 'pantry') === 'freezer'),
    pantry:  items.filter(i => (i.storage || 'pantry') === 'pantry'),
  }), [items])

  function handleNameChange(e) {
    const val = e.target.value
    setName(val)
    if (val.trim().length >= 2) {
      const result = detectIngredient(val)
      if (result) {
        setCat(result.cat)
        setUnit(result.unit)
        // If storage is 'ask', keep current user selection but mark as detected
        if (result.storage !== 'ask') setStorage(result.storage)
        setDetected(true)
      } else {
        setDetected(false)
      }
    } else {
      setDetected(false)
    }
  }

  async function doInsert(insertName, storageVal, catVal, unitVal, qtyVal) {
    const resolvedQty = parseFloat(qtyVal ?? qty)
    const { error } = await supabase.from('pantry').insert({
      name: insertName.trim(),
      qty: resolvedQty,
      unit: unitVal ?? unit,
      cat: catVal ?? cat,
      storage: storageVal,
      household_id: householdId,
      low_threshold: Math.max(1, Math.floor(resolvedQty * 0.2)),
    })
    if (error) console.error('שגיאה בהוספה:', error)
    setName(''); setQty(1); setCat('מזווה'); setUnit('יחידות'); setStorage('pantry'); setDetected(false)
    await onRefresh()
    setLoading(false)
  }

  async function addIngredient() {
    if (!name.trim()) return
    const trimmed = name.trim()
    const result = detectIngredient(trimmed)
    // Ask user if: storage is ambiguous OR ingredient is completely unknown
    if (!result || result.storage === 'ask') {
      setAskStorage({
        name: trimmed,
        cat: result ? result.cat : cat,
        unit: result ? result.unit : unit,
      })
      return
    }
    setLoading(true)
    await doInsert(trimmed, result.storage, result.cat, result.unit, qty)
  }

  async function updateQty(item, delta) {
    const newQty = Math.max(0, parseFloat((item.qty + delta).toFixed(2)))
    await supabase.from('pantry').update({ qty: newQty }).eq('id', item.id)
    if (newQty <= item.low_threshold) onGroceryAdd(item.name)
    await onRefresh()
  }

  async function deleteItem(id) {
    await supabase.from('pantry').delete().eq('id', id)
    await onRefresh()
  }

  async function changeStorage(item, newStorage) {
    await supabase.from('pantry').update({ storage: newStorage }).eq('id', item.id)
    await onRefresh()
  }

  const colors = CAT_COLORS[cat] || CAT_COLORS['מזווה']
  const storageMeta = STORAGE_META[storage]

  const SECTIONS = [
    { key: 'house',   label: '🏠 הבית', count: items.length },
    { key: 'fridge',  label: '🧊 מקרר',  count: byStorage.fridge.length },
    { key: 'freezer', label: '❄️ מקפיא', count: byStorage.freezer.length },
    { key: 'pantry',  label: '🫙 מזווה', count: byStorage.pantry.length },
  ]

  return (
    <div dir="rtl">
      {askStorage && (
        <StorageAskModal
          itemName={askStorage.name}
          onChoose={async (s) => { const { name: n, cat: c, unit: u } = askStorage; setAskStorage(null); setLoading(true); await doInsert(n, s, c, u, qty) }}
          onCancel={() => { setAskStorage(null); setLoading(false) }}
        />
      )}

      {lowItems.length > 0 && activeSection !== 'house' && (
        <div style={{ background: '#FAEEDA', border: '0.5px solid #FAC775', borderRadius: 10, padding: '10px 14px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#633806' }}>
          <span>⚠️ נגמר בקרוב: {lowItems.map(i => i.name).join(', ')}</span>
          <button onClick={() => lowItems.forEach(i => onGroceryAdd(i.name))} style={btnStyle}>הוסף הכל לקניות</button>
        </div>
      )}

      {/* Sub-tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {SECTIONS.map(s => (
          <button key={s.key} onClick={() => setActiveSection(s.key)} style={{
            padding: '6px 14px', borderRadius: 20,
            border: activeSection === s.key ? '1.5px solid #111' : '1px solid #e0e0e0',
            background: activeSection === s.key ? '#111' : '#fff',
            color: activeSection === s.key ? '#fff' : '#555',
            fontSize: 12, fontWeight: 500, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 5
          }}>
            {s.label}
            <span style={{ fontSize: 10, opacity: 0.7 }}>({s.count})</span>
          </button>
        ))}
      </div>

      {/* House list view */}
      {activeSection === 'house' ? (
        <>
          <div style={{ marginBottom: 12, textAlign: 'left' }}>
            <button onClick={() => setActiveSection('pantry')} style={primaryBtnStyle}>+ הוסף פריט חדש</button>
          </div>
          <HouseList items={items} grocery={grocery} onUpdateQty={updateQty} onDelete={deleteItem} onChangeStorage={changeStorage} onGroceryAdd={onGroceryAdd} />
        </>
      ) : (
        <>
          {/* Add form */}
          <div style={{ background: '#F7F5F0', borderRadius: 12, padding: '12px 14px', marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 2, minWidth: 140 }}>
                <input
                  value={name}
                  onChange={handleNameChange}
                  placeholder="שם המרכיב..."
                  onKeyDown={e => e.key === 'Enter' && addIngredient()}
                  style={{ ...inputStyle, width: '100%', textAlign: 'right' }}
                />
              </div>
              <input type="number" value={qty} onChange={e => setQty(e.target.value)} min="0"
                style={{ ...inputStyle, width: 70 }} />
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
              <select value={unit} onChange={e => setUnit(e.target.value)} style={inputStyle}>
                {UNITS.map(u => <option key={u}>{u}</option>)}
              </select>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', flex: 2 }}>
                {Object.entries(CAT_COLORS).map(([key, c]) => (
                  <button key={key} onClick={() => setCat(key)} style={{
                    padding: '4px 10px', borderRadius: 6,
                    border: `1.5px solid ${cat === key ? c.text : 'transparent'}`,
                    background: c.bg, color: c.text,
                    fontSize: 11, fontWeight: 500, cursor: 'pointer',
                    opacity: cat === key ? 1 : 0.5
                  }}>{c.label}</button>
                ))}
              </div>
            </div>

            {/* Storage selector */}
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: '#888' }}>אחסון:</span>
              {Object.entries(STORAGE_META).map(([key, meta]) => (
                <button key={key} onClick={() => setStorage(key)} style={{
                  padding: '4px 10px', borderRadius: 6,
                  border: `1.5px solid ${storage === key ? meta.accent : 'transparent'}`,
                  background: meta.color, color: meta.accent,
                  fontSize: 11, fontWeight: 500, cursor: 'pointer',
                  opacity: storage === key ? 1 : 0.5
                }}>{meta.label}</button>
              ))}
            </div>

            <button onClick={addIngredient} disabled={loading} style={primaryBtnStyle}>
              {loading ? 'מוסיף...' : '+ הוסף'}
            </button>

            {detected && name.length >= 2 && (
              <div style={{ marginTop: 8, fontSize: 11, color: '#888', textAlign: 'right' }}>
                ✓ זוהה כ־<span style={{ padding: '1px 7px', borderRadius: 5, background: colors.bg, color: colors.text, fontWeight: 500 }}>{CAT_COLORS[cat]?.label}</span>
                {' · '}
                {detectIngredient(name)?.storage === 'ask'
                  ? <span style={{ padding: '1px 7px', borderRadius: 5, background: '#FFF3CD', color: '#856404', fontWeight: 500 }}>📍 בחר מיקום אחסון למעלה</span>
                  : <><span style={{ padding: '1px 7px', borderRadius: 5, background: storageMeta.color, color: storageMeta.accent, fontWeight: 500 }}>{storageMeta.label}</span>{' '}— ניתן לשנות למעלה</>
                }
              </div>
            )}
            {!detected && name.length >= 2 && (
              <div style={{ marginTop: 8, fontSize: 11, color: '#aaa', textAlign: 'right' }}>
                מרכיב לא מוכר — בחר קטגוריה ומיקום אחסון למעלה
              </div>
            )}
          </div>

          {/* Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
            {(activeSection === 'fridge' ? byStorage.fridge : activeSection === 'freezer' ? byStorage.freezer : byStorage.pantry).map(item => (
              <PantryCard key={item.id} item={item} onUpdateQty={updateQty} onDelete={deleteItem} onChangeStorage={changeStorage} />
            ))}
            {byStorage[activeSection]?.length === 0 && (
              <p style={{ color: '#999', fontSize: 13, gridColumn: '1/-1', textAlign: 'right' }}>אין מרכיבים כאן עדיין. הוסף למעלה!</p>
            )}
          </div>
        </>
      )}
    </div>
  )
}

const inputStyle = { padding: '7px 10px', border: '0.5px solid #ccc', borderRadius: 8, fontSize: 13, background: '#fff', flex: 1, minWidth: 80 }
const btnStyle = { padding: '6px 12px', border: '0.5px solid #ccc', borderRadius: 8, background: '#fff', fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap' }
const primaryBtnStyle = { ...btnStyle, background: '#111', color: '#fff', border: '1px solid #111', fontSize: 13 }
const qtyBtnStyle = { width: 24, height: 24, borderRadius: '50%', border: '0.5px solid #ccc', background: '#fff', cursor: 'pointer', fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center' }
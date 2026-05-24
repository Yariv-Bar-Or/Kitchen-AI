import { useState } from 'react'
import { supabase } from '../supabaseClient'

const STORAGE_META = {
  fridge:  { label: '🧊 מקרר',  color: '#E6F1FB', accent: '#185FA5' },
  freezer: { label: '❄️ מקפיא', color: '#EBF3FF', accent: '#2B5CB8' },
  pantry:  { label: '🫙 מזווה', color: '#F1EFE8', accent: '#5F5E5A' },
}

// ── Unit profiles: default qty and step size per unit ─────────────
function getUnitProfile(unit) {
  switch (unit) {
    case 'גרם':    return { default: 500, step: 50,  min: 50  }
    case 'ק"ג':   return { default: 1,   step: 0.5, min: 0.5 }
    case 'מ"ל':   return { default: 500, step: 100, min: 100 }
    case 'ליטר':  return { default: 1,   step: 0.5, min: 0.5 }
    case 'כוסות': return { default: 1,   step: 1,   min: 1   }
    case 'כף':    return { default: 1,   step: 1,   min: 1   }
    default:       return { default: 1,   step: 1,   min: 1   } // יחידות, שימורים, בקבוקים וכו'
  }
}

// Per-ingredient smart defaults (override unit profile when we know better)
const INGREDIENT_QTY = {
  חלב: { unit: 'ליטר', qty: 1 },
  חלב_שקדים: { unit: 'ליטר', qty: 1 },
  חלב_סויה: { unit: 'ליטר', qty: 1 },
  חזה_עוף: { unit: 'גרם', qty: 500 },
  בשר_טחון: { unit: 'גרם', qty: 500 },
  בקר: { unit: 'גרם', qty: 500 },
  כבש: { unit: 'גרם', qty: 500 },
  שמן_זית: { unit: 'יחידות', qty: 1 },
  שמן: { unit: 'יחידות', qty: 1 },
  קטשופ: { unit: 'יחידות', qty: 1 },
  חרדל: { unit: 'יחידות', qty: 1 },
  מיונז: { unit: 'יחידות', qty: 1 },
  רוטב_סויה: { unit: 'יחידות', qty: 1 },
  חומץ: { unit: 'יחידות', qty: 1 },
  דבש: { unit: 'יחידות', qty: 1 },
  טחינה: { unit: 'יחידות', qty: 1 },
  שמנת: { unit: 'יחידות', qty: 1 },
  רסק_עגבניות: { unit: 'יחידות', qty: 1 },
  שימורי_עגבניות: { unit: 'יחידות', qty: 1 },
  טונה: { unit: 'יחידות', qty: 1 },
  פיצה_קפואה: { unit: 'יחידות', qty: 1 },
  אורז: { unit: 'גרם', qty: 500 },
  פסטה: { unit: 'גרם', qty: 500 },
  קמח: { unit: 'גרם', qty: 1000 },
  סוכר: { unit: 'גרם', qty: 1000 },
  מלח: { unit: 'גרם', qty: 500 },
  שיבולת_שועל: { unit: 'גרם', qty: 500 },
  קינואה: { unit: 'גרם', qty: 500 },
  קוסקוס: { unit: 'גרם', qty: 500 },
}

function getSmartQty(name, pantryItem) {
  // If already in pantry, use its unit and existing qty as starting point
  if (pantryItem) return { qty: pantryItem.qty, unit: pantryItem.unit }

  const normalized = name.trim().replace(/\s+/g, '_')
  // Exact match
  if (INGREDIENT_QTY[normalized]) return INGREDIENT_QTY[normalized]
  // Partial match
  for (const [key, val] of Object.entries(INGREDIENT_QTY)) {
    if (normalized.includes(key) || key.includes(normalized)) return val
  }
  // Fallback: look up unit from INGREDIENT_DB equivalent and use profile default
  return { qty: 1, unit: 'יחידות' }
}

// ── Minimal copy of detectIngredient from Pantry.js — only what Grocery needs
const INGREDIENT_STORAGE = {
  חלב: 'fridge', גבינה: 'fridge', חמאה: 'fridge', יוגורט: 'fridge', שמנת: 'fridge',
  קוטג: 'fridge', פטה: 'fridge', גבינה_צהובה: 'fridge', מוצרלה: 'fridge', שמנת_חמוצה: 'fridge',
  גבינת_שמנת: 'fridge', חלב_שקדים: 'fridge', חלב_סויה: 'fridge',
  עוף: 'fridge', חזה_עוף: 'fridge', בקר: 'fridge', בשר_טחון: 'fridge', סלמון: 'fridge',
  דג: 'fridge', דגים: 'fridge', ביצה: 'fridge', ביצים: 'fridge', נקניק: 'fridge',
  עגבנייה: 'fridge', עגבניות: 'fridge', גזר: 'fridge', תרד: 'fridge', חסה: 'fridge',
  פלפל: 'fridge', מלפפון: 'fridge', ברוקולי: 'fridge', פטריות: 'fridge', לימון: 'fridge',
  תפוח: 'fridge', תפוז: 'fridge', קישוא: 'fridge', חציל: 'fridge', כרוב: 'fridge',
  כרובית: 'fridge', ענבים: 'fridge', אבטיח: 'fridge', דובדבן: 'fridge',
  קטשופ: 'fridge', חרדל: 'fridge', מיונז: 'fridge', חומוס: 'fridge', שמרים: 'fridge', פסטו: 'fridge',
  שניצל: 'freezer', קציצות: 'freezer', המבורגר: 'freezer', נגטס: 'freezer', גלידה: 'freezer',
  ירקות_קפואים: 'freezer', אפונה: 'freezer', תירס_קפוא: 'freezer', פיצה_קפואה: 'freezer',
  עוף_קפוא: 'freezer', דגים_קפואים: 'freezer', בשר_קפוא: 'freezer',
  בצל: 'pantry', שום: 'pantry', תפוח_אדמה: 'pantry', תפוחי_אדמה: 'pantry', בננה: 'pantry',
  אורז: 'pantry', פסטה: 'pantry', קמח: 'pantry', שיבולת_שועל: 'pantry', קינואה: 'pantry',
  קוסקוס: 'pantry', שמן_זית: 'pantry', שמן: 'pantry', מלח: 'pantry', סוכר: 'pantry',
  חומץ: 'pantry', רוטב_סויה: 'pantry', דבש: 'pantry', רסק_עגבניות: 'pantry',
  שימורי_עגבניות: 'pantry', שעועית: 'pantry', עדשים: 'pantry', טחינה: 'pantry',
  כמון: 'pantry', פפריקה: 'pantry', קינמון: 'pantry', כורכום: 'pantry',
  אבקת_אפייה: 'pantry', שוקולד: 'pantry', קקאו: 'pantry', שקדים: 'pantry',
  אגוזים: 'pantry', צימוקים: 'pantry', שמן_קוקוס: 'pantry', טונה: 'pantry',
}

// Items that always need user to decide storage
const ASK_STORAGE = new Set(['אבוקדו', 'תירס', 'לחם', 'פיתה', 'טורטייה', 'לחמניות', 'רוטב', 'תות', 'תותים', 'פטל', 'מנגו', 'אננס'])

function guessStorage(name) {
  if (/קפוא|קפואים|קפואה/.test(name)) return 'freezer'
  const normalized = name.trim().replace(/\s+/g, '_')
  if (ASK_STORAGE.has(normalized)) return 'ask'
  if (INGREDIENT_STORAGE[normalized]) return INGREDIENT_STORAGE[normalized]
  for (const [key, val] of Object.entries(INGREDIENT_STORAGE)) {
    if (normalized.includes(key) || key.includes(normalized)) return val
  }
  return 'ask' // unknown → ask user
}

function StorageAskModal({ itemName, onChoose, onCancel }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#fff', borderRadius: 18, padding: '1.75rem 1.5rem', width: 320, boxShadow: '0 12px 40px rgba(0,0,0,0.18)', direction: 'rtl' }}>
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>איפה שומרים את {itemName}?</div>
        <div style={{ fontSize: 12, color: '#999', marginBottom: 20 }}>בחר היכן לאחסן את הפריט</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {Object.entries(STORAGE_META).map(([key, meta]) => (
            <button key={key} onClick={() => onChoose(key)} style={{
              padding: '12px 16px', borderRadius: 10, border: `1.5px solid ${meta.accent}`,
              background: meta.color, color: meta.accent, fontSize: 14, fontWeight: 500,
              cursor: 'pointer', textAlign: 'right',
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

export default function Grocery({ items, onRefresh, pantry, onPantryRefresh, householdId }) {
  const [input, setInput] = useState('')
  const [prompt, setPrompt] = useState(null)
  const [qtyInput, setQtyInput] = useState('')
  const [storagePrompt, setStoragePrompt] = useState(null) // { item, pantryItem, qty }

  async function addItem(name) {
    const val = (name || input).trim()
    if (!val) return
    const exists = items.find(i => i.name === val)
    if (!exists) {
      const { error } = await supabase.from('grocery').insert({ name: val, done: false, household_id: householdId })
      if (error) console.error('שגיאה בהוספה:', error)
      await onRefresh()
    }
    if (!name) setInput('')
  }

  async function handleCheck(item) {
    if (!item.done) {
      const pantryItem = pantry.find(p => p.name === item.name)
      const { qty: smartQty, unit: smartUnit } = getSmartQty(item.name, pantryItem)
      setPrompt({ item, pantryItem, unit: smartUnit })
      setQtyInput(String(smartQty))
    } else {
      await supabase.from('grocery').update({ done: false }).eq('id', item.id)
      await onRefresh()
    }
  }

  async function confirmQty() {
    const qty = parseFloat(qtyInput)
    if (isNaN(qty) || qty < 0) return
    const { item, pantryItem, unit } = prompt

    if (!pantryItem) {
      const storageGuess = guessStorage(item.name)
      if (storageGuess === 'ask') {
        setStoragePrompt({ item, pantryItem: null, qty, unit })
        setPrompt(null)
        return
      }
      await doFinishQty(item, pantryItem, qty, unit, storageGuess)
    } else {
      await doFinishQty(item, pantryItem, qty, pantryItem.unit, pantryItem.storage || 'pantry')
    }
  }

  async function doFinishQty(item, pantryItem, qty, unit, storageVal) {
    await supabase.from('grocery').update({ done: true }).eq('id', item.id)
    if (pantryItem) {
      await supabase.from('pantry').update({ qty }).eq('id', pantryItem.id)
    } else {
      await supabase.from('pantry').insert({
        name: item.name,
        qty,
        unit: unit || 'יחידות',
        cat: 'מזווה',
        storage: storageVal,
        household_id: householdId,
        low_threshold: Math.max(1, Math.floor(qty * 0.2)),
      })
    }
    await onRefresh()
    await onPantryRefresh()
    setPrompt(null)
    setStoragePrompt(null)
    setQtyInput('')
  }

  async function remove(id) {
    console.log('מוחק פריט:', id)
    const { error } = await supabase.from('grocery').delete().eq('id', id)
    if (error) console.error('שגיאת מחיקה:', error)
    await onRefresh()
  }

  async function clearDone() {
    for (const i of items.filter(i => i.done)) {
      await supabase.from('grocery').delete().eq('id', i.id)
    }
    await onRefresh()
  }

  const pending = items.filter(i => !i.done)
  const done = items.filter(i => i.done)

  return (
    <div dir="rtl">
      {storagePrompt && (
        <StorageAskModal
          itemName={storagePrompt.item.name}
          onChoose={(s) => doFinishQty(storagePrompt.item, storagePrompt.pantryItem, storagePrompt.qty, s)}
          onCancel={() => { setStoragePrompt(null); setQtyInput('') }}
        />
      )}
      {prompt && (() => {
        const profile = getUnitProfile(prompt.unit)
        const currentQty = parseFloat(qtyInput) || profile.default
        const adjust = (delta) => {
          const next = Math.max(profile.min, parseFloat(((currentQty + delta)).toFixed(2)))
          setQtyInput(String(next))
        }
        return (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: '#fff', borderRadius: 18, padding: '1.5rem', width: 300, boxShadow: '0 8px 32px rgba(0,0,0,0.15)', direction: 'rtl' }}>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>
                כמה {prompt.item.name} קנית?
              </div>
              {prompt.pantryItem && (
                <div style={{ fontSize: 12, color: '#999', marginBottom: 16 }}>
                  כרגע יש לך {prompt.pantryItem.qty} {prompt.pantryItem.unit}
                </div>
              )}

              {/* Big stepper */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#F7F5F0', borderRadius: 12, padding: '10px 14px', marginBottom: 16 }}>
                <button onClick={() => adjust(-profile.step)} style={stepBtnStyle}>−</button>
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: 28, fontWeight: 600, color: '#111' }}>{currentQty}</span>
                  <span style={{ fontSize: 14, color: '#888', marginRight: 6 }}>{prompt.unit}</span>
                </div>
                <button onClick={() => adjust(profile.step)} style={stepBtnStyle}>+</button>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => { setPrompt(null); setQtyInput('') }} style={btnStyle}>ביטול</button>
                <button onClick={confirmQty} style={primaryBtnStyle}>✓ אישור</button>
              </div>
            </div>
          </div>
        )
      })()}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="הוסף פריט לרשימה..."
          onKeyDown={e => e.key === 'Enter' && addItem()}
          style={{ flex: 1, padding: '7px 10px', border: '0.5px solid #ccc', borderRadius: 8, fontSize: 13, textAlign: 'right' }}
        />
        <button onClick={() => addItem()} style={primaryBtnStyle}>+ הוסף</button>
      </div>

      <div style={{ background: '#fff', border: '0.5px solid #e0e0e0', borderRadius: 12, overflow: 'hidden', marginBottom: 12 }}>
        {items.length === 0 && (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#999', fontSize: 13 }}>✓ המזווה מלא!</div>
        )}
        {pending.map(item => (
          <GroceryRow key={item.id} item={item} onCheck={handleCheck} onRemove={remove} />
        ))}
        {done.length > 0 && (
          <>
            <div style={{ padding: '6px 14px', fontSize: 11, color: '#aaa', borderTop: '0.5px solid #f0f0f0', background: '#fafafa', textAlign: 'right' }}>
              סומן
            </div>
            {done.map(item => (
              <GroceryRow key={item.id} item={item} onCheck={handleCheck} onRemove={remove} />
            ))}
          </>
        )}
      </div>

      {done.length > 0 && (
        <button onClick={clearDone} style={btnStyle}>🗑 מחק סומנים</button>
      )}
    </div>
  )
}

function GroceryRow({ item, onCheck, onRemove }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 14px', borderBottom: '0.5px solid #f5f5f5', direction: 'rtl' }}>
      <input
        type="checkbox"
        checked={item.done}
        onChange={() => onCheck(item)}
        style={{ accentColor: '#111', width: 15, height: 15, cursor: 'pointer' }}
      />
      <span style={{ flex: 1, fontSize: 13, textDecoration: item.done ? 'line-through' : 'none', color: item.done ? '#aaa' : '#111' }}>
        {item.name}
      </span>
      <button
        onClick={() => onRemove(item.id)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#bbb', fontSize: 18, lineHeight: 1, padding: '0 4px' }}
      >
        ×
      </button>
    </div>
  )
}

const btnStyle = { padding: '6px 12px', border: '0.5px solid #ccc', borderRadius: 8, background: '#fff', fontSize: 12, cursor: 'pointer' }
const primaryBtnStyle = { ...btnStyle, background: '#111', color: '#fff', border: '1px solid #111', fontSize: 13 }
const stepBtnStyle = { width: 44, height: 44, borderRadius: 10, border: '0.5px solid #ddd', background: '#fff', fontSize: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 300, color: '#111' }
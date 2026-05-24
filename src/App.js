import { useState, useEffect, useCallback } from 'react'
import { supabase } from './supabaseClient'
import Auth from './components/Auth'
import Household from './components/Household'
import Pantry from './components/Pantry'
import Grocery from './components/Grocery'
import Recipes from './components/Recipes'

export default function App() {
  const [session, setSession] = useState(undefined) // undefined = loading
  const [household, setHousehold] = useState(null)
  const [tab, setTab] = useState('pantry')
  const [pantry, setPantry] = useState([])
  const [grocery, setGrocery] = useState([])
  const [dataLoading, setDataLoading] = useState(false)
  const [showInvite, setShowInvite] = useState(false)

  // ── Auth listener ────────────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (!session) { setHousehold(null); setPantry([]); setGrocery([]) }
    })
    return () => subscription.unsubscribe()
  }, [])

  // ── Load household for logged-in user ───────────────────────────
  useEffect(() => {
    if (!session?.user) return
    supabase
      .from('household_members')
      .select('household_id, households(id, name, invite_code)')
      .eq('user_id', session.user.id)
      .limit(1)
      .single()
      .then(({ data }) => {
        if (data?.households) setHousehold(data.households)
      })
  }, [session])

  // ── Data fetching ────────────────────────────────────────────────
  const fetchPantry = useCallback(async () => {
    if (!household) return
    const { data } = await supabase.from('pantry').select('*').eq('household_id', household.id).order('name')
    if (data) setPantry(data)
  }, [household])

  const fetchGrocery = useCallback(async () => {
    if (!household) return
    const { data } = await supabase.from('grocery').select('*').eq('household_id', household.id).order('created_at')
    if (data) setGrocery(data)
  }, [household])

  useEffect(() => {
    if (!household) return
    setDataLoading(true)
    Promise.all([fetchPantry(), fetchGrocery()]).then(() => setDataLoading(false))
  }, [household, fetchPantry, fetchGrocery])

  async function handleGroceryAdd(name) {
    if (!household) return
    const exists = grocery.find(i => i.name === name)
    if (!exists) {
      await supabase.from('grocery').insert({ name, done: false, household_id: household.id })
      await fetchGrocery()
    }
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  // ── Loading splash ───────────────────────────────────────────────
  if (session === undefined) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Arial, sans-serif', color: '#999', direction: 'rtl' }}>
        טוען...
      </div>
    )
  }

  // ── Not logged in ────────────────────────────────────────────────
  if (!session) return <Auth />

  // ── Logged in but no household ───────────────────────────────────
  if (!household) return <Household user={session.user} onReady={setHousehold} />

  const pendingGrocery = grocery.filter(i => !i.done).length
  const lowCount = pantry.filter(p => p.qty <= p.low_threshold).length
  const userName = session.user.user_metadata?.full_name?.split(' ')[0] || ''

  return (
    <div style={{ minHeight: '100vh', background: '#FAFAF7', fontFamily: 'Arial, sans-serif', direction: 'rtl' }}>
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '2rem 1.5rem' }}>

        {/* Header */}
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 400, letterSpacing: '-0.5px', color: '#111' }}>
              🍳 {household.name}
            </h1>
            <p style={{ fontSize: 13, color: '#999', marginTop: 4 }}>
              {pantry.length} מרכיבים · {lowCount > 0 ? `⚠️ ${lowCount} עומדים להיגמר` : 'הכל במלאי'}
            </p>
          </div>

          {/* User menu */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
            {userName && <span style={{ fontSize: 12, color: '#aaa' }}>שלום, {userName}</span>}
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => setShowInvite(v => !v)} style={smallBtnStyle} title="קוד הזמנה">
                🔑 הזמן
              </button>
              <button onClick={signOut} style={smallBtnStyle}>
                יציאה
              </button>
            </div>
            {showInvite && (
              <div style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: 10, padding: '10px 14px', textAlign: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
                <div style={{ fontSize: 11, color: '#aaa', marginBottom: 4 }}>קוד הצטרפות לבית</div>
                <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 4, color: '#111' }}>{household.invite_code}</div>
                <div style={{ fontSize: 11, color: '#bbb', marginTop: 4 }}>שתף עם בני הבית</div>
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 0, marginBottom: 24, borderBottom: '1px solid #e8e8e4' }}>
          {[
            { key: 'pantry',  label: `🏠 בבית` },
            { key: 'grocery', label: `🛒 קניות${pendingGrocery ? ` (${pendingGrocery})` : ''}` },
            { key: 'recipes', label: '📖 מתכונים' },
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              padding: '8px 18px', border: 'none',
              borderBottom: tab === t.key ? '2px solid #111' : '2px solid transparent',
              background: 'none', cursor: 'pointer', fontSize: 13,
              color: tab === t.key ? '#111' : '#888',
              fontWeight: tab === t.key ? 500 : 400, marginBottom: -1,
            }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {dataLoading ? (
          <div style={{ textAlign: 'center', color: '#bbb', fontSize: 13, paddingTop: 40 }}>טוען...</div>
        ) : (
          <div>
            {tab === 'pantry' && (
              <Pantry items={pantry} onRefresh={fetchPantry} onGroceryAdd={handleGroceryAdd} grocery={grocery} householdId={household.id} />
            )}
            {tab === 'grocery' && (
              <Grocery items={grocery} onRefresh={fetchGrocery} pantry={pantry} onPantryRefresh={fetchPantry} householdId={household.id} />
            )}
            {tab === 'recipes' && <Recipes pantry={pantry} />}
          </div>
        )}
      </div>
    </div>
  )
}

const smallBtnStyle = {
  padding: '5px 10px', border: '0.5px solid #ddd', borderRadius: 8,
  background: '#fff', fontSize: 12, cursor: 'pointer', color: '#666'
}
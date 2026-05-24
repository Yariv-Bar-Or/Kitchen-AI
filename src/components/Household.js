import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Household({ user, onReady }) {
  const [mode, setMode] = useState(null) // 'create' | 'join'
  const [houseName, setHouseName] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function createHousehold() {
  if (!houseName.trim()) return
  setLoading(true); setError(null)
  try {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) throw new Error('לא מחובר — נסה להתחבר שוב')

    const { data: household, error: e1 } = await supabase
      .from('households')
      .insert({ name: houseName.trim() })
      .select()
      .single()
    if (e1) throw e1

    const { error: e2 } = await supabase
      .from('household_members')
      .insert({ user_id: session.user.id, household_id: household.id })
    if (e2) throw e2

    onReady(household)
  } catch (e) {
    setError(e.message)
  } finally {
    setLoading(false)
  }
}
  async function joinHousehold() {
    const code = joinCode.trim().toUpperCase()
    if (!code) return
    setLoading(true); setError(null)
    try {
      // Find household by invite code
      const { data: household, error: e1 } = await supabase
        .from('households')
        .select()
        .eq('invite_code', code)
        .single()
      if (e1 || !household) throw new Error('קוד לא נמצא — בדוק שוב')

      // Check not already a member
      const { data: existing } = await supabase
        .from('household_members')
        .select()
        .eq('user_id', user.id)
        .eq('household_id', household.id)
        .single()
      if (existing) { onReady(household); return }

      // Join
      const { error: e2 } = await supabase
        .from('household_members')
        .insert({ user_id: user.id, household_id: household.id })
      if (e2) throw e2

      onReady(household)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#FAFAF7', fontFamily: 'Arial, sans-serif', direction: 'rtl', padding: '1.5rem'
    }}>
      <div style={{ width: '100%', maxWidth: 360 }}>
        <div style={{ fontSize: 40, textAlign: 'center', marginBottom: 10 }}>🏠</div>
        <h2 style={{ fontSize: 22, fontWeight: 500, textAlign: 'center', color: '#111', marginBottom: 6 }}>
          הגדר את הבית שלך
        </h2>
        <p style={{ fontSize: 13, color: '#999', textAlign: 'center', marginBottom: 32, lineHeight: 1.6 }}>
          שלום, {user.user_metadata?.full_name?.split(' ')[0] || 'יקר'}!<br />
          צור בית חדש או הצטרף לבית קיים
        </p>

        {!mode && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button onClick={() => setMode('create')} style={bigBtnStyle}>
              <span style={{ fontSize: 20 }}>🏡</span>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>צור בית חדש</div>
                <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>אני הראשון — אוסיף אחרים עם קוד</div>
              </div>
            </button>
            <button onClick={() => setMode('join')} style={bigBtnStyle}>
              <span style={{ fontSize: 20 }}>🔑</span>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>הצטרף לבית קיים</div>
                <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>יש לי קוד הזמנה</div>
              </div>
            </button>
          </div>
        )}

        {mode === 'create' && (
          <div>
            <button onClick={() => { setMode(null); setError(null) }} style={backBtn}>← חזור</button>
            <label style={labelStyle}>שם הבית</label>
            <input
              value={houseName}
              onChange={e => setHouseName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && createHousehold()}
              placeholder="למשל: הבית של כהן"
              autoFocus
              style={inputStyle}
            />
            {error && <p style={errorStyle}>{error}</p>}
            <button onClick={createHousehold} disabled={loading || !houseName.trim()} style={primaryBtnStyle}>
              {loading ? 'יוצר...' : '✓ צור בית'}
            </button>
          </div>
        )}

        {mode === 'join' && (
          <div>
            <button onClick={() => { setMode(null); setError(null) }} style={backBtn}>← חזור</button>
            <label style={labelStyle}>קוד הזמנה</label>
            <input
              value={joinCode}
              onChange={e => setJoinCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && joinHousehold()}
              placeholder="ABC123"
              autoFocus
              maxLength={6}
              style={{ ...inputStyle, letterSpacing: 4, fontSize: 18, textAlign: 'center' }}
            />
            {error && <p style={errorStyle}>{error}</p>}
            <button onClick={joinHousehold} disabled={loading || joinCode.length < 6} style={primaryBtnStyle}>
              {loading ? 'מצטרף...' : '✓ הצטרף'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

const bigBtnStyle = {
  display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px',
  border: '1px solid #e0e0e0', borderRadius: 14, background: '#fff',
  cursor: 'pointer', width: '100%', boxShadow: '0 1px 4px rgba(0,0,0,0.06)'
}
const inputStyle = {
  width: '100%', padding: '10px 12px', border: '0.5px solid #ccc', borderRadius: 10,
  fontSize: 14, background: '#fff', marginBottom: 12, boxSizing: 'border-box', textAlign: 'right'
}
const primaryBtnStyle = {
  width: '100%', padding: '11px', borderRadius: 10, border: 'none',
  background: '#111', color: '#fff', fontSize: 14, fontWeight: 500, cursor: 'pointer'
}
const labelStyle = { display: 'block', fontSize: 13, color: '#555', marginBottom: 6, fontWeight: 500 }
const errorStyle = { fontSize: 13, color: '#E24B4A', marginBottom: 10 }
const backBtn = {
  background: 'none', border: 'none', color: '#888', fontSize: 13,
  cursor: 'pointer', padding: '0 0 16px', display: 'block'
}
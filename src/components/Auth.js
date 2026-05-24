import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Auth() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function signInWithGoogle() {
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    })
    if (error) { setError(error.message); setLoading(false) }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#FAFAF7', fontFamily: 'Arial, sans-serif', direction: 'rtl', padding: '1.5rem'
    }}>
      <div style={{ width: '100%', maxWidth: 360, textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🍳</div>
        <h1 style={{ fontSize: 26, fontWeight: 500, color: '#111', marginBottom: 6 }}>מטבח חכם</h1>
        <p style={{ fontSize: 14, color: '#999', marginBottom: 40, lineHeight: 1.6 }}>
          נהל את המזווה, רשימת הקניות והמתכונים שלך — ביחד עם כל הבית
        </p>

        <button
          onClick={signInWithGoogle}
          disabled={loading}
          style={{
            width: '100%', padding: '13px 20px', borderRadius: 12,
            border: '1px solid #e0e0e0', background: '#fff',
            fontSize: 15, fontWeight: 500, cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            boxShadow: '0 1px 4px rgba(0,0,0,0.08)', opacity: loading ? 0.7 : 1,
            color: '#111'
          }}
        >
          <GoogleIcon />
          {loading ? 'מתחבר...' : 'כניסה עם Google'}
        </button>

        {error && (
          <p style={{ marginTop: 16, fontSize: 13, color: '#E24B4A' }}>{error}</p>
        )}

        <p style={{ marginTop: 32, fontSize: 12, color: '#bbb', lineHeight: 1.6 }}>
          בלחיצה על כניסה אתה מסכים לשימוש באפליקציה לצרכים אישיים בלבד
        </p>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18">
      <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18z"/>
      <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2.04a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"/>
      <path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07z"/>
      <path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.3z"/>
    </svg>
  )
}
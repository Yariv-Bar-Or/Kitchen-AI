export default function Recipes({ pantry }) {
  const available = pantry.filter(p => p.qty > p.low_threshold).map(p => p.name)

  function searchRecipes() {
    const query = `מתכונים עם ${available.join(', ')}`
    window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank')
  }

  function searchYoutube() {
    const query = `מתכונים עם ${available.slice(0, 5).join(' ')}`
    window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, '_blank')
  }

  return (
    <div dir="rtl">
      <div style={{ background: '#F7F5F0', borderRadius: 12, padding: '1rem 1.25rem', marginBottom: 16 }}>
        <p style={{ fontSize: 13, color: '#666', marginBottom: 8 }}>המרכיבים הזמינים שלך:</p>
        <p style={{ fontSize: 13, lineHeight: 1.7, marginBottom: 14 }}>
          {available.length > 0
            ? available.map((name, i) => (
                <span key={i} style={{ display: 'inline-block', background: '#fff', border: '0.5px solid #e0e0e0', borderRadius: 6, padding: '2px 8px', margin: '2px 3px', fontSize: 12 }}>{name}</span>
              ))
            : <span style={{ color: '#aaa' }}>הוסף מרכיבים למזווה כדי להתחיל</span>
          }
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button onClick={searchRecipes} style={primaryBtnStyle} disabled={available.length === 0}>
            🔍 חפש מתכונים
          </button>
          <button onClick={searchYoutube} style={btnStyle} disabled={available.length === 0}>
            ▶ חפש ביוטיוב
          </button>
        </div>
      </div>
      <p style={{ fontSize: 12, color: '#aaa', lineHeight: 1.6 }}>
        💡 בשלב הבא נוסיף הצעות מתכונים חכמות מבוססות AI ישירות באפליקציה
      </p>
    </div>
  )
}

const btnStyle = { padding: '8px 16px', border: '0.5px solid #ccc', borderRadius: 8, background: '#fff', fontSize: 13, cursor: 'pointer' }
const primaryBtnStyle = { ...btnStyle, background: '#111', color: '#fff', border: '1px solid #111' }
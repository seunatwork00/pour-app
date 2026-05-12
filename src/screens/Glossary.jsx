import { useState, useEffect } from 'react'
import { getBrands } from '../api/supabase'
import { supabase } from '../lib/supabase'

const catColors = {
  Technique: { bg: 'rgba(212,168,67,0.12)', color: 'var(--gold)' },
  Glassware: { bg: 'rgba(58,106,154,0.15)', color: '#7AAAE0' },
  Ingredient: { bg: 'rgba(74,122,85,0.15)', color: '#7AAA85' },
  Tool: { bg: 'rgba(130,80,50,0.15)', color: '#C4885A' },
}

const typeColors = {
  vodka: '#A8C8E0', gin: '#8BB8D4', whisky: '#D4A843',
  rum: '#C4784A', tequila: '#9AB870', liqueur: '#D07070'
}
const typeLabels = {
  vodka: 'Vodka', gin: 'Gin', whisky: 'Whisky',
  rum: 'Rum', tequila: 'Tequila & Mezcal', liqueur: 'Liqueurs'
}
const tierColors = { well: '#8A7F68', mid: '#D4A843', premium: '#C4784A' }
const tierLabels = { well: 'House', mid: 'Mid', premium: 'Premium' }

export default function Glossary({ navigate }) {
  const [tab, setTab] = useState('terms')
  const [openItem, setOpenItem] = useState(null)
  const [spiritType, setSpiritType] = useState('all')
  const [spiritSearch, setSpiritSearch] = useState('')
  const [terms, setTerms] = useState([])
  const [spirits, setSpirits] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const [{ data: termData }, brandData] = await Promise.all([
        supabase.from('glossary').select('*').order('term'),
        getBrands()
      ])
      if (termData) setTerms(termData)
      if (brandData) setSpirits(brandData)
      setLoading(false)
    }
    fetchData()
  }, [])

  const filteredSpirits = spirits.filter(s => {
    const matchType = spiritType === 'all' || s.spirit_type === spiritType
    const q = spiritSearch.toLowerCase()
    const matchSearch = !q ||
      s.brand_name?.toLowerCase().includes(q) ||
      (s.expression && s.expression.toLowerCase().includes(q)) ||
      s.spirit_type?.toLowerCase().includes(q)
    return matchType && matchSearch
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

      {/* HEADER */}
      <div style={{ padding: '16px 20px 12px', borderBottom: '1px solid var(--bsub)', flexShrink: 0 }}>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '26px', fontWeight: 700, color: 'var(--pale)' }}>The Glossary</div>
        <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>Every technique, term & spirit explained</div>
      </div>

      {/* TAB SWITCHER */}
      <div style={{ display: 'flex', gap: '6px', padding: '10px 20px 0', flexShrink: 0 }}>
        {['terms', 'spirits'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '6px 16px', borderRadius: '20px',
            border: `1px solid ${tab === t ? 'var(--gold)' : 'var(--bsub)'}`,
            background: tab === t ? 'var(--gold)' : 'transparent',
            color: tab === t ? 'var(--ink)' : 'var(--muted)',
            fontFamily: "'Syne', sans-serif",
            fontSize: '11px', fontWeight: 600, cursor: 'pointer'
          }}>{t === 'terms' ? 'Terms & Techniques' : 'Spirits Guide'}</button>
        ))}
      </div>

      {/* LOADING */}
      {loading && (
        <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--muted)', fontFamily: "'DM Mono', monospace", fontSize: '12px' }}>
          loading...
        </div>
      )}

      {/* TERMS TAB */}
      {!loading && tab === 'terms' && (
        <div className="scroll" style={{ flex: 1, padding: '12px 0 20px' }}>
          {terms.map((entry, i) => (
            <div key={i} onClick={() => setOpenItem(openItem === i ? null : i)} style={{
              background: 'var(--ink3)',
              border: `1px solid ${openItem === i ? 'var(--bmid)' : 'var(--bsub)'}`,
              borderRadius: '11px', padding: '13px',
              margin: '0 20px 7px', cursor: 'pointer'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '17px', fontWeight: 700, color: 'var(--pale)' }}>{entry.term}</span>
                <span style={{
                  fontSize: '8px', fontWeight: 700, letterSpacing: '0.07em',
                  textTransform: 'uppercase', padding: '2px 7px', borderRadius: '3px',
                  background: catColors[entry.category]?.bg,
                  color: catColors[entry.category]?.color
                }}>{entry.category}</span>
              </div>
              {openItem === i && (
                <>
                  <div style={{ fontSize: '12px', color: 'var(--muted)', lineHeight: 1.6, marginTop: '8px' }}>{entry.definition}</div>
                  <div style={{ marginTop: '7px', padding: '7px 11px', background: 'var(--ink5)', borderRadius: '7px', fontSize: '11px', color: 'var(--dim)', lineHeight: 1.5, fontStyle: 'italic' }}>💡 {entry.tip}</div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {/* SPIRITS TAB */}
      {!loading && tab === 'spirits' && (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>

          {/* SEARCH */}
          <div style={{ margin: '12px 20px 0', height: '40px', background: 'var(--ink4)', border: '1px solid var(--bsub)', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '8px', padding: '0 13px', flexShrink: 0 }}>
            <span style={{ color: 'var(--dim)', fontSize: '14px' }}>⌕</span>
            <input
              value={spiritSearch}
              onChange={e => setSpiritSearch(e.target.value)}
              placeholder="Search brands, e.g. Grey Goose…"
              style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontFamily: "'Syne', sans-serif", fontSize: '12px', color: 'var(--text)' }}
            />
          </div>

          {/* TYPE FILTERS */}
          <div style={{ display: 'flex', gap: '6px', padding: '10px 20px 0', overflowX: 'auto', flexShrink: 0 }}>
            {['all', 'vodka', 'gin', 'whisky', 'rum', 'tequila', 'liqueur'].map(t => (
              <button key={t} onClick={() => setSpiritType(t)} style={{
                padding: '5px 12px', borderRadius: '20px', whiteSpace: 'nowrap',
                border: `1px solid ${spiritType === t ? 'var(--gold)' : 'var(--bsub)'}`,
                background: spiritType === t ? 'var(--gold)' : 'transparent',
                color: spiritType === t ? 'var(--ink)' : 'var(--muted)',
                fontFamily: "'Syne', sans-serif", fontSize: '11px', fontWeight: 600, cursor: 'pointer'
              }}>{t === 'all' ? 'All' : typeLabels[t]}</button>
            ))}
          </div>

          {/* SPIRITS LIST */}
          <div className="scroll" style={{ flex: 1, padding: '10px 0 20px' }}>
            {filteredSpirits.map((s, i) => {
              const displayName = s.expression ? `${s.brand_name} — ${s.expression}` : s.brand_name
              const itemKey = s.id || i
              return (
              <div key={i} onClick={() => setOpenItem(openItem === itemKey ? null : itemKey)} style={{
                background: 'var(--ink3)',
                border: `1px solid ${openItem === itemKey ? 'var(--bmid)' : 'var(--bsub)'}`,
                borderRadius: '11px', padding: '13px',
                margin: '0 20px 7px', cursor: 'pointer'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: (typeColors[s.spirit_type] || '#888') + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <svg width="18" height="22" viewBox="0 0 18 22" fill="none">
                      <path d="M5 2h8l-1.5 18H6.5Z" stroke={typeColors[s.spirit_type] || '#888'} strokeWidth="1.4" fill="none"/>
                      <ellipse cx="9" cy="2.5" rx="3" ry="1" stroke={typeColors[s.spirit_type] || '#888'} strokeWidth="1"/>
                    </svg>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '17px', fontWeight: 700, color: 'var(--pale)' }}>{displayName}</div>
                    <div style={{ fontSize: '10px', color: 'var(--dim)', marginTop: '1px', fontFamily: "'DM Mono', monospace" }}>{s.country} · {s.abv}</div>
                  </div>
                  <span style={{ fontSize: '8px', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: tierColors[s.price_tier] || 'var(--dim)' }}>{tierLabels[s.price_tier]}</span>
                </div>
                {openItem === itemKey && (
                  <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid var(--bsub)' }}>
                    {s.best_use && (
                      <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '8px' }}>
                        <span style={{ color: 'var(--text)', fontWeight: 600 }}>Best use: </span>{s.best_use}
                      </div>
                    )}
                    {s.cocktail_pairing && (
                      <div style={{ padding: '8px 11px', background: 'var(--ink5)', borderRadius: '7px', fontSize: '11px', color: 'var(--dim)', lineHeight: 1.5, fontStyle: 'italic' }}>💡 {s.cocktail_pairing}</div>
                    )}
                  </div>
                )}
              </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
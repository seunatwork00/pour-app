import { useState } from 'react'
import { COCKTAILS } from '../data/cocktails'

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'classic', label: 'Classic' },
  { id: 'modern', label: 'Modern' },
  { id: 'tiki', label: 'Tiki' },
  { id: 'highball', label: 'Highball' },
  { id: 'sour', label: 'Sours' },
]

export default function Home({ navigate, openCocktail }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')

  const filtered = COCKTAILS.filter(c => {
    const matchCat = category === 'all' || c.category === category
    const matchSearch = !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.spirit.toLowerCase().includes(search.toLowerCase()) ||
      c.taste.some(t => t.toLowerCase().includes(search.toLowerCase()))
    return matchCat && matchSearch
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="scroll" style={{ flex: 1 }}>

        {/* HERO */}
        <div style={{ padding: '24px 20px 16px' }}>
          <div style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic', fontSize: '13px',
            color: 'var(--muted)', marginBottom: '4px'
          }}>Good evening</div>
          <div style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '30px', fontWeight: 300,
            lineHeight: 1.15, color: 'var(--pale)'
          }}>
            What are you <strong style={{ fontWeight: 700, color: 'var(--gold)' }}>pouring</strong> tonight?
          </div>
        </div>

        {/* SEARCH */}
        <div style={{
          margin: '0 20px 16px',
          height: '46px',
          background: 'var(--ink4)',
          border: '1px solid var(--bsub)',
          borderRadius: '12px',
          display: 'flex', alignItems: 'center',
          gap: '10px', padding: '0 14px'
        }}>
          <span style={{ color: 'var(--dim)', fontSize: '16px' }}>⌕</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search cocktails, spirits, flavours..."
            style={{
              flex: 1, background: 'none', border: 'none',
              outline: 'none', fontFamily: "'Syne', sans-serif",
              fontSize: '13px', color: 'var(--text)'
            }}
          />
        </div>

        {/* CATEGORY FILTERS */}
        <div style={{
          display: 'flex', gap: '6px',
          padding: '0 20px 16px',
          overflowX: 'auto'
        }}>
          {CATEGORIES.map(cat => (
            <button key={cat.id} onClick={() => setCategory(cat.id)} style={{
              padding: '6px 14px',
              borderRadius: '20px',
              border: `1px solid ${category === cat.id ? 'var(--gold)' : 'var(--bsub)'}`,
              background: category === cat.id ? 'var(--gold)' : 'transparent',
              color: category === cat.id ? 'var(--ink)' : 'var(--muted)',
              fontFamily: "'Syne', sans-serif",
              fontSize: '11px', fontWeight: 600,
              cursor: 'pointer', whiteSpace: 'nowrap',
              transition: 'all 0.15s'
            }}>{cat.label}</button>
          ))}
        </div>

        {/* COCKTAIL GRID */}
        <div style={{ padding: '0 20px 8px', fontSize: '9px', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--dim)' }}>
          {filtered.length} cocktails
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '10px',
          padding: '0 20px 24px'
        }}>
          {filtered.map(c => (
            <div key={c.id} onClick={() => openCocktail(c)} style={{
              background: 'var(--ink3)',
              border: '1px solid var(--bsub)',
              borderRadius: '14px',
              padding: '14px',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}>
              <div style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: '18px', fontWeight: 700,
                color: 'var(--pale)', marginBottom: '2px',
                lineHeight: 1.2
              }}>{c.name}</div>
              <div style={{
                fontSize: '10px', color: 'var(--muted)', marginBottom: '10px'
              }}>{c.spirit} · {c.glass}</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: '10px', color: 'var(--dim)'
                }}>{c.abv}% abv</span>
                <div style={{ display: 'flex', gap: '3px' }}>
                  {c.taste.slice(0,3).map((t, i) => (
                    <span key={i} style={{
                      width: '6px', height: '6px',
                      borderRadius: '50%',
                      background: c.colors[i] || 'var(--gold)'
                    }} />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
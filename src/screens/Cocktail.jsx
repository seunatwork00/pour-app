import { useState } from 'react'

export default function Cocktail({ navigate, cocktail }) {
  const [mult, setMult] = useState(1)
  const [unit, setUnit] = useState('ml')
  const [barMode, setBarMode] = useState(false)
  const [activeTab, setActiveTab] = useState('ingredients')

  if (!cocktail) return null

  function fmt(ml) {
    if (unit === 'oz') return (ml * 0.033814 * mult).toFixed(1) + ' oz'
    return Math.round(ml * mult) + ' ml'
  }

  const tabs = ['ingredients', 'method', 'story', 'flavour']

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>

      {/* BAR MODE */}
      {barMode && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 50,
          background: 'var(--bar)',
          display: 'flex', flexDirection: 'column'
        }}>
          <div style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 20px',
            borderBottom: '1px solid rgba(255,107,43,0.2)',
            flexShrink: 0
          }}>
            <span style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--baracc)' }}>⚡ Bar Mode</span>
            <button onClick={() => setBarMode(false)} style={{
              background: 'rgba(255,107,43,0.1)', border: '1px solid rgba(255,107,43,0.3)',
              borderRadius: '7px', padding: '5px 11px',
              color: 'var(--baracc)', fontSize: '11px', fontWeight: 700,
              cursor: 'pointer', fontFamily: "'Syne', sans-serif"
            }}>✕ Exit</button>
          </div>

          <div style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '48px', fontWeight: 700,
            color: 'var(--bartext)', padding: '18px 20px 10px', flexShrink: 0
          }}>{cocktail.name}</div>

          {/* BM MULTIPLIER */}
          <div style={{
            margin: '0 20px 12px',
            background: 'rgba(255,107,43,0.08)',
            border: '1px solid rgba(255,107,43,0.22)',
            borderRadius: '12px', padding: '10px 14px',
            display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0
          }}>
            <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', color: 'rgba(255,107,43,0.5)', textTransform: 'uppercase' }}>Serves</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: 'auto' }}>
              <button onClick={() => setMult(m => Math.max(1, m - 1))} style={{
                width: '34px', height: '34px', borderRadius: '50%',
                border: '1px solid rgba(255,107,43,0.35)',
                background: 'rgba(255,107,43,0.1)',
                color: 'var(--baracc)', fontSize: '18px',
                cursor: 'pointer', display: 'flex',
                alignItems: 'center', justifyContent: 'center'
              }}>−</button>
              <span style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: '26px', color: 'var(--baracc)', minWidth: '40px', textAlign: 'center'
              }}>{mult}</span>
              <button onClick={() => setMult(m => Math.min(100, m + 1))} style={{
                width: '34px', height: '34px', borderRadius: '50%',
                border: '1px solid rgba(255,107,43,0.35)',
                background: 'rgba(255,107,43,0.1)',
                color: 'var(--baracc)', fontSize: '18px',
                cursor: 'pointer', display: 'flex',
                alignItems: 'center', justifyContent: 'center'
              }}>+</button>
            </div>
          </div>

          {/* BM INGREDIENTS */}
          <div className="scroll" style={{ flex: 1, padding: '0 20px' }}>
            {cocktail.ingredients.map((ing, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'baseline',
                padding: '12px 0',
                borderBottom: '1px solid rgba(255,255,255,0.04)'
              }}>
                <span style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: '26px', fontWeight: 500,
                  color: 'var(--baracc)', minWidth: '100px'
                }}>{fmt(ing.amount)}</span>
                <span style={{ fontSize: '17px', fontWeight: 600, color: 'var(--bartext)' }}>{ing.name}</span>
              </div>
            ))}
          </div>

          {/* POP ART GLASS */}
          <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0', flexShrink: 0 }}>
            <svg width="200" height="110" viewBox="0 0 300 160" fill="none">
              <defs>
                <pattern id="dots" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse">
                  <circle cx="4" cy="4" r="1.4" fill="#FF6B2B" opacity="0.18"/>
                </pattern>
                <clipPath id="gc"><path d="M82 18 L218 18 L204 148 L96 148 Z"/></clipPath>
              </defs>
              <rect x="60" y="0" width="180" height="160" fill="url(#dots)"/>
              <ellipse cx="150" cy="154" rx="68" ry="7" fill="#FF6B2B" opacity="0.25"/>
              <path d="M82 18 L218 18 L204 148 L96 148 Z" fill="#1A0F00" stroke="#FF6B2B" strokeWidth="3.5" strokeLinejoin="round"/>
              <path d="M84 52 L216 52 L204 148 L96 148 Z" fill="#D4580A" clipPath="url(#gc)"/>
              <line x1="84" y1="52" x2="216" y2="52" stroke="#FF8C00" strokeWidth="3"/>
              <g transform="translate(98,58) rotate(-10,26,24)">
                <rect width="52" height="46" rx="4" fill="#C8E8F8" stroke="#000" strokeWidth="2.5"/>
                <path d="M0 0 L10 -7 L62 -7 L52 0 Z" fill="#E4F4FF" stroke="#000" strokeWidth="2"/>
                <path d="M52 0 L62 -7 L62 39 L52 46 Z" fill="#A8D4EC" stroke="#000" strokeWidth="2"/>
              </g>
              <g transform="translate(162,70) rotate(8,20,18)">
                <rect width="40" height="36" rx="4" fill="#C8E8F8" stroke="#000" strokeWidth="2.5"/>
                <path d="M0 0 L8 -6 L48 -6 L40 0 Z" fill="#E4F4FF" stroke="#000" strokeWidth="2"/>
                <path d="M40 0 L48 -6 L48 30 L40 36 Z" fill="#A8D4EC" stroke="#000" strokeWidth="2"/>
              </g>
              <path d="M82 18 L218 18 L204 148 L96 148 Z" fill="none" stroke="#FF6B2B" strokeWidth="3.5" strokeLinejoin="round"/>
              <line x1="82" y1="18" x2="218" y2="18" stroke="white" strokeWidth="3"/>
              <path d="M96 148 L204 148 L208 155 L92 155 Z" fill="#FF6B2B" stroke="#000" strokeWidth="2.5" strokeLinejoin="round"/>
              <path d="M196 10 Q214 0 228 10 Q232 20 220 24 Q212 28 202 20 Q216 16 218 8 Q210 4 198 14 Z" fill="#FF8C00" stroke="#000" strokeWidth="2.5"/>
            </svg>
          </div>

          <div style={{
            margin: '0 20px 14px',
            border: '1px solid rgba(255,107,43,0.18)',
            borderRadius: '9px', padding: '9px 13px',
            display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0
          }}>
            <span style={{ fontSize: '15px' }}>🍊</span>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,232,208,0.6)' }}>{cocktail.garnish}</span>
          </div>
        </div>
      )}

      {/* NORMAL VIEW */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', flexShrink: 0 }}>
        <button onClick={() => navigate('home')} style={{
          background: 'var(--ink4)', border: '1px solid var(--bsub)',
          borderRadius: '9px', padding: '7px 13px',
          fontSize: '12px', color: 'var(--muted)',
          cursor: 'pointer', fontFamily: "'Syne', sans-serif", fontWeight: 600
        }}>← Back</button>
        <button onClick={() => setBarMode(true)} style={{
          background: 'var(--ink5)', border: '1px solid var(--bmid)',
          borderRadius: '9px', padding: '7px 13px',
          fontSize: '11px', fontWeight: 700,
          color: 'var(--gold)', cursor: 'pointer',
          fontFamily: "'Syne', sans-serif"
        }}>⚡ Bar Mode</button>
      </div>

      {/* HERO */}
      <div style={{
        padding: '0 20px 16px', display: 'flex', gap: '14px',
        alignItems: 'flex-start', borderBottom: '1px solid var(--bsub)', flexShrink: 0
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--gold3)', marginBottom: '4px' }}>{cocktail.origin}</div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '36px', fontWeight: 700, color: 'var(--pale)', marginBottom: '4px', lineHeight: 1.05 }}>{cocktail.name}</div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: '13px', color: 'var(--muted)', marginBottom: '12px' }}>{cocktail.tagline}</div>
          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
            {[cocktail.era, cocktail.spirit, cocktail.abv + '% ABV'].map((b, i) => (
              <span key={i} style={{
                padding: '3px 9px', borderRadius: '4px',
                fontSize: '9px', fontWeight: 700,
                letterSpacing: '0.07em', textTransform: 'uppercase',
                background: ['rgba(212,168,67,0.1)', 'rgba(160,82,45,0.15)', 'rgba(196,64,64,0.12)'][i],
                color: ['var(--gold)', '#C4784A', '#D07070'][i],
                border: [`1px solid rgba(212,168,67,0.2)`, '1px solid rgba(160,82,45,0.25)', '1px solid rgba(196,64,64,0.2)'][i]
              }}>{b}</span>
            ))}
          </div>
        </div>
      </div>

      {/* TABS */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--bsub)', flexShrink: 0 }}>
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            flex: 1, padding: '11px 0', textAlign: 'center',
            fontSize: '9px', fontWeight: 700, letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: activeTab === tab ? 'var(--gold)' : 'var(--dim)',
            cursor: 'pointer', border: 'none', background: 'none',
            borderBottom: activeTab === tab ? '2px solid var(--gold)' : '2px solid transparent',
            fontFamily: "'Syne', sans-serif", transition: 'all 0.2s'
          }}>{tab}</button>
        ))}
      </div>

      <div className="scroll" style={{ flex: 1 }}>

        {/* INGREDIENTS TAB */}
        {activeTab === 'ingredients' && (
          <div>
            <div style={{
              margin: '14px 20px',
              background: 'var(--ink4)', border: '1px solid var(--bmid)',
              borderRadius: '12px', padding: '10px 14px',
              display: 'flex', alignItems: 'center', gap: '10px'
            }}>
              <span style={{ fontSize: '9px', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Serves</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={() => setMult(m => Math.max(1, m - 1))} style={{
                  width: '28px', height: '28px', borderRadius: '50%',
                  border: '1px solid var(--bmid)', background: 'var(--ink5)',
                  color: 'var(--gold)', fontSize: '16px', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>−</button>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '20px', color: 'var(--gold)', minWidth: '32px', textAlign: 'center' }}>×{mult}</span>
                <button onClick={() => setMult(m => Math.min(100, m + 1))} style={{
                  width: '28px', height: '28px', borderRadius: '50%',
                  border: '1px solid var(--bmid)', background: 'var(--ink5)',
                  color: 'var(--gold)', fontSize: '16px', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>+</button>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: '3px', background: 'var(--ink5)', borderRadius: '7px', padding: '4px' }}>
                {['ml', 'oz'].map(u => (
                  <button key={u} onClick={() => setUnit(u)} style={{
                    padding: '3px 9px', borderRadius: '4px',
                    fontSize: '10px', fontWeight: 700,
                    cursor: 'pointer', border: 'none',
                    background: unit === u ? 'var(--gold)' : 'none',
                    color: unit === u ? 'var(--ink)' : 'var(--dim)',
                    fontFamily: "'Syne', sans-serif"
                  }}>{u}</button>
                ))}
              </div>
            </div>

            <div style={{ padding: '0 20px' }}>
              {cocktail.ingredients.map((ing, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '10px 0', borderBottom: '1px solid var(--bsub)'
                }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: ing.color, flexShrink: 0 }} />
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '14px', fontWeight: 500, color: 'var(--gold)', minWidth: '72px' }}>{fmt(ing.amount)}</span>
                  <span style={{ flex: 1, fontSize: '13px', color: 'var(--text)' }}>{ing.name}</span>
                  <span style={{ fontSize: '9px', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{ing.type}</span>
                </div>
              ))}
            </div>

            <div style={{
              margin: '10px 20px',
              background: 'rgba(74,122,85,0.1)', border: '1px solid rgba(74,122,85,0.2)',
              borderRadius: '9px', padding: '9px 13px',
              display: 'flex', alignItems: 'center', gap: '8px',
              fontSize: '12px', color: '#7AAA85'
            }}>
              🍊 {cocktail.garnish}
            </div>
          </div>
        )}

        {/* METHOD TAB */}
        {activeTab === 'method' && (
          <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {cocktail.steps.map((step, i) => (
              <div key={i} style={{ display: 'flex', gap: '12px' }}>
                <div style={{
                  width: '22px', height: '22px', borderRadius: '50%',
                  border: '1px solid var(--gold3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: "'DM Mono', monospace", fontSize: '10px',
                  color: 'var(--gold)', flexShrink: 0, marginTop: '1px'
                }}>{String(i + 1).padStart(2, '0')}</div>
                <div style={{ fontSize: '13px', lineHeight: 1.65, color: 'var(--muted)', flex: 1 }}>{step}</div>
              </div>
            ))}
          </div>
        )}

        {/* STORY TAB */}
        {activeTab === 'story' && (
          <div style={{ padding: '16px 20px' }}>
            <div style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: 'italic', fontSize: '18px', fontWeight: 600,
              color: 'var(--pale)', lineHeight: 1.5,
              borderLeft: '2px solid var(--gold3)',
              paddingLeft: '14px', marginBottom: '14px'
            }}>{cocktail.quote}</div>
            <div style={{ fontSize: '13px', lineHeight: 1.75, color: 'var(--muted)' }}>{cocktail.history}</div>
            <div style={{
              marginTop: '12px', background: 'var(--ink4)',
              borderRadius: '10px', padding: '12px',
              border: '1px solid var(--bsub)'
            }}>
              <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '5px' }}>💡 Bartender's Note</div>
              <div style={{ fontSize: '12px', color: 'var(--muted)', lineHeight: 1.6 }}>{cocktail.note}</div>
            </div>
          </div>
        )}

        {/* FLAVOUR TAB */}
        {activeTab === 'flavour' && (
          <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: '9px' }}>
            {Object.entries(cocktail.flavour).map(([k, v]) => (
              <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                <span style={{ fontSize: '9px', color: 'var(--dim)', minWidth: '52px', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'right' }}>{k}</span>
                <div style={{ flex: 1, height: '4px', background: 'var(--ink5)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: v + '%', background: 'var(--gold)', borderRadius: '2px' }} />
                </div>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '10px', color: 'var(--dim)', minWidth: '24px' }}>{v}</span>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  )
}
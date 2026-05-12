import { useState } from 'react'
import { isFavourite, addFavourite, removeFavourite } from '../lib/favourites'

// ─── Ingredient parsing ───────────────────────────────────────────────────────

function parseIngredientLine(line) {
  const s = line.trim()
  if (!s) return null
  const m = s.match(/^(\d+(?:\.\d+)?)\s*(ml|oz)?\s+(.+)$/i)
  if (m) {
    let amount = parseFloat(m[1])
    if (m[2]?.toLowerCase() === 'oz') amount = Math.round(amount * 29.5735)
    return { amount, name: m[3].trim(), type: '', color: 'var(--gold)' }
  }
  return { amount: 0, name: s, type: '', color: 'var(--gold)' }
}

// ─── Normalize DB fields → UI shape ──────────────────────────────────────────

function normalize(c) {
  if (!c) return c

  // ingredients: array of objects, array of strings, or pipe-delimited string
  let ingredients = []
  if (Array.isArray(c.ingredients)) {
    ingredients = c.ingredients
      .map(i => typeof i === 'string' ? parseIngredientLine(i) : { color: 'var(--gold)', type: '', amount: 0, ...i })
      .filter(Boolean)
  } else if (typeof c.ingredients === 'string' && c.ingredients) {
    ingredients = c.ingredients.split('|').map(s => parseIngredientLine(s.trim())).filter(Boolean)
  }

  // steps: from steps array or split instructions string
  let steps = []
  if (Array.isArray(c.steps) && c.steps.length) {
    steps = c.steps
  } else if (typeof c.instructions === 'string' && c.instructions) {
    steps = c.instructions
      .split(/\n+/)
      .map(s => s.replace(/^\d+[.)]\s*/, '').trim())
      .filter(Boolean)
    // If still just one long sentence, try splitting on '. '
    if (steps.length === 1 && steps[0].length > 80) {
      steps = steps[0].split(/\.\s+/).filter(Boolean).map(s => s.replace(/\.?$/, '.'))
    }
  }

  // flavour: from flavour/flavor JSON object (custom cocktails)
  // or from individual numeric columns (database cocktails)
  let flavour = {}
  const raw = c.flavour || c.flavor
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    flavour = Object.fromEntries(Object.entries(raw).filter(([, v]) => v > 0))
  } else {
    const cols = ['sweet', 'sour', 'citrus', 'fruity', 'herbal', 'spicy', 'creamy', 'strong', 'bitter']
    for (const k of cols) {
      const v = parseFloat(c[k])
      if (v > 0) flavour[k] = v
    }
  }

  // garnish: top-level or from appearance object
  const garnish = c.garnish || c.appearance?.garnish || ''

  return {
    ...c,
    ingredients,
    steps,
    flavour,
    garnish,
    tagline: c.tagline || '',
    quote: c.quote || '',
    note: c.note || c.notes || '',
    era: c.era || c.origin || '',
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Cocktail({ navigate, cocktail: rawCocktail, returnScreen = 'home' }) {
  const cocktail = normalize(rawCocktail)
  const [mult, setMult] = useState(1)   // used only in Bar Mode
  const unit = 'ml' // used only in Bar Mode; no toggle on this page
  const [barMode, setBarMode] = useState(false)
  const [starred, setStarred] = useState(() => isFavourite(cocktail?.id))
  const [historyOpen, setHistoryOpen] = useState(false)
  const [flavourOpen, setFlavourOpen] = useState(false)
  const [notesOpen, setNotesOpen] = useState(false)

  if (!cocktail) return null

  function toggleFavourite() {
    if (starred) {
      removeFavourite(cocktail.id)
    } else {
      addFavourite(cocktail)
    }
    setStarred(s => !s)
  }

  // fmt is used only in Bar Mode (supports mult + unit)
  function fmt(ml) {
    if (!ml) return '—'
    if (unit === 'oz') return (ml * 0.033814 * mult).toFixed(1) + ' oz'
    return Math.round(ml * mult) + ' ml'
  }

  // Raw display for detail page — no serving adjustments per spec
  function showAmount(ml) {
    if (!ml) return null
    return Math.round(ml) + ' ml'
  }

  function handleDuplicate() {
    if (cocktail.isDatabase) {
      const { id, isDatabase, ...rest } = rawCocktail
      navigate('add', { ...rest, name: rawCocktail.name + ' House', _prefillFlavour: true })
    } else {
      navigate('add', rawCocktail)
    }
  }

  const hasHistory = !!(cocktail.history || cocktail.quote)
  const hasFlavour = Object.keys(cocktail.flavour).length > 0
  const hasNotes = !!cocktail.note

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>

      {/* ── BAR MODE OVERLAY ─────────────────────────────────────────────────── */}
      {barMode && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 50,
          background: 'var(--bar)',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '14px 20px',
            borderBottom: '1px solid rgba(255,107,43,0.2)',
            flexShrink: 0,
          }}>
            <span style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--baracc)' }}>⚡ Bar Mode</span>
            <button onClick={() => setBarMode(false)} style={{
              background: 'rgba(255,107,43,0.1)', border: '1px solid rgba(255,107,43,0.3)',
              borderRadius: '7px', padding: '5px 11px',
              color: 'var(--baracc)', fontSize: '11px', fontWeight: 700,
              cursor: 'pointer', fontFamily: "'Syne', sans-serif",
            }}>✕ Exit</button>
          </div>

          <div style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '48px', fontWeight: 700,
            color: 'var(--bartext)', padding: '18px 20px 10px', flexShrink: 0,
          }}>{cocktail.name}</div>

          {/* Multiplier */}
          <div style={{
            margin: '0 20px 12px',
            background: 'rgba(255,107,43,0.08)', border: '1px solid rgba(255,107,43,0.22)',
            borderRadius: '12px', padding: '10px 14px',
            display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0,
          }}>
            <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', color: 'rgba(255,107,43,0.5)', textTransform: 'uppercase' }}>Serves</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: 'auto' }}>
              <button onClick={() => setMult(m => Math.max(1, m - 1))} style={{
                width: '34px', height: '34px', borderRadius: '50%',
                border: '1px solid rgba(255,107,43,0.35)', background: 'rgba(255,107,43,0.1)',
                color: 'var(--baracc)', fontSize: '18px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>−</button>
              <span style={{
                fontFamily: "'DM Mono', monospace", fontSize: '26px',
                color: 'var(--baracc)', minWidth: '40px', textAlign: 'center',
              }}>{mult}</span>
              <button onClick={() => setMult(m => Math.min(100, m + 1))} style={{
                width: '34px', height: '34px', borderRadius: '50%',
                border: '1px solid rgba(255,107,43,0.35)', background: 'rgba(255,107,43,0.1)',
                color: 'var(--baracc)', fontSize: '18px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>+</button>
            </div>
          </div>

          {/* Ingredients */}
          <div className="scroll" style={{ flex: 1, padding: '0 20px' }}>
            {cocktail.ingredients.map((ing, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'baseline',
                padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.04)',
              }}>
                <span style={{
                  fontFamily: "'DM Mono', monospace", fontSize: '26px', fontWeight: 500,
                  color: 'var(--baracc)', minWidth: '100px',
                }}>{fmt(ing.amount)}</span>
                <span style={{ fontSize: '17px', fontWeight: 600, color: 'var(--bartext)' }}>{ing.name}</span>
              </div>
            ))}
          </div>

          {/* Method / Glass / Garnish image holders */}
          <div style={{ display: 'flex', gap: '10px', margin: '4px 20px 14px', flexShrink: 0 }}>
            {[
              { label: 'Method', value: cocktail.method },
              { label: 'Glass',  value: cocktail.glass },
              { label: 'Garnish', value: cocktail.garnish },
            ].map(({ label, value }) => (
              <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{
                  height: '80px', borderRadius: '10px',
                  background: 'rgba(255,107,43,0.07)',
                  border: '1px solid rgba(255,107,43,0.18)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <div style={{ fontSize: '22px', opacity: 0.3 }}>🍸</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '8px', color: 'rgba(255,107,43,0.45)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '2px' }}>{label}</div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,232,208,0.7)', fontFamily: "'Syne', sans-serif' " }}>{value || '—'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── NAV ROW ──────────────────────────────────────────────────────────── */}
      <div style={{ padding: '12px 20px', flexShrink: 0 }}>
        <button onClick={() => navigate(returnScreen)} style={{
          background: 'var(--ink4)', border: '1px solid var(--bsub)',
          borderRadius: '9px', padding: '7px 13px',
          fontSize: '12px', color: 'var(--muted)',
          cursor: 'pointer', fontFamily: "'Syne', sans-serif", fontWeight: 600,
        }}>← Back</button>
      </div>

      {/* ── SCROLLABLE BODY ──────────────────────────────────────────────────── */}
      <div className="scroll" style={{ flex: 1, paddingBottom: '24px' }}>

        {/* 1. HERO */}
        <div style={{ padding: '0 20px 20px', borderBottom: '1px solid var(--bsub)', display: 'flex', gap: '14px', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {cocktail.era && (
              <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--gold3)', marginBottom: '4px' }}>
                {cocktail.era}
              </div>
            )}
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '34px', fontWeight: 700, color: 'var(--pale)', lineHeight: 1.05, marginBottom: '6px' }}>
              {cocktail.name}
            </div>
            {cocktail.tagline && (
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: '13px', color: 'var(--muted)', marginBottom: '10px' }}>
                {cocktail.tagline}
              </div>
            )}
            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
              {[
                { val: cocktail.spirit,        bg: 'rgba(160,82,45,0.15)',    color: '#C4784A', border: 'rgba(160,82,45,0.25)' },
                { val: cocktail.method,        bg: 'rgba(100,100,180,0.12)',  color: '#9090CC', border: 'rgba(100,100,180,0.22)' },
                { val: cocktail.glass,         bg: 'rgba(212,168,67,0.1)',    color: 'var(--gold)', border: 'rgba(212,168,67,0.2)' },
                { val: cocktail.abv ? `${cocktail.abv}% ABV` : null, bg: 'rgba(196,64,64,0.12)', color: '#D07070', border: 'rgba(196,64,64,0.2)' },
              ].filter(b => b.val).map((b, i) => (
                <span key={i} style={{
                  padding: '3px 9px', borderRadius: '4px',
                  fontSize: '9px', fontWeight: 700,
                  letterSpacing: '0.07em', textTransform: 'uppercase',
                  background: b.bg, color: b.color,
                  border: `1px solid ${b.border}`,
                }}>{b.val}</span>
              ))}
            </div>
          </div>

          {/* Image placeholder */}
          <div style={{
            width: '90px', height: '110px', flexShrink: 0,
            borderRadius: '12px',
            background: 'var(--ink4)',
            border: '1px solid var(--bsub)',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: '6px',
          }}>
            <div style={{ fontSize: '24px', opacity: 0.2 }}>🍸</div>
            <div style={{ fontSize: '8px', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Photo</div>
          </div>
        </div>

        {/* 2. ENTER BAR MODE — primary CTA */}
        <div style={{ padding: '20px 20px 0' }}>
          <button onClick={() => setBarMode(true)} style={{
            width: '100%', padding: '15px 20px',
            background: 'var(--bar)', border: '1px solid rgba(255,107,43,0.4)',
            borderRadius: '12px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
            fontFamily: "'Syne', sans-serif", fontSize: '14px', fontWeight: 700,
            color: 'var(--baracc)', letterSpacing: '0.08em',
          }}>
            <span style={{ fontSize: '16px' }}>⚡</span>
            Enter Bar Mode
          </button>
        </div>

        {/* 3. INGREDIENTS */}
        <div style={{ padding: '24px 20px 0' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--gold3)', marginBottom: '12px' }}>
            Ingredients
          </div>
          {cocktail.ingredients.length === 0 && (
            <div style={{ color: 'var(--dim)', fontFamily: "'DM Mono', monospace", fontSize: '12px' }}>
              no ingredient data
            </div>
          )}
          {cocktail.ingredients.map((ing, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '9px 0', borderBottom: '1px solid var(--bsub)',
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: ing.color || 'var(--gold)', flexShrink: 0 }} />
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '13px', fontWeight: 500, color: 'var(--gold)', minWidth: '56px' }}>
                {ing.amount > 0 ? showAmount(ing.amount) : ''}
              </span>
              <span style={{ flex: 1, fontSize: '13px', color: 'var(--text)' }}>{ing.name}</span>
            </div>
          ))}
        </div>

        {/* 4. METHOD & GARNISH */}
        {(cocktail.steps.length > 0 || cocktail.garnish) && (
          <div style={{ padding: '24px 20px 0' }}>
            <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--gold3)', marginBottom: '12px' }}>
              Method
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {cocktail.steps.map((step, i) => (
                <div key={i} style={{ display: 'flex', gap: '12px' }}>
                  <div style={{
                    width: '20px', height: '20px', borderRadius: '50%',
                    border: '1px solid var(--gold3)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: "'DM Mono', monospace", fontSize: '9px',
                    color: 'var(--gold)', flexShrink: 0, marginTop: '2px',
                  }}>{String(i + 1).padStart(2, '0')}</div>
                  <div style={{ fontSize: '13px', lineHeight: 1.65, color: 'var(--muted)', flex: 1 }}>{step}</div>
                </div>
              ))}
            </div>
            {cocktail.garnish && (
              <div style={{
                marginTop: '14px',
                background: 'rgba(74,122,85,0.1)', border: '1px solid rgba(74,122,85,0.2)',
                borderRadius: '9px', padding: '9px 13px',
                display: 'flex', alignItems: 'center', gap: '8px',
                fontSize: '12px', color: '#7AAA85',
              }}>
                🍊 {cocktail.garnish}
              </div>
            )}
          </div>
        )}

        {/* 5. QUICK ACTIONS */}
        <div style={{ padding: '24px 20px 0', display: 'flex', gap: '8px' }}>
          {cocktail.isDatabase && (
            <button onClick={toggleFavourite} style={{
              flex: 1, padding: '10px 8px',
              background: starred ? 'rgba(212,168,67,0.1)' : 'var(--ink4)',
              border: starred ? '1px solid rgba(212,168,67,0.35)' : '1px solid var(--bsub)',
              borderRadius: '10px', cursor: 'pointer',
              fontFamily: "'Syne', sans-serif", fontSize: '10px', fontWeight: 700,
              color: starred ? 'var(--gold)' : 'var(--dim)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
            }}>
              <span style={{ fontSize: '16px' }}>{starred ? '★' : '☆'}</span>
              {starred ? 'Saved' : 'Save'}
            </button>
          )}
          <button onClick={handleDuplicate} style={{
            flex: 1, padding: '10px 8px',
            background: 'var(--ink4)', border: '1px solid var(--bsub)',
            borderRadius: '10px', cursor: 'pointer',
            fontFamily: "'Syne', sans-serif", fontSize: '10px', fontWeight: 700,
            color: 'var(--dim)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
          }}>
            <span style={{ fontSize: '16px' }}>✎</span>
            {cocktail.isDatabase ? 'Duplicate' : 'Edit'}
          </button>
          <button onClick={() => navigate('batch', { initialCocktail: rawCocktail })} style={{
            flex: 1, padding: '10px 8px',
            background: 'var(--ink4)', border: '1px solid var(--bsub)',
            borderRadius: '10px', cursor: 'pointer',
            fontFamily: "'Syne', sans-serif", fontSize: '10px', fontWeight: 700,
            color: 'var(--dim)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
          }}>
            <span style={{ fontSize: '16px' }}>◉</span>
            Batch
          </button>
        </div>

        {/* 6. HISTORY / FLAVOUR / NOTES — separate toggles */}
        {(hasHistory || hasFlavour || hasNotes) && (
          <div style={{ padding: '20px 20px 0' }}>

            {/* Toggle buttons row */}
            <div style={{ display: 'flex', gap: '6px' }}>
              {hasHistory && (
                <button onClick={() => setHistoryOpen(o => !o)} style={{
                  flex: 1, padding: '9px 6px',
                  background: historyOpen ? 'rgba(212,168,67,0.1)' : 'var(--ink4)',
                  border: historyOpen ? '1px solid rgba(212,168,67,0.35)' : '1px solid var(--bsub)',
                  borderRadius: '10px', cursor: 'pointer',
                  fontFamily: "'Syne', sans-serif", fontSize: '9px', fontWeight: 700,
                  color: historyOpen ? 'var(--gold)' : 'var(--dim)', letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px',
                }}>
                  <span style={{ fontSize: '13px' }}>📖</span>
                  History
                </button>
              )}
              {hasFlavour && (
                <button onClick={() => setFlavourOpen(o => !o)} style={{
                  flex: 1, padding: '9px 6px',
                  background: flavourOpen ? 'rgba(212,168,67,0.1)' : 'var(--ink4)',
                  border: flavourOpen ? '1px solid rgba(212,168,67,0.35)' : '1px solid var(--bsub)',
                  borderRadius: '10px', cursor: 'pointer',
                  fontFamily: "'Syne', sans-serif", fontSize: '9px', fontWeight: 700,
                  color: flavourOpen ? 'var(--gold)' : 'var(--dim)', letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px',
                }}>
                  <span style={{ fontSize: '13px' }}>◈</span>
                  Flavour
                </button>
              )}
              {hasNotes && (
                <button onClick={() => setNotesOpen(o => !o)} style={{
                  flex: 1, padding: '9px 6px',
                  background: notesOpen ? 'rgba(212,168,67,0.1)' : 'var(--ink4)',
                  border: notesOpen ? '1px solid rgba(212,168,67,0.35)' : '1px solid var(--bsub)',
                  borderRadius: '10px', cursor: 'pointer',
                  fontFamily: "'Syne', sans-serif", fontSize: '9px', fontWeight: 700,
                  color: notesOpen ? 'var(--gold)' : 'var(--dim)', letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px',
                }}>
                  <span style={{ fontSize: '13px' }}>💡</span>
                  Bar Notes
                </button>
              )}
            </div>

            {/* History panel */}
            {historyOpen && hasHistory && (
              <div style={{ marginTop: '12px' }}>
                {cocktail.quote && (
                  <div style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontStyle: 'italic', fontSize: '17px', fontWeight: 600,
                    color: 'var(--pale)', lineHeight: 1.5,
                    borderLeft: '2px solid var(--gold3)',
                    paddingLeft: '14px', marginBottom: '12px',
                  }}>{cocktail.quote}</div>
                )}
                {cocktail.history && (
                  <div style={{ fontSize: '13px', lineHeight: 1.75, color: 'var(--muted)' }}>
                    {cocktail.history}
                  </div>
                )}
              </div>
            )}

            {/* Flavour panel */}
            {flavourOpen && hasFlavour && (
              <div style={{ marginTop: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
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
              </div>
            )}

            {/* Notes panel */}
            {notesOpen && hasNotes && (
              <div style={{
                marginTop: '12px',
                background: 'var(--ink4)', borderRadius: '10px', padding: '12px',
                border: '1px solid var(--bsub)',
              }}>
                <div style={{ fontSize: '12px', color: 'var(--muted)', lineHeight: 1.6 }}>{cocktail.note}</div>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import { getAllCocktails } from '../api/supabase'
import { getFavourites, isFavourite } from '../lib/favourites'

// ─── Ingredient parsing ───────────────────────────────────────────────────────

function parseIngredientLine(line) {
  const s = line.trim()
  if (!s) return null
  const m = s.match(/^(\d+(?:\.\d+)?)\s*(ml|oz)?\s+(.+)$/i)
  if (m) {
    let amount = parseFloat(m[1])
    if (m[2]?.toLowerCase() === 'oz') amount = Math.round(amount * 29.5735)
    return { amount, name: m[3].trim() }
  }
  return { amount: 0, name: s }
}

function getIngredients(cocktail) {
  if (!cocktail) return []
  const raw = cocktail.ingredients
  if (Array.isArray(raw)) {
    return raw
      .map(i => typeof i === 'string' ? parseIngredientLine(i) : { amount: i.amount || 0, name: i.name || '' })
      .filter(Boolean)
  }
  if (typeof raw === 'string' && raw) {
    return raw.split('|').map(s => parseIngredientLine(s.trim())).filter(Boolean)
  }
  return []
}

function getBaseVolume(ingredients) {
  return ingredients.reduce((sum, i) => sum + (i.amount || 0), 0)
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const LABEL = {
  fontSize: '9px', fontWeight: 700, letterSpacing: '0.18em',
  textTransform: 'uppercase', color: 'var(--dim)',
}

const BAR_BTN = {
  width: '36px', height: '36px', borderRadius: '50%',
  border: '1px solid rgba(255,107,43,0.35)', background: 'rgba(255,107,43,0.1)',
  color: 'var(--gold)', fontSize: '20px', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontFamily: "'Syne', sans-serif",
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function Batch({ navigate, initialCocktail, returnScreen = 'home' }) {
  const [cocktail, setCocktail]           = useState(initialCocktail || null)
  const [method, setMethod]               = useState('servings')
  const [servings, setServings]           = useState(10)
  const [targetVolume, setTargetVolume]   = useState(1000)
  const [volumeUnit, setVolumeUnit]       = useState('ml')   // 'ml' | 'l'
  const [showSelector, setShowSelector]   = useState(!initialCocktail)
  const [search, setSearch]               = useState('')
  const [favsOnly, setFavsOnly]           = useState(false)
  const [allCocktails, setAllCocktails]   = useState([])
  const [loadingList, setLoadingList]     = useState(false)
  const [bottleIdx, setBottleIdx]         = useState(0)   // 0=750ml 1=1L 2=5L

  useEffect(() => {
    if (!showSelector) return
    setLoadingList(true)
    getAllCocktails().then(data => {
      setAllCocktails(data)
      setLoadingList(false)
    })
  }, [showSelector])

  const ingredients = getIngredients(cocktail)
  const baseVolume  = getBaseVolume(ingredients)

  // Convert target volume to ml for calculations
  const targetVolumeML = volumeUnit === 'l' ? targetVolume * 1000 : targetVolume

  let multiplier = 0
  if (method === 'servings' && servings > 0) {
    multiplier = servings
  } else if (method === 'volume' && targetVolumeML > 0 && baseVolume > 0) {
    multiplier = targetVolumeML / baseVolume
  }

  const scaled = ingredients.map(i => ({
    ...i,
    total: Math.round(i.amount * multiplier * 10) / 10,
  }))

  const totalBatchVolume = Math.round(baseVolume * multiplier)

  // Volume mode derived stats
  const derivedServings = baseVolume > 0 ? Math.floor(totalBatchVolume / baseVolume) : 0

  // Bottle breakdown for volume mode
  const BOTTLES = [
    { label: '750 ml', ml: 750 },
    { label: '1 L',    ml: 1000 },
    { label: '5 L',    ml: 5000 },
  ]

  // Favourites set for selector
  const favIds = new Set(getFavourites().map(f => f.id))

  const filteredCocktails = allCocktails
    // My Bar = all custom cocktails + favourited DB cocktails
    .filter(c => !favsOnly || !c.isDatabase || favIds.has(c.id))
    .filter(c =>
      !search ||
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.spirit?.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''))

  function selectCocktail(c) {
    setCocktail(c)
    setShowSelector(false)
    setSearch('')
    setServings(10)
    setTargetVolume(1000)
    setMethod('servings')
  }

  function reset() {
    setServings(10)
    setTargetVolume(1000)
    setMethod('servings')
  }

  // Format display amounts
  function fmtAmount(ml) {
    if (!ml) return '—'
    if (volumeUnit === 'l' && ml >= 100) return (ml / 1000).toFixed(2) + ' L'
    return ml + ' ml'
  }

  // ── Cocktail Selector Overlay ─────────────────────────────────────────────

  if (showSelector) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

        {/* Header */}
        <div style={{ padding: '16px 20px 0', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button onClick={() => cocktail ? setShowSelector(false) : navigate(returnScreen)} style={{
                background: 'var(--ink4)', border: '1px solid var(--bsub)',
                borderRadius: '9px', padding: '6px 12px',
                fontSize: '12px', color: 'var(--muted)',
                cursor: 'pointer', fontFamily: "'Syne', sans-serif", fontWeight: 600,
              }}>← Back</button>
              <div style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: '24px', fontWeight: 700, color: 'var(--pale)',
              }}>Select Cocktail</div>
            </div>
            {/* My Bar only toggle */}
            <button
              onClick={() => setFavsOnly(f => !f)}
              style={{
                padding: '6px 12px',
                borderRadius: '20px',
                border: `1px solid ${favsOnly ? 'rgba(212,168,67,0.5)' : 'var(--bsub)'}`,
                background: favsOnly ? 'rgba(212,168,67,0.12)' : 'transparent',
                color: favsOnly ? 'var(--gold)' : 'var(--dim)',
                fontFamily: "'Syne', sans-serif",
                fontSize: '11px', fontWeight: 600,
                cursor: 'pointer',
              }}
            >{favsOnly ? '★ My Bar' : '☆ My Bar'}</button>
          </div>

          {/* Search */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            height: '42px', background: 'var(--ink4)',
            border: '1px solid var(--bsub)', borderRadius: '10px',
            padding: '0 12px', marginBottom: '10px',
          }}>
            <span style={{ color: 'var(--dim)', fontSize: '14px' }}>⌕</span>
            <input
              autoFocus
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search cocktails or spirit..."
              style={{
                flex: 1, background: 'none', border: 'none', outline: 'none',
                fontFamily: "'Syne', sans-serif", fontSize: '13px', color: 'var(--text)',
              }}
            />
          </div>

          {loadingList && (
            <div style={{ padding: '8px 0 4px', color: 'var(--dim)', fontFamily: "'DM Mono', monospace", fontSize: '11px' }}>
              loading...
            </div>
          )}
        </div>

        {/* List — alphabetical */}
        <div className="scroll" style={{ flex: 1, padding: '4px 0 20px' }}>
          {filteredCocktails.map(c => (
            <div
              key={c.id}
              onClick={() => selectCocktail(c)}
              style={{
                padding: '11px 20px',
                borderBottom: '1px solid rgba(255,255,255,0.04)',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: '18px', fontWeight: 700, color: 'var(--pale)',
                }}>{c.name}</div>
                <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '2px' }}>
                  {c.spirit}{c.category ? ` · ${c.category}` : ''}
                </div>
              </div>
              {favIds.has(c.id) && (
                <span style={{ color: 'var(--gold)', fontSize: '14px', flexShrink: 0, marginLeft: '8px' }}>★</span>
              )}
            </div>
          ))}
          {!loadingList && filteredCocktails.length === 0 && (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--dim)', fontFamily: "'DM Mono', monospace", fontSize: '12px' }}>
              no cocktails found
            </div>
          )}
        </div>
      </div>
    )
  }

  // ── Batch Calculator ──────────────────────────────────────────────────────

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="scroll" style={{ flex: 1, padding: '20px' }}>

        {/* ── Back button ── */}
        <div style={{ marginBottom: '16px' }}>
          <button onClick={() => navigate(returnScreen)} style={{
            background: 'var(--ink4)', border: '1px solid var(--bsub)',
            borderRadius: '9px', padding: '7px 13px',
            fontSize: '12px', color: 'var(--muted)',
            cursor: 'pointer', fontFamily: "'Syne', sans-serif", fontWeight: 600,
          }}>← Back</button>
        </div>

        {/* ── 1. Cocktail selector pill ── */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ ...LABEL, marginBottom: '8px' }}>Cocktail</div>
          <div
            onClick={() => setShowSelector(true)}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '12px 14px',
              background: 'var(--ink3)', border: '1px solid var(--bmid)',
              borderRadius: '12px', cursor: 'pointer',
            }}
          >
            <div>
              <div style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: '20px', fontWeight: 700, color: 'var(--pale)',
              }}>{cocktail.name}</div>
              <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '2px' }}>
                {cocktail.spirit}{cocktail.category ? ` · ${cocktail.category}` : ''}
                {baseVolume > 0 ? ` · ${baseVolume}ml base` : ''}
              </div>
            </div>
            <span style={{ fontSize: '11px', color: 'var(--gold)', fontFamily: "'Syne', sans-serif", fontWeight: 600 }}>
              Change ›
            </span>
          </div>
        </div>

        {/* ── 2. Batch Method + ml/L toggle ── */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <div style={{ ...LABEL, flex: 1 }}>Batch Method</div>
            {/* ml/L toggle — 15% right side */}
            <div style={{
              display: 'flex', borderRadius: '8px',
              border: '1px solid var(--bsub)', overflow: 'hidden',
            }}>
              {['ml', 'L'].map(u => (
                <button
                  key={u}
                  onClick={() => {
                    const next = u.toLowerCase()
                    if (next === volumeUnit) return
                    if (next === 'l') setTargetVolume(v => parseFloat((v / 1000).toFixed(2)))
                    else setTargetVolume(v => Math.round(v * 1000))
                    setVolumeUnit(next)
                  }}
                  style={{
                    padding: '4px 10px',
                    background: volumeUnit === u.toLowerCase() ? 'var(--gold)' : 'transparent',
                    color: volumeUnit === u.toLowerCase() ? 'var(--ink)' : 'var(--dim)',
                    border: 'none', cursor: 'pointer',
                    fontFamily: "'Syne', sans-serif", fontSize: '10px', fontWeight: 700,
                  }}
                >{u}</button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            {[
              { id: 'servings', label: 'By Servings', sub: 'Number of drinks' },
              { id: 'volume',   label: 'By Volume',   sub: `Total ${volumeUnit.toUpperCase()}` },
            ].map(opt => {
              const active = method === opt.id
              return (
                <label
                  key={opt.id}
                  style={{
                    flex: 1, display: 'flex', alignItems: 'flex-start', gap: '10px',
                    padding: '12px 14px',
                    background: active ? 'rgba(212,168,67,0.08)' : 'var(--ink3)',
                    border: `1px solid ${active ? 'var(--gold)' : 'var(--bsub)'}`,
                    borderRadius: '12px', cursor: 'pointer',
                  }}
                >
                  <div style={{
                    width: '18px', height: '18px', borderRadius: '50%', flexShrink: 0, marginTop: '1px',
                    border: `2px solid ${active ? 'var(--gold)' : 'var(--dim)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {active && (
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--gold)' }} />
                    )}
                  </div>
                  <input
                    type="radio" name="method" value={opt.id} checked={active}
                    onChange={() => setMethod(opt.id)}
                    style={{ display: 'none' }}
                  />
                  <div>
                    <div style={{
                      fontSize: '13px', fontWeight: 700,
                      color: active ? 'var(--pale)' : 'var(--muted)',
                      fontFamily: "'Syne', sans-serif",
                    }}>{opt.label}</div>
                    <div style={{ fontSize: '10px', color: 'var(--dim)', marginTop: '2px' }}>{opt.sub}</div>
                  </div>
                </label>
              )
            })}
          </div>
        </div>

        {/* ── 3. Quantity Input ── */}
        <div style={{ marginBottom: '24px' }}>
          {method === 'servings' ? (
            /* +/- stepper for servings */
            <div>
              <div style={{ ...LABEL, marginBottom: '10px' }}>Number of Servings</div>
              <div style={{
                background: 'var(--ink3)', border: '1px solid var(--bmid)',
                borderRadius: '12px', padding: '14px 18px',
                display: 'flex', alignItems: 'center', gap: '16px',
              }}>
                <button
                  onClick={() => setServings(s => Math.max(1, s - 1))}
                  style={BAR_BTN}
                >−</button>
                <div style={{
                  flex: 1, textAlign: 'center',
                  fontFamily: "'DM Mono', monospace", fontSize: '40px', fontWeight: 500,
                  color: 'var(--gold)',
                }}>{servings}</div>
                <button
                  onClick={() => setServings(s => Math.min(500, s + 1))}
                  style={BAR_BTN}
                >+</button>
              </div>
            </div>
          ) : (
            /* Stepper + manual input for volume */
            <div>
              <div style={{ ...LABEL, marginBottom: '10px' }}>Target Volume</div>
              <div style={{
                background: 'var(--ink3)', border: '1px solid var(--bmid)',
                borderRadius: '12px', padding: '14px 18px',
                display: 'flex', alignItems: 'center', gap: '16px',
              }}>
                <button
                  onClick={() => {
                    const step = volumeUnit === 'l' ? 0.1 : 100
                    setTargetVolume(v => Math.max(step, parseFloat((v - step).toFixed(2))))
                  }}
                  style={BAR_BTN}
                >−</button>
                <div style={{ flex: 1, display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '6px' }}>
                  <input
                    type="number" min="0"
                    value={targetVolume}
                    onChange={e => setTargetVolume(parseFloat(e.target.value) || 0)}
                    style={{
                      background: 'none', border: 'none', outline: 'none',
                      fontFamily: "'DM Mono', monospace", fontSize: '40px', fontWeight: 500,
                      color: 'var(--gold)', width: '120px', textAlign: 'center',
                    }}
                  />
                  <span style={{ fontFamily: "'Syne', sans-serif", fontSize: '14px', color: 'var(--dim)' }}>
                    {volumeUnit.toUpperCase()}
                  </span>
                </div>
                <button
                  onClick={() => {
                    const step = volumeUnit === 'l' ? 0.1 : 100
                    setTargetVolume(v => parseFloat((v + step).toFixed(2)))
                  }}
                  style={BAR_BTN}
                >+</button>
              </div>
            </div>
          )}
        </div>

        {/* ── 4. Results ── */}
        {multiplier > 0 && ingredients.length > 0 && (
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={LABEL}>
                {method === 'servings'
                  ? `${servings} × ${cocktail.name}`
                  : `${targetVolume}${volumeUnit} batch`}
              </div>
              {totalBatchVolume > 0 && (
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', color: 'var(--dim)' }}>
                  {volumeUnit === 'l'
                    ? (totalBatchVolume / 1000).toFixed(2) + ' L total'
                    : totalBatchVolume.toLocaleString() + ' ml total'}
                </div>
              )}
            </div>

            <div style={{
              background: 'var(--ink3)', border: '1px solid var(--bsub)',
              borderRadius: '14px', overflow: 'hidden',
            }}>
              {scaled.map((ing, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex', alignItems: 'center',
                    padding: '14px 16px',
                    borderBottom: i < scaled.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                    gap: '12px',
                  }}
                >
                  <div style={{
                    fontFamily: "'DM Mono', monospace",
                    fontSize: '22px', fontWeight: 500,
                    color: 'var(--gold)', minWidth: '100px',
                  }}>
                    {ing.total > 0 ? fmtAmount(ing.total) : '—'}
                  </div>
                  <div style={{
                    fontSize: '15px', color: 'var(--text)', flex: 1,
                    fontFamily: "'Syne', sans-serif",
                  }}>
                    {ing.name}
                  </div>
                  {ing.amount > 0 && (
                    <div style={{ fontSize: '10px', color: 'var(--dim)', fontFamily: "'DM Mono', monospace" }}>
                      {ing.amount}ml ea
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Summary strip — servings mode: Batch Vol · Per Serve · Per Bottle */}
            {method === 'servings' && totalBatchVolume > 0 && (
              <div style={{ marginTop: '10px', display: 'flex', gap: '8px' }}>
                <div style={{
                  flex: 1, padding: '10px 12px',
                  background: 'var(--ink4)', borderRadius: '10px',
                  border: '1px solid var(--bsub)', textAlign: 'center',
                }}>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '13px', color: 'var(--pale)' }}>{fmtAmount(totalBatchVolume)}</div>
                  <div style={{ fontSize: '9px', color: 'var(--dim)', marginTop: '3px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Batch Vol.</div>
                </div>
                <div style={{
                  flex: 1, padding: '10px 12px',
                  background: 'var(--ink4)', borderRadius: '10px',
                  border: '1px solid var(--bsub)', textAlign: 'center',
                }}>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '13px', color: 'var(--pale)' }}>{fmtAmount(baseVolume)}</div>
                  <div style={{ fontSize: '9px', color: 'var(--dim)', marginTop: '3px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Per Serve</div>
                </div>
                <button
                  onClick={() => setBottleIdx(i => (i + 1) % 3)}
                  style={{
                    flex: 1, padding: '10px 12px',
                    background: 'var(--ink4)', borderRadius: '10px',
                    border: '1px solid rgba(255,107,43,0.3)',
                    cursor: 'pointer', textAlign: 'center',
                  }}
                >
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '15px', color: 'var(--gold)' }}>
                    {(totalBatchVolume / BOTTLES[bottleIdx].ml).toFixed(1)}
                  </div>
                  <div style={{ fontSize: '8px', color: 'rgba(255,107,43,0.6)', marginTop: '1px' }}>
                    ×{BOTTLES[bottleIdx].label}
                  </div>
                  <div style={{ fontSize: '9px', color: 'var(--dim)', marginTop: '2px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Per Bottle</div>
                </button>
              </div>
            )}

            {/* Volume mode summary — Servings · Per Serve · Per Bottle */}
            {method === 'volume' && totalBatchVolume > 0 && (
              <div style={{ marginTop: '10px', display: 'flex', gap: '8px' }}>
                <div style={{
                  flex: 1, padding: '10px 12px',
                  background: 'var(--ink4)', borderRadius: '10px',
                  border: '1px solid var(--bsub)', textAlign: 'center',
                }}>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '15px', color: 'var(--pale)' }}>{derivedServings}</div>
                  <div style={{ fontSize: '9px', color: 'var(--dim)', marginTop: '3px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Servings</div>
                </div>
                <div style={{
                  flex: 1, padding: '10px 12px',
                  background: 'var(--ink4)', borderRadius: '10px',
                  border: '1px solid var(--bsub)', textAlign: 'center',
                }}>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '13px', color: 'var(--pale)' }}>{fmtAmount(baseVolume)}</div>
                  <div style={{ fontSize: '9px', color: 'var(--dim)', marginTop: '3px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Per Serve</div>
                </div>
                <button
                  onClick={() => setBottleIdx(i => (i + 1) % 3)}
                  style={{
                    flex: 1, padding: '10px 12px',
                    background: 'var(--ink4)', borderRadius: '10px',
                    border: '1px solid rgba(255,107,43,0.3)',
                    cursor: 'pointer', textAlign: 'center',
                  }}
                >
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '15px', color: 'var(--gold)' }}>
                    {(totalBatchVolume / BOTTLES[bottleIdx].ml).toFixed(1)}
                  </div>
                  <div style={{ fontSize: '8px', color: 'rgba(255,107,43,0.6)', marginTop: '1px' }}>
                    ×{BOTTLES[bottleIdx].label}
                  </div>
                  <div style={{ fontSize: '9px', color: 'var(--dim)', marginTop: '2px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Per Bottle</div>
                </button>
              </div>
            )}
          </div>
        )}

        {multiplier > 0 && ingredients.length === 0 && (
          <div style={{
            padding: '24px', textAlign: 'center',
            color: 'var(--dim)', fontFamily: "'DM Mono', monospace", fontSize: '12px',
            background: 'var(--ink3)', borderRadius: '12px', border: '1px solid var(--bsub)',
          }}>
            No ingredient data for this cocktail
          </div>
        )}

        {/* ── 5. Controls ── */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
          <button
            onClick={reset}
            style={{
              flex: 1, padding: '12px',
              background: 'transparent',
              border: '1px solid var(--bsub)',
              borderRadius: '10px',
              color: 'var(--muted)',
              fontFamily: "'Syne', sans-serif",
              fontWeight: 700, fontSize: '12px',
              cursor: 'pointer', letterSpacing: '0.05em',
            }}
          >
            ↺ Reset
          </button>
          <button
            onClick={() => setShowSelector(true)}
            style={{
              flex: 1, padding: '12px',
              background: 'transparent',
              border: '1px solid var(--bsub)',
              borderRadius: '10px',
              color: 'var(--muted)',
              fontFamily: "'Syne', sans-serif",
              fontWeight: 700, fontSize: '12px',
              cursor: 'pointer', letterSpacing: '0.05em',
            }}
          >
            ⇄ Change Cocktail
          </button>
        </div>

        <div style={{ height: '20px' }} />
      </div>
    </div>
  )
}

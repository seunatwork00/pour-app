import { useState, useEffect, useRef } from 'react'
import { getAllCocktails } from '../api/supabase'
import { isFavourite, addFavourite, removeFavourite, getFavourites } from '../lib/favourites'

const RECENT_KEY = 'pour_recent'

const FILTER_OPTIONS = {
  method:   ['Shake', 'Stir', 'Build', 'Blend', 'Layer', 'Muddle & Shake', 'Muddle & Build'],
  category: ['Aperitif', 'Beer Cocktail', 'Brunch', 'Classic', 'Dessert', 'Digestif', 'Frozen', 'Holiday', 'Hot', 'Modern', 'Punch', 'Shot', 'Sour', 'Tiki', 'Virgin'],
  spirit:   ['Gin', 'Vodka', 'Rum', 'Whiskey', 'Tequila', 'Brandy', 'Mezcal'],
  glass:    ['Coupe', 'Rocks', 'Highball', 'Collins', 'Flute', 'Goblet', 'Snifter', 'Wine Glass', 'Tiki Mug', 'Mug', 'Shot'],
  taste:    ['Sweet', 'Sour', 'Bitter', 'Citrus', 'Fruity', 'Herbal', 'Spicy', 'Creamy', 'Strong'],
}

const METHOD_ICONS = {
  stirred: '⊙', shaken: '≋', built: '▽', blended: '∿', rolled: '○',
}
const GLASS_ICONS = {
  coupe: '∪', rocks: '◻', highball: '▭', martini: '∇',
  'nick & nora': '∪', collins: '▭', flute: '|',
}

// Same colour coding as Cocktail detail page
const TAG_STYLES = {
  spirit:   { bg: 'rgba(160,82,45,0.18)',   color: '#C4784A', border: 'rgba(160,82,45,0.3)' },
  method:   { bg: 'rgba(100,100,180,0.15)', color: '#9090CC', border: 'rgba(100,100,180,0.25)' },
  glass:    { bg: 'rgba(212,168,67,0.12)',  color: '#D4A843', border: 'rgba(212,168,67,0.25)' },
  abv:      { bg: 'rgba(196,64,64,0.15)',   color: '#D07070', border: 'rgba(196,64,64,0.25)' },
  category: { bg: 'rgba(80,140,100,0.15)',  color: '#7AAA85', border: 'rgba(80,140,100,0.25)' },
}

function getFlavour(c) {
  // Custom cocktails store flavour as a JSON object
  const raw = c?.flavour || c?.flavor
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return Object.fromEntries(Object.entries(raw).filter(([, v]) => v > 0))
  }
  // Database cocktails store flavour as individual numeric columns
  const cols = ['sweet', 'sour', 'citrus', 'fruity', 'herbal', 'spicy', 'creamy', 'strong', 'bitter']
  const result = {}
  for (const k of cols) {
    const v = parseFloat(c?.[k])
    if (v > 0) result[k] = v
  }
  return result
}

function getTasteScore(c, taste) {
  const key = taste.toLowerCase()
  const colVal = parseFloat(c?.[key])
  if (!isNaN(colVal) && colVal > 0) return colVal
  const flavour = c?.flavour || c?.flavor
  if (flavour && typeof flavour === 'object') return parseFloat(flavour[key]) || 0
  return 0
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function getRecent() {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]') } catch { return [] }
}

function saveRecent(cocktail) {
  const list = getRecent().filter(c => c.id !== cocktail.id)
  list.unshift({
    id: cocktail.id,
    name: cocktail.name,
    spirit: cocktail.spirit,
    glass: cocktail.glass,
    method: cocktail.method,
    abv: cocktail.abv,
    category: cocktail.category,
    flavour: cocktail.flavour || cocktail.flavor,
  })
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 5)))
}

// ─── Featured Slider Card ────────────────────────────────────────────────────

function SliderCard({ c, onClick }) {
  const flavour = getFlavour(c)
  const flavourEntries = Object.entries(flavour).slice(0, 3)

  return (
    <div
      onClick={onClick}
      style={{
        height: '200px',
        background: 'linear-gradient(155deg, var(--ink3) 0%, var(--ink4) 100%)',
        border: '1px solid var(--bsub)',
        borderRadius: '18px',
        padding: '18px',
        cursor: 'pointer',
        display: 'flex',
        gap: '14px',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Left — text + flavour */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>

        {/* Category above name — plain colored text */}
        {c.category && (
          <div style={{
            fontSize: '8px', fontWeight: 700, letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: TAG_STYLES.category.color,
          }}>{c.category}</div>
        )}

        {/* Name */}
        <div style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: '26px', fontWeight: 700,
          color: 'var(--pale)', lineHeight: 1.05,
          overflow: 'hidden', display: '-webkit-box',
          WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
        }}>{c.name}</div>

        {/* Spirit + ABV — plain colored text */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {c.spirit && (
            <span style={{ fontSize: '8px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: TAG_STYLES.spirit.color }}>
              {c.spirit}
            </span>
          )}
          {c.abv && (
            <span style={{ fontSize: '8px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: TAG_STYLES.abv.color }}>
              {c.abv}% ABV
            </span>
          )}
        </div>

        {/* Flavour profile — directly below tags */}
        {flavourEntries.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '2px' }}>
            {flavourEntries.map(([k, v]) => (
              <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '8px', color: 'var(--dim)', minWidth: '40px', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>{k}</span>
                <div style={{ flex: 1, height: '3px', background: 'var(--ink5)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: v + '%', background: 'var(--gold)', borderRadius: '2px' }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right — image placeholder */}
      <div style={{
        width: '120px', flexShrink: 0,
        borderRadius: '12px',
        background: 'var(--ink5)',
        border: '1px solid var(--bsub)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: '6px',
      }}>
        <div style={{ fontSize: '22px', opacity: 0.25 }}>🍸</div>
        <div style={{ fontSize: '8px', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Photo</div>
      </div>
    </div>
  )
}

// ─── Recent Card (compact, no image) ──────────────────────────────────────────

function RecentCard({ c, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: 'linear-gradient(155deg, var(--ink3) 0%, var(--ink4) 100%)',
        border: '1px solid var(--bsub)',
        borderRadius: '14px',
        padding: '14px 18px',
        cursor: 'pointer',
      }}
    >
      <div style={{
        fontFamily: "'Cormorant Garamond', serif",
        fontSize: '24px', fontWeight: 700,
        color: 'var(--pale)', lineHeight: 1.1,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>{c.name}</div>
      <div style={{ display: 'flex', gap: '8px', marginTop: '5px', flexWrap: 'wrap' }}>
        {c.spirit && (
          <span style={{ fontSize: '8px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: TAG_STYLES.spirit.color }}>
            {c.spirit}
          </span>
        )}
        {c.category && (
          <span style={{ fontSize: '8px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: TAG_STYLES.category.color }}>
            {c.category}
          </span>
        )}
        {c.abv && (
          <span style={{ fontSize: '8px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: TAG_STYLES.abv.color }}>
            {c.abv}% ABV
          </span>
        )}
      </div>
    </div>
  )
}

// ─── Dot indicators (solid circles) ──────────────────────────────────────────

function CarouselDots({ count, index, onGoTo }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', padding: '10px 0 4px' }}>
      {Array.from({ length: count }).map((_, i) => (
        <button
          key={i}
          onClick={() => onGoTo(i)}
          style={{
            width: i === index ? '20px' : '6px',
            height: '6px',
            borderRadius: '3px',
            border: 'none',
            background: i === index ? 'var(--gold)' : 'rgba(255,255,255,0.15)',
            cursor: 'pointer', padding: 0,
            transition: 'width 0.2s, background 0.2s',
          }}
        />
      ))}
    </div>
  )
}

// ─── Featured Carousel ────────────────────────────────────────────────────────

function FeaturedCarousel({ cocktails, onOpen }) {
  const [index, setIndex] = useState(0)
  const timerRef = useRef(null)

  const featured = cocktails.filter(c => c.isDatabase !== false).slice(0, 6)

  function startTimer() {
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setIndex(i => (i + 1) % featured.length)
    }, 3800)
  }

  useEffect(() => {
    if (featured.length === 0) return
    startTimer()
    return () => clearInterval(timerRef.current)
  }, [featured.length])

  function goTo(i) {
    setIndex(i)
    startTimer()
  }

  if (featured.length === 0) return null
  const c = featured[index]

  return (
    <div style={{ paddingTop: '4px' }}>
      <div style={{ padding: '0 20px' }}>
        <SliderCard key={c.id} c={c} onClick={() => onOpen(c)} />
      </div>
      <CarouselDots count={featured.length} index={index} onGoTo={goTo} />
    </div>
  )
}

// ─── Recent (2-up grid) ───────────────────────────────────────────────────────

function RecentCarousel({ recents, cocktails, onOpen }) {
  if (recents.length === 0) return null

  const displayed = recents.slice(0, 2)

  function handleClick(r) {
    const full = cocktails.find(x => x.id === r.id)
    if (full) onOpen(full)
  }

  return (
    <div style={{ margin: '12px 0 4px' }}>
      <div style={{
        padding: '0 20px 10px',
        fontSize: '9px', fontWeight: 700, letterSpacing: '0.18em',
        textTransform: 'uppercase', color: 'var(--dim)',
      }}>Recent</div>
      <div style={{ padding: '0 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        {displayed.map(r => (
          <RecentCard key={r.id} c={r} onClick={() => handleClick(r)} />
        ))}
      </div>
    </div>
  )
}

function CocktailRow({ cocktail: c, onOpen, onFav, isFav }) {
  const methodIcon = METHOD_ICONS[c.method?.toLowerCase()] || '·'
  const glassIcon  = GLASS_ICONS[c.glass?.toLowerCase()] || '○'

  return (
    <div
      onClick={() => onOpen(c)}
      style={{
        display: 'flex', alignItems: 'center',
        padding: '11px 20px',
        borderBottom: '1px solid rgba(255,255,255,0.04)',
        cursor: 'pointer', gap: '12px',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: '18px', fontWeight: 700,
          color: 'var(--pale)', lineHeight: 1.2,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{c.name}</div>
        <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '2px' }}>
          {c.spirit}{c.category ? ` · ${c.category}` : ''}{c.abv ? ` · ${c.abv}%` : ''}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        <span title={c.method} style={{ fontFamily: "'DM Mono', monospace", fontSize: '13px', color: 'var(--dim)' }}>{methodIcon}</span>
        <span title={c.glass}  style={{ fontFamily: "'DM Mono', monospace", fontSize: '13px', color: 'var(--dim)' }}>{glassIcon}</span>
        <button
          onClick={e => onFav(e, c)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: '16px', padding: '4px', lineHeight: 1,
            color: isFav ? 'var(--gold)' : 'var(--dim)',
          }}
        >{isFav ? '★' : '☆'}</button>
      </div>
    </div>
  )
}

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function Home({ openCocktail, onCountLoad }) {
  const [cocktails, setCocktails]               = useState([])
  const [loading, setLoading]                   = useState(true)
  const [searchActive, setSearchActive]         = useState(false)
  const [search, setSearch]                     = useState('')
  const [filters, setFilters]                   = useState({ method: '', category: '', spirit: '', glass: '', taste: '' })
  const [activeFilterGroup, setActiveFilterGroup] = useState(null)
  const [recents, setRecents]                   = useState([])
  const [favs, setFavs]                         = useState({})
  const searchRef = useRef(null)

  useEffect(() => {
    getAllCocktails().then(data => {
      setCocktails(data)
      setLoading(false)
      onCountLoad?.(data.length)
    })
    setRecents(getRecent())
  }, [])

  useEffect(() => {
    const state = {}
    cocktails.forEach(c => { state[c.id] = isFavourite(c.id) })
    setFavs(state)
  }, [cocktails])

  function handleOpen(cocktail) {
    saveRecent(cocktail)
    setRecents(getRecent())
    openCocktail(cocktail)
  }

  function toggleFav(e, cocktail) {
    e.stopPropagation()
    if (isFavourite(cocktail.id)) {
      removeFavourite(cocktail.id)
    } else {
      addFavourite(cocktail)
    }
    setFavs(prev => ({ ...prev, [cocktail.id]: !prev[cocktail.id] }))
  }

  function activateSearch() {
    setSearchActive(true)
    setTimeout(() => searchRef.current?.focus(), 80)
  }

  function deactivateSearch() {
    setSearchActive(false)
    setSearch('')
    setFilters({ method: '', category: '', spirit: '', glass: '', taste: '' })
    setActiveFilterGroup(null)
  }

  function toggleFilter(group, value) {
    setFilters(f => ({ ...f, [group]: f[group] === value ? '' : value }))
    setActiveFilterGroup(null)
  }

  const alphabetical = [...cocktails].sort((a, b) =>
    (a.name || '').localeCompare(b.name || '')
  )

  const results = [...cocktails]
    .filter(c => {
      const q = search.toLowerCase()
      const matchSearch = !q ||
        c.name?.toLowerCase().includes(q) ||
        c.spirit?.toLowerCase().includes(q) ||
        c.category?.toLowerCase().includes(q) ||
        c.glass?.toLowerCase().includes(q) ||
        c.method?.toLowerCase().includes(q) ||
        (Array.isArray(c.ingredients)
          ? c.ingredients.some(i => (i.name || i || '').toLowerCase().includes(q))
          : typeof c.ingredients === 'string' && c.ingredients.toLowerCase().includes(q))
      const matchMethod   = !filters.method   || c.method?.toLowerCase()   === filters.method.toLowerCase()
      const matchCategory = !filters.category || c.category?.toLowerCase() === filters.category.toLowerCase()
      const matchSpirit   = !filters.spirit   || c.spirit?.toLowerCase().includes(filters.spirit.toLowerCase())
      const matchGlass    = !filters.glass    || c.glass?.toLowerCase().includes(filters.glass.toLowerCase())
      return matchSearch && matchMethod && matchCategory && matchSpirit && matchGlass
    })
    .sort((a, b) => {
      if (filters.taste) {
        const diff = getTasteScore(b, filters.taste) - getTasteScore(a, filters.taste)
        if (diff !== 0) return diff
      }
      return (a.name || '').localeCompare(b.name || '')
    })

  // ── SEARCH MODE ──────────────────────────────────────────────────────────

  if (searchActive) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ padding: '12px 20px 0', flexShrink: 0 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            height: '46px',
            background: 'var(--ink4)',
            border: '1px solid var(--gold)',
            borderRadius: '12px',
            padding: '0 14px',
          }}>
            <span style={{ color: 'var(--muted)', fontSize: '16px' }}>⌕</span>
            <input
              ref={searchRef}
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search cocktail or ingredient"
              style={{
                flex: 1, background: 'none', border: 'none', outline: 'none',
                fontFamily: "'Syne', sans-serif", fontSize: '13px', color: 'var(--text)',
              }}
            />
            <button onClick={deactivateSearch} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--muted)', fontSize: '20px', padding: 0, lineHeight: 1,
            }}>×</button>
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', padding: '10px 0 0' }}>
            {Object.keys(FILTER_OPTIONS).map(group => (
              <button
                key={group}
                onClick={() => setActiveFilterGroup(activeFilterGroup === group ? null : group)}
                style={{
                  padding: '5px 12px',
                  borderRadius: '20px',
                  border: `1px solid ${filters[group] ? 'var(--gold)' : 'var(--bsub)'}`,
                  background: filters[group] ? 'rgba(212,175,55,0.12)' : 'transparent',
                  color: filters[group] ? 'var(--gold)' : 'var(--muted)',
                  fontFamily: "'Syne', sans-serif",
                  fontSize: '11px', fontWeight: 600,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                }}
              >
                {filters[group]
                  ? (group === 'taste' ? `↑ ${filters[group]} ×` : `${filters[group]} ×`)
                  : group}
              </button>
            ))}
          </div>

          {activeFilterGroup && (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', padding: '8px 0 0' }}>
              {FILTER_OPTIONS[activeFilterGroup].map(opt => (
                <button
                  key={opt}
                  onClick={() => toggleFilter(activeFilterGroup, opt)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: '16px',
                    border: `1px solid ${filters[activeFilterGroup] === opt ? 'var(--gold)' : 'var(--bsub)'}`,
                    background: filters[activeFilterGroup] === opt ? 'var(--gold)' : 'var(--ink3)',
                    color: filters[activeFilterGroup] === opt ? 'var(--ink)' : 'var(--text)',
                    fontFamily: "'Syne', sans-serif",
                    fontSize: '11px', cursor: 'pointer',
                  }}
                >{opt}</button>
              ))}
            </div>
          )}

          <div style={{
            padding: '10px 0 8px',
            fontSize: '9px', fontWeight: 700, letterSpacing: '0.18em',
            textTransform: 'uppercase', color: 'var(--dim)',
          }}>
            {results.length} results
          </div>
        </div>

        <div className="scroll" style={{ flex: 1 }}>
          {results.map(c => (
            <CocktailRow key={c.id} cocktail={c} onOpen={handleOpen} onFav={toggleFav} isFav={!!favs[c.id]} />
          ))}
          {results.length === 0 && (
            <div style={{
              padding: '48px 20px', textAlign: 'center',
              color: 'var(--dim)', fontFamily: "'DM Mono', monospace", fontSize: '12px',
            }}>no cocktails found</div>
          )}
        </div>
      </div>
    )
  }

  // ── DEFAULT MODE ─────────────────────────────────────────────────────────

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="scroll" style={{ flex: 1 }}>

        {/* Greeting */}
        <div style={{ padding: '20px 20px 12px' }}>
          <div style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic', fontSize: '13px',
            color: 'var(--muted)', marginBottom: '4px',
          }}>{getGreeting()}</div>
          <div style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '28px', fontWeight: 300,
            lineHeight: 1.15, color: 'var(--pale)',
          }}>
            What are you{' '}
            <strong style={{ fontWeight: 700, color: 'var(--gold)' }}>pouring</strong>{' '}
            tonight?
          </div>
        </div>

        {/* Featured Carousel */}
        {!loading && (
          <>
            <div style={{
              padding: '0 20px 8px',
              fontSize: '9px', fontWeight: 700, letterSpacing: '0.18em',
              textTransform: 'uppercase', color: 'var(--dim)',
            }}>Featured</div>
            <FeaturedCarousel cocktails={cocktails} onOpen={handleOpen} />
          </>
        )}

        {/* Recent Carousel */}
        <RecentCarousel recents={recents} cocktails={cocktails} onOpen={handleOpen} />

        {/* Search Bar — sticky */}
        <div style={{
          position: 'sticky', top: 0, zIndex: 10,
          background: 'var(--ink2)',
          padding: '8px 20px 12px',
          borderBottom: '1px solid rgba(255,255,255,0.04)',
        }}>
          <div
            onClick={activateSearch}
            style={{
              height: '46px',
              background: 'var(--ink4)',
              border: '1px solid var(--bsub)',
              borderRadius: '12px',
              display: 'flex', alignItems: 'center',
              gap: '10px', padding: '0 14px',
              cursor: 'text',
            }}
          >
            <span style={{ color: 'var(--dim)', fontSize: '16px' }}>⌕</span>
            <span style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: '13px', color: 'var(--dim)',
            }}>Search cocktail or ingredient</span>
          </div>
        </div>

        {/* Alphabetical List */}
        {loading ? (
          <div style={{
            padding: '40px 20px', textAlign: 'center',
            color: 'var(--muted)', fontFamily: "'DM Mono', monospace", fontSize: '12px',
          }}>loading cocktails...</div>
        ) : (
          <>
            <div style={{
              padding: '0 20px 10px',
              fontSize: '9px', fontWeight: 700, letterSpacing: '0.18em',
              textTransform: 'uppercase', color: 'var(--dim)',
            }}>All Cocktails · {alphabetical.length}</div>
            {alphabetical.map(c => (
              <CocktailRow key={c.id} cocktail={c} onOpen={handleOpen} onFav={toggleFav} isFav={!!favs[c.id]} />
            ))}
          </>
        )}

      </div>
    </div>
  )
}

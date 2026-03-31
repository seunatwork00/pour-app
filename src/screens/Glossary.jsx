import { useState } from 'react'
import { SPIRITS } from '../data/spirits'

const TERMS = [
  { term: 'Double Strain', category: 'Technique', def: 'Straining through both a Hawthorne strainer and a fine-mesh strainer simultaneously. Removes ice shards, fruit pulp, and herb fragments for a perfectly clear result.', tip: 'Use when shaking drinks with citrus, herbs, or muddled ingredients. The Daiquiri, Gimlet, and Whisky Sour all benefit.' },
  { term: 'Dry Shake', category: 'Technique', def: 'Shaking without ice before adding ice for a second shake. Used when a recipe contains egg white — emulsifies the protein for a richer, more stable foam.', tip: 'Try a reverse dry shake: shake with ice first, strain, then dry shake the strained liquid for an even silkier foam.' },
  { term: 'Fat Wash', category: 'Technique', def: 'Infusing a spirit with a fat by combining them, allowing fat-soluble flavour compounds to transfer, then freezing and removing the solidified fat.', tip: 'Classic example: Don Lee\'s Benton\'s Old Fashioned (2007) — bacon fat-washed bourbon.' },
  { term: 'Muddle', category: 'Technique', def: 'Pressing fruit, herbs, or sugar gently to release oils and juice. Requires a muddler — a blunt pestle-like tool.', tip: 'For mint: clap the leaves between your palms instead. Muddling releases bitter chlorophyll. Clapping wakes the oils without bruising.' },
  { term: 'Stirring', category: 'Technique', def: 'The preferred method for spirit-forward, all-alcohol cocktails. Chills and dilutes without aeration. The result is silky, clear, and precise.', tip: 'Rule of thumb: all booze → stir. Contains citrus, dairy, eggs, or syrups → shake.' },
  { term: 'Rocks Glass', category: 'Glassware', def: 'Also called a lowball or Old Fashioned glass. A short, wide-mouthed tumbler holding 6–10oz. Designed for spirit-forward cocktails served over ice.', tip: 'The wide mouth lets you smell the drink before you taste it. For aromatic cocktails the glass shape is part of the experience.' },
  { term: 'Coupe', category: 'Glassware', def: 'A shallow, broad-bowled stemmed glass. Originally designed for champagne. Now the preferred glass for many classic cocktails served up — Daiquiri, Sidecar, Gimlet.', tip: 'Always chill the coupe before use. A warm glass kills a cold cocktail instantly.' },
  { term: 'Hawthorne Strainer', category: 'Tool', def: 'A flat strainer with a spring coil around the edge, used to strain cocktails from a shaker tin. The spring catches ice and large solids.', tip: 'Squeeze the spring tighter for finer straining. Use alongside a fine mesh strainer for a double strain.' },
  { term: 'Vermouth', category: 'Ingredient', def: 'A fortified, aromatised wine flavoured with botanicals. Comes in dry (French-style) and sweet (Italian-style). Oxidises in weeks — store in the fridge.', tip: 'The single biggest upgrade most bartenders can make: fresh vermouth, refrigerated. More Martinis are ruined by oxidised vermouth than anything else.' },
  { term: 'Bitters', category: 'Ingredient', def: 'Concentrated botanical tinctures used by the dash. Angostura is the most universal. Peychaud\'s is lighter and more floral. Orange bitters are drier.', tip: 'Bitters are the salt and pepper of cocktails — invisible when right, glaringly absent when missing.' },
]

const catColors = {
  Technique: { bg: 'rgba(212,168,67,0.12)', color: 'var(--gold)' },
  Glassware: { bg: 'rgba(58,106,154,0.15)', color: '#7AAAE0' },
  Ingredient: { bg: 'rgba(74,122,85,0.15)', color: '#7AAA85' },
  Tool: { bg: 'rgba(130,80,50,0.15)', color: '#C4885A' },
}

export default function Glossary({ navigate }) {
  const [tab, setTab] = useState('terms')
  const [openTerm, setOpenTerm] = useState(null)
  const [spiritType, setSpiritType] = useState('all')
  const [spiritSearch, setSpiritSearch] = useState('')

  const filteredSpirits = SPIRITS.filter(s => {
    const matchType = spiritType === 'all' || s.type === spiritType
    const q = spiritSearch.toLowerCase()
    const matchSearch = !q || s.name.toLowerCase().includes(q) || s.taste.toLowerCase().includes(q)
    return matchType && matchSearch
  })

  const tierColors = { well: '#8A7F68', mid: '#D4A843', premium: '#C4784A' }
  const tierLabels = { well: 'House', mid: 'Mid', premium: 'Premium' }
  const typeColors = { vodka: '#A8C8E0', gin: '#8BB8D4', whisky: '#D4A843', rum: '#C4784A', tequila: '#9AB870', liqueur: '#D07070' }
  const typeLabels = { vodka: 'Vodka', gin: 'Gin', whisky: 'Whisky', rum: 'Rum', tequila: 'Tequila & Mezcal', liqueur: 'Liqueurs' }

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

      {/* TERMS TAB */}
      {tab === 'terms' && (
        <div className="scroll" style={{ flex: 1, padding: '12px 0 20px' }}>
          {TERMS.map((entry, i) => (
            <div key={i} onClick={() => setOpenTerm(openTerm === i ? null : i)} style={{
              background: 'var(--ink3)', border: `1px solid ${openTerm === i ? 'var(--bmid)' : 'var(--bsub)'}`,
              borderRadius: '11px', padding: '13px',
              margin: '0 20px 7px', cursor: 'pointer', transition: 'all 0.15s'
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
              {openTerm === i && (
                <>
                  <div style={{ fontSize: '12px', color: 'var(--muted)', lineHeight: 1.6, marginTop: '8px' }}>{entry.def}</div>
                  <div style={{ marginTop: '7px', padding: '7px 11px', background: 'var(--ink5)', borderRadius: '7px', fontSize: '11px', color: 'var(--dim)', lineHeight: 1.5, fontStyle: 'italic' }}>💡 {entry.tip}</div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {/* SPIRITS TAB */}
      {tab === 'spirits' && (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <div style={{ margin: '12px 20px 0', height: '40px', background: 'var(--ink4)', border: '1px solid var(--bsub)', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '8px', padding: '0 13px', flexShrink: 0 }}>
            <span style={{ color: 'var(--dim)', fontSize: '14px' }}>⌕</span>
            <input value={spiritSearch} onChange={e => setSpiritSearch(e.target.value)} placeholder="Search brands, e.g. Grey Goose…" style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontFamily: "'Syne', sans-serif", fontSize: '12px', color: 'var(--text)' }} />
          </div>
          <div style={{ display: 'flex', gap: '6px', padding: '10px 20px 0', overflowX: 'auto', flexShrink: 0 }}>
            {['all', 'vodka', 'gin', 'whisky', 'rum', 'tequila', 'liqueur'].map(t => (
              <button key={t} onClick={() => setSpiritType(t)} style={{
                padding: '5px 12px', borderRadius: '20px', whiteSpace: 'nowrap',
                border: `1px solid ${spiritType === t ? 'var(--gold)' : 'var(--bsub)'}`,
                background: spiritType === t ? 'var(--gold)' : 'transparent',
                color: spiritType === t ? 'var(--ink)' : 'var(--muted)',
                fontFamily: "'Syne', sans-serif", fontSize: '11px', fontWeight: 600, cursor: 'pointer'
              }}>{t === 'all' ? 'All' : typeLabels[t] || t}</button>
            ))}
          </div>
          <div className="scroll" style={{ flex: 1, padding: '10px 0 20px' }}>
            {filteredSpirits.map((s, i) => (
              <div key={i} onClick={() => setOpenTerm(s.name === openTerm ? null : s.name)} style={{
                background: 'var(--ink3)', border: `1px solid ${openTerm === s.name ? 'var(--bmid)' : 'var(--bsub)'}`,
                borderRadius: '11px', padding: '13px', margin: '0 20px 7px', cursor: 'pointer'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: `${typeColors[s.type]}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <svg width="18" height="22" viewBox="0 0 18 22" fill="none">
                      <path d="M5 2h8l-1.5 18H6.5Z" stroke={typeColors[s.type]} strokeWidth="1.4" fill="none"/>
                      <ellipse cx="9" cy="2.5" rx="3" ry="1" stroke={typeColors[s.type]} strokeWidth="1"/>
                    </svg>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '17px', fontWeight: 700, color: 'var(--pale)' }}>{s.name}</div>
                    <div style={{ fontSize: '10px', color: 'var(--dim)', marginTop: '1px', fontFamily: "'DM Mono', monospace" }}>{s.country} · {s.abv}</div>
                  </div>
                  <span style={{ fontSize: '8px', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: tierColors[s.tier] }}>{tierLabels[s.tier]}</span>
                </div>
                {openTerm === s.name && (
                  <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid var(--bsub)' }}>
                    <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '6px' }}><span style={{ color: 'var(--text)', fontWeight: 600 }}>Taste: </span>{s.taste}</div>
                    <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '8px' }}><span style={{ color: 'var(--text)', fontWeight: 600 }}>Works in: </span>{s.use}</div>
                    <div style={{ padding: '8px 11px', background: 'var(--ink5)', borderRadius: '7px', fontSize: '11px', color: 'var(--dim)', lineHeight: 1.5, fontStyle: 'italic' }}>💡 {s.note}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
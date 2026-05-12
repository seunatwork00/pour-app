import React, { useState, useEffect } from 'react'
import { createCustomCocktail, updateCustomCocktail, getCustomCocktails } from '../api/supabase'
import { generateAppearance, generateFlavor, calculateVolume, calculateABV } from '../lib/generator'

const INPUT = {
  width: '100%',
  padding: '8px 10px',
  background: 'var(--ink1)',
  border: '1px solid var(--bsub)',
  color: 'var(--text)',
  borderRadius: '6px',
  fontFamily: "'Syne', sans-serif",
  fontSize: '13px',
  outline: 'none'
}

const SELECT = { ...INPUT, cursor: 'pointer' }

const LABEL = {
  fontSize: '10px',
  fontWeight: 700,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: 'var(--dim)',
  display: 'block',
  marginBottom: '5px'
}

const SPIRITS = ['Rum', 'Whiskey', 'Gin', 'Tequila', 'Vodka', 'Brandy', 'Mezcal', 'Cognac', 'Pisco', 'Amaretto']
const ICE = ['None', 'Cubed', 'Crushed', 'Block', 'Pebble']
const GLASSES = ['Collins', 'Coupe', 'Flute', 'Goblet', 'Highball', 'Mug', 'Pint', 'Rocks', 'Shot', 'Snifter', 'Tiki Mug', 'Wine Glass']
const GARNISHES = ['None', 'Lime Wedge', 'Lime Wheel', 'Lemon Twist', 'Orange Peel', 'Mint', 'Cherry', 'Olive', 'Cucumber', 'Salt Rim', 'Sugar Rim']
const METHODS = ['Shake', 'Stir', 'Build', 'Blend', 'Layer', 'Muddle & Shake', 'Muddle & Build', 'Straight', 'Batch & Chill']
const CATEGORIES = ['Custom', 'Aperitif', 'Beer Cocktail', 'Brunch', 'Classic', 'Dessert', 'Digestif', 'Frozen', 'Holiday', 'Hot', 'Modern', 'Punch', 'Shot', 'Sour', 'Tiki', 'Virgin']

function normalizeMethod(m) {
  if (!m) return ''
  const map = {
    stirred: 'Stir', shaken: 'Shake', built: 'Build', blended: 'Blend', rolled: 'Roll', thrown: 'Throw',
    stir: 'Stir', shake: 'Shake', build: 'Build', blend: 'Blend', roll: 'Roll', throw: 'Throw',
  }
  return map[m.toLowerCase().trim()] || m
}

function ingredientsToString(ing) {
  if (!ing) return ''
  if (typeof ing === 'string') return ing
  if (Array.isArray(ing)) return ing.map(i => `${i.amount}ml ${i.name}`).join('\n')
  return ''
}

export default function AddCocktail({ navigate, editCocktail }) {
  // _prefillFlavour flag means this is a duplicate — not a true edit
  const isEditing = !!editCocktail && !editCocktail._prefillFlavour

  const [formData, setFormData] = useState({
    name: editCocktail?.name || '',
    spirit: editCocktail?.spirit || '',
    ice: editCocktail?.appearance?.ice_type || 'None',
    glass: editCocktail?.glass || '',
    garnish: editCocktail?.appearance?.garnish || editCocktail?.garnish || 'None',
    ingredients: ingredientsToString(editCocktail?.ingredients),
    method: normalizeMethod(editCocktail?.method || ''),
    category: editCocktail?.category || 'Custom',
    origin: editCocktail?.origin || '',
    history: editCocktail?.history || '',
    notes: editCocktail?.notes || editCocktail?.note || '',
  })

  // Pre-populate preview when duplicating a cocktail that has flavour data
  const [preview, setPreview] = useState(() => {
    if (!editCocktail?._prefillFlavour) return null
    const existingFlavour = editCocktail.flavour || editCocktail.flavor
    if (!existingFlavour || typeof existingFlavour !== 'object') return null
    const volume = calculateVolume(ingredientsToString(editCocktail.ingredients))
    const abv = editCocktail.abv || calculateABV(ingredientsToString(editCocktail.ingredients))
    return {
      volume,
      abv,
      appearance: editCocktail.appearance || generateAppearance(editCocktail.name, ingredientsToString(editCocktail.ingredients)),
      flavor: Object.fromEntries(Object.entries(existingFlavour).filter(([, v]) => v > 0)),
    }
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [existingNames, setExistingNames] = useState([])

  useEffect(() => {
    getCustomCocktails().then(cs => setExistingNames(cs.map(c => c.name.toLowerCase())))
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (preview) setPreview(null)
  }

  const generatePreview = () => {
    setError('')
    if (!formData.name || !formData.spirit || !formData.ingredients) {
      setError('Name, Spirit, and Ingredients are required')
      return
    }
    const volume = calculateVolume(formData.ingredients)
    const abv = calculateABV(formData.ingredients)
    const appearance = generateAppearance(formData.name, formData.ingredients)
    const flavor = generateFlavor(formData.name, formData.ingredients, volume)
    setPreview({ volume, abv, appearance, flavor })
  }

  const saveCocktail = async () => {
    if (!preview) { setError('Generate preview first'); return }

    // Duplicate name check
    const nameLower = formData.name.toLowerCase().trim()
    const isDuplicate = existingNames.some(n =>
      n === nameLower && (!isEditing || n !== editCocktail?.name?.toLowerCase())
    )
    if (isDuplicate) {
      setError(`A cocktail named "${formData.name}" already exists in My Bar`)
      return
    }

    setLoading(true)
    setError('')

    try {
      const payload = {
        name: formData.name,
        spirit: formData.spirit,
        category: formData.category,
        glass: formData.glass,
        abv: preview.abv,
        ingredients: formData.ingredients,
        method: formData.method,
        instructions: formData.method,
        origin: formData.origin,
        history: formData.history,
        notes: formData.notes,
        appearance: {
          garnish: formData.garnish,
          ice_type: formData.ice,
          volume: preview.volume,
          colors: preview.appearance.colors,
          particulates: preview.appearance.particulates,
          carbonation: preview.appearance.carbonation,
          topped_with: preview.appearance.topped_with,
          foam: preview.appearance.foam
        },
        flavor: preview.flavor
      }

      if (isEditing) {
        await updateCustomCocktail(editCocktail.id, payload)
      } else {
        await createCustomCocktail(payload)
      }

      navigate('favourites')
    } catch (err) {
      setError(err.message || 'Error saving cocktail')
    } finally {
      setLoading(false)
    }
  }

  const row = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }

  return (
    <div className="scroll" style={{ height: '100%', padding: '20px' }}>

      {/* HEADER */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h2 style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: '26px', fontWeight: 700,
          color: 'var(--gold)', margin: 0
        }}>{isEditing ? 'Edit Cocktail' : 'New Cocktail'}</h2>
        <button onClick={() => navigate('favourites')} style={{
          background: 'none', border: 'none',
          color: 'var(--dim)', fontSize: '12px',
          cursor: 'pointer', fontFamily: "'Syne', sans-serif"
        }}>✕ Cancel</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

        {/* ROW 1: NAME */}
        <div>
          <label style={LABEL}>Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Jungle Bird"
            style={INPUT}
          />
        </div>

        {/* ROW 2: SPIRIT + ICE */}
        <div style={row}>
          <div>
            <label style={LABEL}>Spirit *</label>
            <select name="spirit" value={formData.spirit} onChange={handleChange} style={SELECT}>
              <option value="">Select...</option>
              {SPIRITS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label style={LABEL}>Ice</label>
            <select name="ice" value={formData.ice} onChange={handleChange} style={SELECT}>
              {ICE.map(i => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>
        </div>

        {/* ROW 3: GLASS + GARNISH */}
        <div style={row}>
          <div>
            <label style={LABEL}>Glass</label>
            <select name="glass" value={formData.glass} onChange={handleChange} style={SELECT}>
              <option value="">Select...</option>
              {GLASSES.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label style={LABEL}>Garnish</label>
            <select name="garnish" value={formData.garnish} onChange={handleChange} style={SELECT}>
              {GARNISHES.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>

        {/* ROW 4: INGREDIENTS */}
        <div>
          <label style={LABEL}>Ingredients *</label>
          <textarea
            name="ingredients"
            value={formData.ingredients}
            onChange={handleChange}
            placeholder={'45ml White Rum\n25ml Lime Juice\n15ml Simple Syrup'}
            style={{
              ...INPUT,
              minHeight: '96px',
              resize: 'vertical',
              lineHeight: 1.6,
              fontFamily: "'DM Mono', monospace",
              fontSize: '12px'
            }}
          />
          <div style={{ fontSize: '10px', color: 'var(--dim)', marginTop: '4px' }}>
            One ingredient per line · include amount in ml
          </div>
        </div>

        {/* ROW 5: METHOD */}
        <div>
          <label style={LABEL}>Method</label>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {METHODS.map(m => (
              <button
                key={m}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, method: m }))}
                style={{
                  padding: '6px 14px',
                  borderRadius: '20px',
                  border: `1px solid ${formData.method === m ? 'var(--gold)' : 'var(--bsub)'}`,
                  background: formData.method === m ? 'var(--gold)' : 'transparent',
                  color: formData.method === m ? 'var(--ink2)' : 'var(--muted)',
                  fontFamily: "'Syne', sans-serif",
                  fontSize: '11px', fontWeight: 600,
                  cursor: 'pointer'
                }}
              >{m}</button>
            ))}
          </div>
        </div>

        {/* CATEGORY BADGE */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '10px', color: 'var(--dim)' }}>Category</span>
          <span style={{
            padding: '2px 8px', borderRadius: '4px',
            fontSize: '10px', fontWeight: 700, letterSpacing: '0.08em',
            background: 'rgba(212,168,67,0.1)',
            color: 'var(--gold)',
            border: '1px solid rgba(212,168,67,0.2)'
          }}>{formData.category.toUpperCase()}</span>
        </div>

        {error && (
          <div style={{
            background: 'rgba(255,0,0,0.08)',
            border: '1px solid rgba(255,0,0,0.25)',
            color: '#ff6b6b',
            padding: '10px 12px',
            borderRadius: '6px',
            fontSize: '12px'
          }}>{error}</div>
        )}

        {/* PREVIEW BUTTON */}
        <button
          type="button"
          onClick={generatePreview}
          style={{
            padding: '11px',
            background: 'transparent',
            color: 'var(--gold)',
            border: '1px solid var(--gold)',
            borderRadius: '6px',
            fontFamily: "'Syne', sans-serif",
            fontWeight: 700, fontSize: '13px',
            cursor: 'pointer',
            letterSpacing: '0.05em'
          }}
        >
          ◎ Generate Preview
        </button>
      </div>

      {/* PREVIEW PANEL */}
      {preview && (
        <div style={{
          marginTop: '24px',
          background: 'var(--ink1)',
          border: '1px solid var(--bsub)',
          borderRadius: '10px',
          padding: '16px'
        }}>
          <div style={{
            fontSize: '9px', fontWeight: 700, letterSpacing: '0.18em',
            textTransform: 'uppercase', color: 'var(--gold)',
            marginBottom: '14px'
          }}>Preview</div>

          {/* TOP ROW: Stats + Image placeholder */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '14px' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[
                ['Volume', preview.volume + ' ml'],
                ['ABV', preview.abv + '%'],
              ].map(([k, v]) => (
                <div key={k} style={{
                  background: 'var(--ink2)', borderRadius: '6px',
                  padding: '8px 10px'
                }}>
                  <div style={{ fontSize: '9px', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '3px' }}>{k}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text)', fontFamily: "'DM Mono', monospace" }}>{v}</div>
                </div>
              ))}
            </div>
            {/* Image placeholder */}
            <div style={{
              width: '100px', flexShrink: 0,
              borderRadius: '10px',
              background: 'var(--ink2)',
              border: '1px solid var(--bsub)',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: '6px',
            }}>
              <div style={{ fontSize: '28px', opacity: 0.2 }}>🍸</div>
              <div style={{ fontSize: '8px', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Photo</div>
            </div>
          </div>

          {/* FLAVOUR BARS — only show flavours with a value */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '9px', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Flavour Profile</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {Object.entries(preview.flavor).filter(([, v]) => v > 0).map(([k, v]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '9px', color: 'var(--dim)', minWidth: '48px', textTransform: 'capitalize' }}>{k}</span>
                  <div style={{ flex: 1, height: '3px', background: 'var(--ink5)', borderRadius: '2px' }}>
                    <div style={{ height: '100%', width: v + '%', background: 'var(--gold)', borderRadius: '2px' }} />
                  </div>
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '9px', color: 'var(--dim)', minWidth: '22px' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ADVANCED SETTINGS */}
          <button
            type="button"
            onClick={() => setAdvancedOpen(o => !o)}
            style={{
              width: '100%', padding: '9px 12px',
              background: 'transparent',
              border: '1px solid var(--bsub)',
              borderRadius: '6px',
              fontFamily: "'Syne', sans-serif",
              fontSize: '11px', fontWeight: 600,
              color: 'var(--dim)', cursor: 'pointer',
              letterSpacing: '0.05em',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              marginBottom: '10px'
            }}
          >
            <span>⚙ Advanced Settings</span>
            <span style={{ fontSize: '9px' }}>{advancedOpen ? '▲' : '▼'}</span>
          </button>

          {advancedOpen && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '14px', padding: '12px', background: 'var(--ink2)', borderRadius: '8px', border: '1px solid var(--bsub)' }}>
              <div style={{ fontSize: '9px', color: 'var(--dim)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '2px' }}>
                Match database cocktail standard
              </div>

              <div style={row}>
                <div>
                  <label style={LABEL}>Category</label>
                  <select name="category" value={formData.category} onChange={handleChange} style={SELECT}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={LABEL}>Country / Origin</label>
                  <input type="text" name="origin" value={formData.origin} onChange={handleChange} placeholder="e.g. Cuba" style={INPUT} />
                </div>
              </div>

              <div>
                <label style={LABEL}>History / Background</label>
                <textarea
                  name="history"
                  value={formData.history}
                  onChange={handleChange}
                  placeholder="Background story of this cocktail..."
                  style={{ ...INPUT, minHeight: '72px', resize: 'vertical', lineHeight: 1.6 }}
                />
              </div>

              <div>
                <label style={LABEL}>Bartender's Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Tips, variations, serving suggestions..."
                  style={{ ...INPUT, minHeight: '60px', resize: 'vertical', lineHeight: 1.6 }}
                />
              </div>
            </div>
          )}

          {/* SAVE */}
          <button
            type="button"
            onClick={saveCocktail}
            disabled={loading}
            style={{
              width: '100%',
              padding: '11px',
              background: loading ? 'var(--dim)' : 'var(--gold)',
              color: 'var(--ink2)',
              border: 'none',
              borderRadius: '6px',
              fontFamily: "'Syne', sans-serif",
              fontWeight: 700, fontSize: '13px',
              cursor: loading ? 'not-allowed' : 'pointer',
              letterSpacing: '0.05em'
            }}
          >
            {loading ? 'Saving...' : isEditing ? '✓ Save Changes' : '✓ Save to My Bar'}
          </button>
        </div>
      )}

      <div style={{ height: '24px' }} />
    </div>
  )
}

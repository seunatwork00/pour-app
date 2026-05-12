import { useState, useEffect } from 'react'
import { getCustomCocktails, deleteCustomCocktail } from '../api/supabase'
import { getFavourites, removeFavourite } from '../lib/favourites'

function CocktailRow({ cocktail, onView, onEdit, editLabel, onDuplicate, onRemove, removeLabel, removeColor }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '12px 14px',
      background: 'var(--ink3)',
      border: '1px solid var(--bsub)',
      borderRadius: '10px',
      marginBottom: '8px'
    }}>
      <div style={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={onView}>
        <div style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: '17px', fontWeight: 700,
          color: 'var(--pale)',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
        }}>{cocktail.name}</div>
        <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '2px' }}>
          {cocktail.spirit}{cocktail.glass ? ` · ${cocktail.glass}` : ''}
          {cocktail.abv ? ` · ${cocktail.abv}% abv` : ''}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
        {onEdit && (
          <button onClick={onEdit} style={{
            padding: '5px 10px',
            background: 'transparent',
            border: '1px solid var(--bsub)',
            color: 'var(--muted)',
            borderRadius: '6px',
            fontSize: '11px', fontWeight: 600,
            cursor: 'pointer',
            fontFamily: "'Syne', sans-serif"
          }}>{editLabel || 'Edit'}</button>
        )}
        {onDuplicate && (
          <button onClick={onDuplicate} style={{
            padding: '5px 10px',
            background: 'transparent',
            border: '1px solid var(--bsub)',
            color: 'var(--muted)',
            borderRadius: '6px',
            fontSize: '11px', fontWeight: 600,
            cursor: 'pointer',
            fontFamily: "'Syne', sans-serif"
          }}>Duplicate</button>
        )}
        <button onClick={onRemove} style={{
          padding: '5px 10px',
          background: 'transparent',
          border: `1px solid ${removeColor || 'rgba(196,64,64,0.3)'}`,
          color: removeColor || '#D07070',
          borderRadius: '6px',
          fontSize: '11px', fontWeight: 600,
          cursor: 'pointer',
          fontFamily: "'Syne', sans-serif"
        }}>{removeLabel || 'Remove'}</button>
      </div>
    </div>
  )
}

function SectionLabel({ children }) {
  return (
    <div style={{
      fontSize: '9px', fontWeight: 700, letterSpacing: '0.18em',
      textTransform: 'uppercase', color: 'var(--dim)',
      marginBottom: '10px', marginTop: '4px'
    }}>{children}</div>
  )
}

function EmptyState({ children }) {
  return (
    <div style={{
      padding: '20px',
      textAlign: 'center',
      color: 'var(--dim)',
      fontSize: '12px',
      fontStyle: 'italic',
      background: 'var(--ink1)',
      borderRadius: '10px',
      border: '1px dashed var(--bsub)',
      marginBottom: '8px'
    }}>{children}</div>
  )
}

export default function Favourites({ navigate, openCocktail }) {
  const [customs, setCustoms] = useState([])
  const [dbFavs, setDbFavs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const custom = await getCustomCocktails()
      setCustoms(custom)
      setDbFavs(getFavourites())
      setLoading(false)
    }
    load()
  }, [])

  async function handleDeleteCustom(cocktail) {
    const confirmed = window.confirm(
      `Remove "${cocktail.name}" permanently?\n\nThis cannot be undone.`
    )
    if (!confirmed) return
    try {
      await deleteCustomCocktail(cocktail.id, cocktail.name)
      setCustoms(prev => prev.filter(c => c.id !== cocktail.id))
    } catch (err) {
      alert('Error removing cocktail: ' + err.message)
    }
  }

  function handleRemoveFav(cocktail) {
    removeFavourite(cocktail.id)
    setDbFavs(prev => prev.filter(f => f.id !== cocktail.id))
  }

  const totalCount = customs.length + dbFavs.length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="scroll" style={{ flex: 1, padding: '20px' }}>

        {/* HEADER */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic', fontSize: '13px',
            color: 'var(--muted)', marginBottom: '4px'
          }}>Your collection</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
            <h2 style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: '30px', fontWeight: 700,
              color: 'var(--gold)', margin: 0
            }}>My Bar</h2>
            {!loading && (
              <span style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: '11px', color: 'var(--dim)'
              }}>{totalCount} saved</span>
            )}
          </div>
        </div>

        {loading ? (
          <div style={{
            padding: '40px 20px', textAlign: 'center',
            color: 'var(--muted)', fontFamily: "'DM Mono', monospace", fontSize: '12px'
          }}>loading...</div>
        ) : (
          <>
            {/* MY COCKTAILS */}
            <SectionLabel>My Cocktails</SectionLabel>
            {customs.length === 0
              ? <EmptyState>No custom cocktails yet — add one below</EmptyState>
              : customs.map(c => (
                <CocktailRow
                  key={c.id}
                  cocktail={c}
                  onView={() => openCocktail(c)}
                  onEdit={() => navigate('add', c)}
                  onRemove={() => handleDeleteCustom(c)}
                  removeLabel="Delete"
                />
              ))
            }

            {/* SAVED FROM LIBRARY */}
            <div style={{ marginTop: '20px' }}>
              <SectionLabel>Favourites</SectionLabel>
              {dbFavs.length === 0
                ? <EmptyState>Star cocktails from the library to save them here</EmptyState>
                : dbFavs.map(c => (
                  <CocktailRow
                    key={c.id}
                    cocktail={c}
                    onView={() => openCocktail(c)}
                    onDuplicate={() => navigate('add', { ...c, name: c.name + ' House', _prefillFlavour: true })}
                    removeLabel="Unfavourite"
                    removeColor="rgba(212,168,67,0.4)"
                    onRemove={() => handleRemoveFav(c)}
                  />
                ))
              }
            </div>
          </>
        )}

        <div style={{ height: '12px' }} />
      </div>

      {/* ADD BUTTON */}
      <div style={{
        padding: '14px 20px',
        borderTop: '1px solid var(--bsub)',
        background: 'var(--ink2)',
        flexShrink: 0
      }}>
        <button
          onClick={() => navigate('add')}
          style={{
            width: '100%',
            padding: '12px',
            background: 'var(--gold)',
            color: 'var(--ink2)',
            border: 'none',
            borderRadius: '8px',
            fontFamily: "'Syne', sans-serif",
            fontWeight: 700, fontSize: '13px',
            cursor: 'pointer',
            letterSpacing: '0.05em'
          }}
        >
          + Add Custom Cocktail
        </button>
      </div>
    </div>
  )
}

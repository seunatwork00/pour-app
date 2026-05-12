import { useState } from 'react'
import Home from './screens/Home'
import Cocktail from './screens/Cocktail'
import Glossary from './screens/Glossary'
import Favourites from './screens/Favourites'
import AddCocktail from './screens/AddCocktail'
import Batch from './screens/Batch'
import BottomNav from './components/BottomNav'

export default function App() {
  const [screen, setScreen] = useState('home')
  const [selectedCocktail, setSelectedCocktail] = useState(null)
  const [editCocktail, setEditCocktail] = useState(null)
  const [batchCocktail, setBatchCocktail] = useState(null)
  const [returnScreen, setReturnScreen] = useState('home')
  const [cocktailCount, setCocktailCount] = useState(null)
  const [batchReturnScreen, setBatchReturnScreen] = useState('home')

  function navigate(to, data = null) {
    if (to === 'add') {
      setEditCocktail(data || null)
    } else if (to === 'batch') {
      setBatchCocktail(data || null)
      setBatchReturnScreen(screen)
    }
    setScreen(to)
  }

  function openCocktail(cocktail, from = 'home') {
    setSelectedCocktail(cocktail)
    setReturnScreen(from)
    setScreen('cocktail')
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      maxWidth: '480px',
      margin: '0 auto',
      background: 'var(--ink2)',
      borderLeft: '1px solid rgba(255,255,255,0.04)',
      borderRight: '1px solid rgba(255,255,255,0.04)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* TOP BAR */}
      <div style={{
        height: '56px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        borderBottom: '1px solid var(--bsub)',
        flexShrink: 0,
        background: 'var(--ink2)',
        zIndex: 10
      }}>
        <div
          onClick={() => navigate('home')}
          style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '22px',
            fontWeight: 700,
            color: 'var(--gold)',
            letterSpacing: '0.03em',
            cursor: 'pointer',
          }}
        >
          Pour <span style={{
            color: 'var(--muted)',
            fontStyle: 'italic',
            fontWeight: 300,
            fontSize: '14px',
            marginLeft: '4px'
          }}>bartender's bible</span>
        </div>
        <div style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: '10px',
          color: 'var(--dim)'
        }}>
          {cocktailCount !== null ? `${cocktailCount.toLocaleString()} cocktails` : '—'}
        </div>
      </div>

      {/* SCREENS */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {screen === 'home' && <Home openCocktail={openCocktail} onCountLoad={setCocktailCount} />}
        {screen === 'cocktail' && (
          <Cocktail
            navigate={navigate}
            cocktail={selectedCocktail}
            returnScreen={returnScreen}
          />
        )}
        {screen === 'glossary' && <Glossary navigate={navigate} />}
        {screen === 'favourites' && (
          <Favourites
            navigate={navigate}
            openCocktail={(c) => openCocktail(c, 'favourites')}
          />
        )}
        {screen === 'add' && (
          <AddCocktail
            navigate={navigate}
            editCocktail={editCocktail}
          />
        )}
        {screen === 'batch' && (
          <Batch
            navigate={navigate}
            initialCocktail={batchCocktail}
            returnScreen={batchReturnScreen}
          />
        )}
      </div>

      {/* BOTTOM NAV */}
      <BottomNav screen={screen} navigate={navigate} />
    </div>
  )
}

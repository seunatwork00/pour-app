import { useState } from 'react'
import Home from './screens/Home'
import Cocktail from './screens/Cocktail'
import Glossary from './screens/Glossary'
import Manager from './screens/Manager'
import BottomNav from './components/BottomNav'

export default function App() {
  const [screen, setScreen] = useState('home')
  const [selectedCocktail, setSelectedCocktail] = useState(null)

  function navigate(to) {
    setScreen(to)
  }

  function openCocktail(cocktail) {
    setSelectedCocktail(cocktail)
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
        <div style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: '22px',
          fontWeight: 700,
          color: 'var(--gold)',
          letterSpacing: '0.03em'
        }}>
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
        }}>1,024 cocktails</div>
      </div>

      {/* SCREENS */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {screen === 'home' && <Home navigate={navigate} openCocktail={openCocktail} />}
        {screen === 'cocktail' && <Cocktail navigate={navigate} cocktail={selectedCocktail} />}
        {screen === 'glossary' && <Glossary navigate={navigate} />}
        {screen === 'manager' && <Manager navigate={navigate} />}
      </div>

      {/* BOTTOM NAV */}
      <BottomNav screen={screen} navigate={navigate} />
    </div>
  )
}
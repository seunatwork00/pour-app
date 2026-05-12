export default function BottomNav({ screen, navigate }) {
  const items = [
    { id: 'home',       label: 'Discover', icon: '⌂' },
    { id: 'favourites', label: 'My Bar',   icon: '★' },
    { id: 'batch',      label: 'Batch',    icon: '◉' },
    { id: 'glossary',   label: 'Glossary', icon: '❧' },
  ]

  return (
    <div style={{
      height: '64px',
      display: 'flex',
      alignItems: 'center',
      borderTop: '1px solid var(--bsub)',
      background: 'var(--ink2)',
      flexShrink: 0,
      paddingBottom: '4px'
    }}>
      {items.map(item => (
        <button key={item.id} onClick={() => navigate(item.id)} style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '4px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '8px 4px'
        }}>
          <span style={{ fontSize: '18px', lineHeight: 1 }}>{item.icon}</span>
          <span style={{
            fontSize: '9px',
            fontWeight: 700,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: screen === item.id ? 'var(--gold)' : 'var(--dim)',
            fontFamily: "'Syne', sans-serif"
          }}>{item.label}</span>
          {screen === item.id && (
            <div style={{
              width: '4px', height: '4px',
              borderRadius: '50%',
              background: 'var(--gold)'
            }} />
          )}
        </button>
      ))}
    </div>
  )
}

export default function Manager({ navigate }) {
  const stocks = [
    { name: "Hendrick's Gin", detail: '£38.00/bottle · £0.054/ml', pct: 72, color: '#4A7A55' },
    { name: 'Campari', detail: '£22.00/bottle · £0.031/ml', pct: 18, color: '#C44040' },
    { name: "Maker's Mark", detail: '£32.00/bottle · £0.046/ml', pct: 55, color: '#D4943A' },
    { name: 'Carpano Antica', detail: '£26.00/bottle · £0.037/ml', pct: 40, color: '#4A7A55' },
  ]

  const costs = [
    { key: "Hendrick's Gin (30ml)", val: '£1.62' },
    { key: 'Campari (30ml)', val: '£0.93' },
    { key: 'Carpano Vermouth (30ml)', val: '£1.11' },
    { key: 'Ice, garnish, misc', val: '£0.25' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="scroll" style={{ flex: 1 }}>

        {/* HEADER */}
        <div style={{ padding: '16px 20px 14px', borderBottom: '1px solid var(--bsub)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '26px', fontWeight: 700, color: 'var(--pale)' }}>Bar Manager</div>
            <span style={{ padding: '3px 9px', borderRadius: '4px', fontSize: '9px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', background: 'var(--gold)', color: 'var(--ink)', marginTop: '5px' }}>PRO</span>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>Inventory · Cost calculator · Profit tracking</div>
        </div>

        <div style={{ padding: '14px 20px' }}>

          {/* STATS */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
            {[
              { val: '£842', label: 'Stock Value' },
              { val: '68%', label: 'Avg. Margin' },
              { val: '£3.20', label: 'Avg. Cost/Serve' },
              { val: '14', label: 'Low Stock Items', red: true },
            ].map((s, i) => (
              <div key={i} style={{ background: 'var(--ink4)', border: '1px solid var(--bsub)', borderRadius: '12px', padding: '12px' }}>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '26px', fontWeight: 700, color: s.red ? '#C44040' : 'var(--gold)' }}>{s.val}</div>
                <div style={{ fontSize: '9px', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '1px' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* STOCK */}
          <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--dim)', marginBottom: '9px' }}>Stock Levels</div>
          <div style={{ background: 'var(--ink3)', border: '1px solid var(--bsub)', borderRadius: '13px', padding: '4px 14px', marginBottom: '16px' }}>
            {stocks.map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 0', borderBottom: i < stocks.length - 1 ? '1px solid var(--bsub)' : 'none' }}>
                <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: s.color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', flexShrink: 0 }}>🥃</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)' }}>{s.name}</div>
                  <div style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '1px' }}>{s.detail}</div>
                </div>
                <div style={{ width: '56px' }}>
                  <div style={{ height: '3px', background: 'var(--ink5)', borderRadius: '2px', overflow: 'hidden', marginBottom: '3px' }}>
                    <div style={{ height: '100%', width: s.pct + '%', background: s.color, borderRadius: '2px' }} />
                  </div>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '9px', color: s.pct < 25 ? '#C44040' : 'var(--dim)', textAlign: 'right' }}>{s.pct}%</div>
                </div>
              </div>
            ))}
          </div>

          {/* COST CALCULATOR */}
          <div style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--dim)', marginBottom: '9px' }}>Cost Calculator — Negroni</div>
          <div style={{ background: 'var(--ink3)', border: '1px solid var(--bmid)', borderRadius: '12px', padding: '14px' }}>
            {costs.map((c, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--bsub)' }}>
                <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{c.key}</span>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '12px', color: 'var(--text)' }}>{c.val}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0 6px', borderTop: '1px solid var(--bmid)', marginTop: '4px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text)', fontWeight: 700 }}>Total Cost</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '14px', fontWeight: 700, color: 'var(--text)' }}>£3.91</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0' }}>
              <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Suggested sell price</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '12px', color: 'var(--text)' }}>£12.00</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0' }}>
              <span style={{ fontSize: '11px', color: '#7AAA85', fontWeight: 700 }}>Profit per serve</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '14px', fontWeight: 700, color: '#7AAA85' }}>£8.09 · 67%</span>
            </div>
          </div>

        </div>
        <div style={{ height: '20px' }} />
      </div>
    </div>
  )
}
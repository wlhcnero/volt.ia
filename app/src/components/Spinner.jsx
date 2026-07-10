export function Spinner() {
  return (
    <div style={{
      width: 46, height: 46, borderRadius: '50%', border: '3.5px solid #222226',
      borderTopColor: 'var(--ac,#C8FF3B)', animation: 'vrot .9s linear infinite',
    }} />
  );
}

export function TypingDots() {
  return (
    <div style={{ display: 'flex', gap: 5, padding: '2px 2px' }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 7, height: 7, borderRadius: '50%', background: '#8E8E96',
            animation: `vpulse 1s ease-in-out ${i * 0.18}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

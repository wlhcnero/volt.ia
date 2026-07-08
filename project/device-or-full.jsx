// device-or-full.jsx — affiche le cadre iPhone sur desktop,
// plein écran sur un vrai appareil tactile étroit (preview mobile).
/* global React */

function DeviceOrFull({ children, dark }) {
  const isMobile = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: coarse)').matches &&
    window.innerWidth < 560;

  const [mobile, setMobile] = React.useState(isMobile);

  React.useEffect(() => {
    const on = () => setMobile(isMobile());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);

  if (mobile) {
    return (
      <div style={{ position: 'fixed', inset: 0, background: '#0A0A0B', overflow: 'hidden' }}>
        {children}
      </div>
    );
  }
  const IOSDevice = window.IOSDevice;
  return <IOSDevice dark={dark}>{children}</IOSDevice>;
}

window.DeviceOrFull = DeviceOrFull;

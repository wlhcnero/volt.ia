import { useEffect, useRef, useState } from 'react';
import { cond, sans } from '../styles';
import { Check } from './icons';

const BARCODE_FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'];

function BarcodeScanner({ active, onDetect }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const onDetectRef = useRef(onDetect);
  const [error, setError] = useState('');
  const supported = typeof window !== 'undefined' && 'BarcodeDetector' in window;

  useEffect(() => { onDetectRef.current = onDetect; }, [onDetect]);

  useEffect(() => {
    if (!active || !supported) return undefined;
    let cancelled = false;
    let detector;
    setError('');

    (async () => {
      try {
        detector = new window.BarcodeDetector({ formats: BARCODE_FORMATS });
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (cancelled) { stream.getTracks().forEach((tr) => tr.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        const loop = async () => {
          if (cancelled || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes.length) { onDetectRef.current(codes[0].rawValue); return; }
          } catch {
            // transient per-frame detection errors — keep scanning
          }
          rafRef.current = requestAnimationFrame(loop);
        };
        rafRef.current = requestAnimationFrame(loop);
      } catch {
        if (!cancelled) setError('Caméra indisponible — utilise la saisie manuelle ci-dessous.');
      }
    })();

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach((tr) => tr.stop());
    };
  }, [active, supported]);

  if (!supported) {
    return (
      <div style={{ fontSize: 13, color: '#8E8E96', textAlign: 'center', padding: '22px 8px', lineHeight: 1.5 }}>
        Scan caméra non disponible sur ce navigateur — utilise la saisie manuelle du code-barres ci-dessous.
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', background: '#000', aspectRatio: '4 / 3' }}>
      <video ref={videoRef} muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      <div style={{ position: 'absolute', inset: 28, border: '2px solid var(--ac,#C8FF3B)', borderRadius: 14, pointerEvents: 'none' }} />
      {error && (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(10,10,11,.92)', padding: 16, textAlign: 'center', fontSize: 13, color: '#E4E4E9', lineHeight: 1.5,
        }}>{error}</div>
      )}
    </div>
  );
}

function GramsStepper({ grams, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', background: '#141416', border: '1px solid #222226', borderRadius: 18, padding: '14px 14px 14px 20px' }}>
      <div style={{ flex: 1, fontSize: 15, fontWeight: 500, color: '#C9C9CE' }}>Quantité</div>
      <button onClick={() => onChange(grams - 10)} style={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid #2E2E33', background: 'transparent', color: '#F2F2F3', fontSize: 20, cursor: 'pointer', padding: 0 }}>−</button>
      <div style={{ width: 92, textAlign: 'center' }}>
        <span style={{ fontFamily: cond, fontWeight: 700, fontSize: 32 }}>{grams}</span>
        <span style={{ fontSize: 13, color: '#6E6E76' }}> g</span>
      </div>
      <button onClick={() => onChange(grams + 10)} style={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid #2E2E33', background: 'transparent', color: '#F2F2F3', fontSize: 20, cursor: 'pointer', padding: 0 }}>+</button>
    </div>
  );
}

function PickedPreview({ fm, actions }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ background: '#141416', border: '1px solid #222226', borderRadius: 18, padding: '15px 16px' }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: '#F2F2F3' }}>{fm.picked.name}</div>
        {fm.picked.brand && <div style={{ fontSize: 12.5, color: '#8E8E96', marginTop: 2 }}>{fm.picked.brand}</div>}
      </div>
      <GramsStepper grams={fm.grams} onChange={actions.setFoodGrams} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontFamily: cond, fontWeight: 700, fontSize: 13.5, letterSpacing: 0.5, background: '#1D1D21', color: '#E4E4E9', padding: '5px 10px', borderRadius: 999 }}>{fm.previewKcal} KCAL</span>
        <span style={{ fontFamily: cond, fontWeight: 700, fontSize: 13.5, letterSpacing: 0.5, background: 'color-mix(in oklab, var(--ac,#C8FF3B) 13%, transparent)', color: 'var(--ac,#C8FF3B)', padding: '5px 10px', borderRadius: 999 }}>{fm.previewProt ?? 'N/D'} G PROT</span>
        <span style={{ fontFamily: cond, fontWeight: 700, fontSize: 13.5, letterSpacing: 0.5, background: '#1D1D21', color: '#9A9AA2', padding: '5px 10px', borderRadius: 999 }}>{fm.previewCarb ?? 'N/D'} G GLUC</span>
        <span style={{ fontFamily: cond, fontWeight: 700, fontSize: 13.5, letterSpacing: 0.5, background: '#1D1D21', color: '#9A9AA2', padding: '5px 10px', borderRadius: 999 }}>{fm.previewFat ?? 'N/D'} G LIP</span>
      </div>
      {(fm.previewProt == null || fm.previewCarb == null || fm.previewFat == null) && (
        <div style={{ fontSize: 12, color: '#8E8E96' }}>Ce produit n'a pas toutes ses valeurs nutritionnelles renseignées sur OpenFoodFacts — les macros manquantes ne seront pas comptées dans ton total du jour.</div>
      )}
      <div style={{ display: 'flex', gap: 10 }}>
        <button
          onClick={actions.unpickFood}
          style={{ flex: 1, height: 48, borderRadius: 14, border: '1px solid #2E2E33', background: 'transparent', color: '#F2F2F3', fontFamily: cond, fontWeight: 700, fontSize: 14, letterSpacing: 1, cursor: 'pointer' }}
        >RETOUR</button>
        <button
          onClick={actions.confirmAddFood}
          style={{ flex: 2, height: 48, borderRadius: 14, border: 'none', background: 'var(--ac,#C8FF3B)', color: '#0A0A0B', fontFamily: cond, fontWeight: 700, fontSize: 15, letterSpacing: 1.2, cursor: 'pointer' }}
        >AJOUTER AU JOURNAL</button>
      </div>
    </div>
  );
}

export default function AddFoodModal({ derived, actions }) {
  const fm = derived.foodModal;
  if (!fm.open) return null;

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 50, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <div onClick={actions.closeFoodModal} style={{ position: 'absolute', inset: 0, background: 'rgba(5,5,6,.7)' }} />
      <div style={{
        position: 'relative', background: '#0F0F11', borderTopLeftRadius: 28, borderTopRightRadius: 28,
        borderTop: '1px solid #232327', padding: '18px 18px 28px', maxHeight: '86%', overflowY: 'auto',
        display: 'flex', flexDirection: 'column', gap: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ fontFamily: cond, fontWeight: 800, fontSize: 22, textTransform: 'uppercase' }}>Ajouter un aliment</div>
          <div style={{ flex: 1 }} />
          <button
            onClick={actions.closeFoodModal}
            aria-label="Fermer"
            style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid #2A2A2F', background: 'transparent', color: '#9A9AA2', cursor: 'pointer', fontSize: 16 }}
          >✕</button>
        </div>

        {!fm.picked && (
          <div role="tablist" style={{ display: 'flex', gap: 8, background: '#141416', border: '1px solid #222226', borderRadius: 14, padding: 4 }}>
            {[{ id: 'search', label: 'RECHERCHER' }, { id: 'scan', label: 'SCANNER' }].map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={fm.mode === tab.id}
                onClick={() => actions.setFoodModalMode(tab.id)}
                style={{
                  flex: 1, height: 38, borderRadius: 10, border: 'none', cursor: 'pointer',
                  background: fm.mode === tab.id ? 'var(--ac,#C8FF3B)' : 'transparent',
                  color: fm.mode === tab.id ? '#0A0A0B' : '#9A9AA2',
                  fontFamily: cond, fontWeight: 700, fontSize: 12.5, letterSpacing: 1.2,
                }}
              >{tab.label}</button>
            ))}
          </div>
        )}

        {fm.picked ? (
          <PickedPreview fm={fm} actions={actions} />
        ) : fm.mode === 'search' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={fm.query}
                onChange={(e) => actions.setFoodQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') actions.searchFood(); }}
                placeholder="ex. poulet, riz, yaourt…"
                aria-label="Rechercher un aliment"
                autoFocus
                style={{ flex: 1, height: 46, background: '#141416', border: '1px solid #232327', borderRadius: 14, padding: '0 16px', color: '#F2F2F3', fontSize: 14.5, fontFamily: sans, outline: 'none', minWidth: 0 }}
              />
              <button
                onClick={actions.searchFood}
                aria-label="Lancer la recherche"
                style={{ height: 46, padding: '0 18px', borderRadius: 14, border: 'none', background: 'var(--ac,#C8FF3B)', color: '#0A0A0B', fontFamily: cond, fontWeight: 700, fontSize: 13, letterSpacing: 1, cursor: 'pointer' }}
              >OK</button>
            </div>
            {fm.loading && <div style={{ fontSize: 13, color: '#8E8E96', textAlign: 'center', padding: '10px 0' }}>Recherche en cours…</div>}
            {!fm.loading && fm.error && <div style={{ fontSize: 13, color: '#8E8E96', textAlign: 'center', padding: '10px 0' }}>{fm.error}</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {fm.results.map((p) => (
                <button
                  key={p.code}
                  data-testid="food-result"
                  onClick={() => actions.pickFoodResult(p)}
                  style={{ display: 'flex', flexDirection: 'column', gap: 2, textAlign: 'left', background: '#141416', border: '1px solid #222226', borderRadius: 14, padding: '12px 14px', cursor: 'pointer' }}
                >
                  <span style={{ fontSize: 14.5, fontWeight: 600, color: '#F2F2F3' }}>{p.name}</span>
                  <span style={{ fontSize: 12.5, color: '#8E8E96' }}>{p.brand ? p.brand + ' · ' : ''}{p.kcal100} kcal /100 g</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <BarcodeScanner active={fm.mode === 'scan' && !fm.picked} onDetect={actions.lookupBarcode} />
            <div style={{ fontSize: 12, color: '#55555C', textAlign: 'center' }}>ou saisis le code-barres manuellement</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                data-testid="manual-barcode-input"
                value={fm.manualBarcode}
                onChange={(e) => actions.setManualBarcode(e.target.value.replace(/[^0-9]/g, ''))}
                onKeyDown={(e) => { if (e.key === 'Enter') actions.lookupBarcode(fm.manualBarcode); }}
                placeholder="ex. 3017620422003"
                aria-label="Code-barres du produit"
                inputMode="numeric"
                style={{ flex: 1, height: 46, background: '#141416', border: '1px solid #232327', borderRadius: 14, padding: '0 16px', color: '#F2F2F3', fontSize: 14.5, fontFamily: sans, outline: 'none', minWidth: 0 }}
              />
              <button
                data-testid="manual-barcode-submit"
                onClick={() => actions.lookupBarcode(fm.manualBarcode)}
                aria-label="Rechercher ce code-barres"
                style={{ height: 46, padding: '0 18px', borderRadius: 14, border: 'none', background: 'var(--ac,#C8FF3B)', color: '#0A0A0B', fontFamily: cond, fontWeight: 700, fontSize: 13, letterSpacing: 1, cursor: 'pointer' }}
              >OK</button>
            </div>
            {fm.loading && <div style={{ fontSize: 13, color: '#8E8E96', textAlign: 'center' }}>Recherche du produit…</div>}
            {!fm.loading && fm.error && <div style={{ fontSize: 13, color: '#8E8E96', textAlign: 'center' }}>{fm.error}</div>}
          </div>
        )}
      </div>
    </div>
  );
}

export function LoggedFoodRow({ food, onRemove }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#141416', border: '1px solid #222226', borderRadius: 16, padding: '11px 14px' }}>
      <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'color-mix(in oklab, var(--ac,#C8FF3B) 13%, transparent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Check stroke="var(--ac,#C8FF3B)" width={13} height={13} strokeWidth={3} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#F2F2F3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{food.name}</div>
        <div style={{ fontSize: 12, color: '#8E8E96', marginTop: 1 }}>
          {food.grams} g · {food.kcal} kcal · {food.prot ?? 'n/d'} g prot
          {food.incomplete && <span title="Valeurs nutritionnelles incomplètes sur OpenFoodFacts"> · ⚠ incomplet</span>}
        </div>
      </div>
      <button
        onClick={() => onRemove(food.id)}
        aria-label={`Retirer ${food.name} du journal`}
        style={{ width: 28, height: 28, borderRadius: '50%', border: '1px solid #2A2A2F', background: 'transparent', color: '#6E6E76', cursor: 'pointer', fontSize: 13, flexShrink: 0 }}
      >✕</button>
    </div>
  );
}

import { KronosCrown } from '../three/KronosCrown';

const pieces = [
  { name: 'AURUM CROWN', category: 'Watch Crown', material: 'Sterling Silver 925 / Rhodium Plated', state: 'polished' },
  { name: 'MERIDIAN RING', category: 'Signet Ring', material: 'Argentium Silver 940', state: 'forming' },
  { name: 'ZENITH PENDANT', category: 'Pendant', material: 'Fine Silver 999 / Oxidized', state: 'still' },
  { name: 'HORIZON CUFF', category: 'Cuff Bracelet', material: 'Sterling Silver 925 / Brushed', state: 'molten' },
  { name: 'EQUINOX STUD', category: 'Earring Pair', material: 'Argentium Silver 940 / Mirror', state: 'polished' },
  { name: 'SOLSTICE CHAIN', category: 'Necklace', material: 'Sterling Silver 925 / Hand-Linked', state: 'forming' },
];

export function Collection() {
  return (
    <section className="collection section" id="collection" aria-labelledby="collection-title">
      <div className="collection-header">
        <div className="section-index">02 / COLLECTION</div>
        <h2 className="collection-title" id="collection-title">
          PIECES THAT<br /><em>CATCH THE LIGHT.</em>
        </h2>
      </div>
      <div className="collection-grid">
        {pieces.map((piece, idx) => (
          <article key={piece.name} className="collection-piece reveal" style={{ transitionDelay: `${idx * 80}ms` }}>
            <div className="hero-canvas">
              <KronosCrown
                quality="low"
                morphProgress={['molten','forming','polished','still'].indexOf(piece.state) / 3}
                currentHour={new Date().getHours()}
              />
            </div>
            <div className="piece-info">
              <h3 className="piece-name">{piece.name}</h3>
              <p className="piece-category">{piece.category}</p>
              <p className="piece-material">{piece.material}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
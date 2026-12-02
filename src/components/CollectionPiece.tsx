import { useState } from 'react';
import { WatchHero } from '../three/WatchHero';
import { WebGLFallback } from './WebGLFallback';
import type { WatchConfiguration } from '../data/watchConfig';
import { useThree } from '../three/ThreeContext';

interface CollectionPieceProps {
  watch: WatchConfiguration;
  index: number;
}

export function CollectionPiece({ watch, index }: CollectionPieceProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const { webglError } = useThree();

  return (
    <article
      className={`collection-piece ${isHovered ? 'hovered' : ''} ${showDetails ? 'expanded' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => setShowDetails(!showDetails)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setShowDetails(!showDetails); } }}
      tabIndex={0}
      role="button"
      aria-label={`${watch.name} — ${watch.material}, ${watch.strapType} strap`}
      aria-expanded={showDetails}
    >
      <div className="piece-canvas-wrapper" aria-hidden="true">
        {webglError ? (
          <WebGLFallback variant="collection" aria-label={watch.name} />
        ) : (
          <WatchHero
            quality="medium"
            materialKey={watch.material}
            strapType={watch.strapType}
            aria-label={`${watch.name} — ${watch.material} case, ${watch.strapType} strap`}
          />
        )}
        <div className="piece-index">K—{String(index + 1).padStart(2, '0')}</div>
        <div className="piece-cross">✦</div>
      </div>
      <div className="piece-info">
        <header className="piece-header">
          <span className="piece-reference">{watch.reference}</span>
          <h3 className="piece-name">{watch.name}</h3>
        </header>
        <div className="piece-specs">
          <div className="spec-row">
            <span className="spec-label">CASE</span>
            <span className="spec-value">{watch.caseSize} • {watch.material.charAt(0).toUpperCase() + watch.material.slice(1)}</span>
          </div>
          <div className="spec-row">
            <span className="spec-label">STRAP</span>
            <span className="spec-value">{watch.strapType.charAt(0).toUpperCase() + watch.strapType.slice(1)}</span>
          </div>
          <div className="spec-row">
            <span className="spec-label">MOVEMENT</span>
            <span className="spec-value">{watch.movement}</span>
          </div>
        </div>
        {showDetails && (
          <div className="piece-details">
            <p className="piece-description">{watch.description}</p>
            <div className="piece-complications">
              <span className="detail-label">COMPLICATIONS</span>
              <ul>
                {watch.complications.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </div>
            <div className="piece-meta">
              <span><strong>{watch.waterResistance}</strong> Water Resistance</span>
              <span><strong>{watch.thickness}</strong> Thickness</span>
              <span><strong>{watch.powerReserve}</strong> Power Reserve</span>
            </div>
            <div className="piece-price">{watch.price}</div>
            <button className="btn btn--outline piece-cta">CONFIGURE THIS MODEL</button>
          </div>
        )}
      </div>
    </article>
  );
}
import { renderHtml } from '../lib/renderHtml';
import { lifestyleCopy } from '../data/copy';

export function Editorial() {
  return (
    <section className="editorial" id="editorial" aria-labelledby="editorial-title">
      <div className="editorial-media" aria-hidden="true">
        <img
          src="/images/editorial/editorial-band.webp"
          alt=""
          loading="eager"
        />
      </div>
      <div className="editorial-overlay reveal">
        <span className="editorial-tag">Editorial</span>
        <h2 className="editorial-title" id="editorial-title">
          {renderHtml(lifestyleCopy.title)}
        </h2>
        <p className="editorial-caption">
          In the quiet of a dark studio, the crown catches a single shaft of light.
          For a fraction of a heartbeat, the surface holds the entire spectrum —
          cold dawn blues, noon whites, midnight silvers. Then it passes.
          The metal remembers. The wearer feels it.
        </p>
      </div>
    </section>
  );
}
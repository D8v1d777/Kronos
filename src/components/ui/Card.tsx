interface SpecCardProps {
  icon?: React.ReactNode;
  title: string;
  value: string;
  description?: string;
  className?: string;
  style?: React.CSSProperties;
}

export function SpecCard({ icon, title, value, description, className = '' }: SpecCardProps) {
  return (
    <article className={`spec-card ${className}`} data-reveal>
      {icon && <div className="spec-card-icon" aria-hidden="true">{icon}</div>}
      <h3 className="spec-card-title">{title}</h3>
      <p className="spec-card-value">{value}</p>
      {description && <p className="spec-card-desc">{description}</p>}
    </article>
  );
}

interface FeatureCardProps {
  number?: string;
  title: string;
  description: string;
  className?: string;
}

export function FeatureCard({ number, title, description, className = '' }: FeatureCardProps) {
  return (
    <article className={`feature-card ${className}`} data-reveal data-step={number}>
      {number && <span className="feature-card-number">{number}</span>}
      <h3 className="feature-card-title">{title}</h3>
      <p className="feature-card-desc">{description}</p>
    </article>
  );
}
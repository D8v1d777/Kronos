import { watchConfig } from '../../data/watchConfig';

interface SelectorOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface RadioGroupProps {
  name: string;
  label: string;
  options: SelectorOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function RadioGroup({ name, label, options, value, onChange, className = '' }: RadioGroupProps) {
  return (
    <fieldset className={`radio-group ${className}`} aria-labelledby={`${name}-label`}>
      <legend id={`${name}-label`} className="radio-group-label">{label}</legend>
      <div className="radio-group-options" role="radiogroup" aria-label={label}>
        {options.map(opt => (
          <label key={opt.value} className="radio-option">
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              disabled={opt.disabled}
              className="radio-input"
            />
            <span className="radio-label">{opt.label}</span>
            <span className="radio-indicator" aria-hidden="true" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface SelectProps {
  label: string;
  options: SelectorOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  disabled?: boolean;
}

export function Select({ label, options, value, onChange, className = '', disabled }: SelectProps) {
  return (
    <div className={`select-wrapper ${className}`}>
      <label className="select-label">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        className="select-input"
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
      <span className="select-arrow" aria-hidden="true">▼</span>
    </div>
  );
}

// Strap config types
type StrapWithColors = { colors: string[] };
type StrapWithPatterns = { patterns: string[] };
type StrapWithKeys = Record<string, unknown>;
type StrapConfig = StrapWithColors | StrapWithPatterns | StrapWithKeys;

// Material selector using watchConfig
export function MaterialSelector({
  caseMaterial,
  onCaseMaterialChange,
  strapType,
  onStrapTypeChange,
  strapColor,
  onStrapColorChange,
}: {
  caseMaterial: keyof typeof watchConfig.caseMaterials;
  onCaseMaterialChange: (v: keyof typeof watchConfig.caseMaterials) => void;
  strapType: keyof typeof watchConfig.straps;
  onStrapTypeChange: (v: keyof typeof watchConfig.straps) => void;
  strapColor: string;
  onStrapColorChange: (v: string) => void;
}) {
  const caseOptions = Object.entries(watchConfig.caseMaterials).map(([key, mat]) => ({
    value: key,
    label: `${mat.name} ${mat.price > 0 ? `(+$${mat.price.toLocaleString()})` : '(Standard)'}`,
  }));

  const strapTypeOptions = Object.keys(watchConfig.straps).map(key => ({
    value: key,
    label: key.charAt(0).toUpperCase() + key.slice(1),
  }));

  const getStrapColors = (type: keyof typeof watchConfig.straps): string[] => {
    const strap = watchConfig.straps[type] as StrapConfig;
    if ('colors' in strap && Array.isArray(strap.colors)) return strap.colors;
    if ('patterns' in strap && Array.isArray(strap.patterns)) return strap.patterns;
    return Object.keys(strap);
  };

  const strapColorOptions = getStrapColors(strapType).map((c: string) => ({ value: c, label: c }));

  return (
    <div className="material-selector" data-reveal>
      <RadioGroup
        name="case-material"
        label="CASE MATERIAL"
        options={caseOptions}
        value={caseMaterial}
        onChange={onCaseMaterialChange as (v: string) => void}
      />
      <RadioGroup
        name="strap-type"
        label="STRAP TYPE"
        options={strapTypeOptions}
        value={strapType}
        onChange={onStrapTypeChange as (v: string) => void}
      />
      <Select
        label="STRAP COLOR"
        options={strapColorOptions}
        value={strapColor}
        onChange={onStrapColorChange}
      />
    </div>
  );
}
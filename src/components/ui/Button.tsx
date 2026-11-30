import { clsx } from 'clsx';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'premium' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({ variant = 'premium', size = 'md', className, children, ...props }: ButtonProps) {
  const base = 'btn font-mono uppercase tracking-wider transition-all duration-300';
  const variants = {
    premium: 'btn--premium',
    ghost: 'btn--ghost',
    outline: 'btn--outline',
  };
  const sizes = { sm: 'btn--sm', md: 'btn--md', lg: 'btn--lg' };
  return (
    <button className={clsx(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
}
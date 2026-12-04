import { useEffect, useState } from 'react';
import NumberFlow, { type Format } from '@number-flow/react';

interface SafeNumberFlowProps {
  value: number;
  format?: Format;
  className?: string;
}

/**
 * Client-mounted wrapper around @number-flow/react.
 * Avoids SSR Declarative Shadow DOM (<template shadowrootmode="open">), which collides
 * with Astro <ClientRouter /> soft-navigation DOM swaps and throws attachShadow NotSupportedError.
 */
export function SafeNumberFlow({ value, format, className }: SafeNumberFlowProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    const formatted =
      format && typeof Intl !== 'undefined'
        ? new Intl.NumberFormat('en-US', format as Intl.NumberFormatOptions).format(value)
        : String(value);
    return <span className={className}>{formatted}</span>;
  }

  return <NumberFlow value={value} format={format} className={className} />;
}

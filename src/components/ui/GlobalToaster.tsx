import { useEffect, useState } from 'react';
import 'sonner/dist/styles.css';
import { Toaster } from 'sonner';
import { useStore } from '@nanostores/react';
import { $theme } from '@/stores/theme';

export function GlobalToaster() {
  const theme = useStore($theme);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Toaster
      theme={mounted ? theme : 'dark'}
      position="top-center"
      toastOptions={{
        style: {
          borderRadius: '9999px',
          fontSize: '13px',
          fontFamily: 'var(--font-sans)',
          background: 'var(--bg-surface)',
          color: 'var(--fg-primary)',
          border: '1px solid var(--border-strong)',
          padding: '10px 16px',
          boxShadow: 'var(--shadow-dock)',
        },
      }}
    />
  );
}

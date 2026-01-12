import { ReactNode, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';

export function Portal({ children, id = 'portal-root' }: { children: ReactNode; id?: string }) {
  const el = useMemo(() => document.createElement('div'), []);

  useEffect(() => {
    let root = document.getElementById(id);
    if (!root) {
      root = document.createElement('div');
      root.setAttribute('id', id);
      document.body.appendChild(root);
    }

    root.appendChild(el);
    return () => {
      root?.removeChild(el);
    };
  }, [el, id]);

  return createPortal(children, el);
}

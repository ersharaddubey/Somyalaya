import { lazy, Suspense, useState } from 'react';

const LeadGeneration = lazy(() => import('./LeadGeneration'));

// Downloads the form on first open, then keeps it mounted so its state survives closing.
export default function LeadGenerationLazy(props) {
  const [opened, setOpened] = useState(false);
  if (props.isOpen && !opened) setOpened(true);
  return opened ? <Suspense fallback={null}><LeadGeneration {...props} /></Suspense> : null;
}

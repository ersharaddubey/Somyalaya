import { BadgeCheck } from 'lucide-react';

export default function VerifiedBadge() {
  return <span title="Verified by Somyalaya" className="inline-flex items-center gap-1 ml-2 align-middle text-[10px] normal-case tracking-normal text-brand">
    <BadgeCheck size={14} /> Verified
  </span>;
}

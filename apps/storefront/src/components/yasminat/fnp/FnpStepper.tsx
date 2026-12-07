'use client';
// Shared quantity stepper (product card overlay, bag line, product page).
import {useYasminat} from '../Provider';
import {FnpIcon} from './Icons';

export function FnpStepper({value, label, onDecrease, onIncrease, canDecrease = true, canIncrease = true, variant = 'card'}: {
  value: number; label: string; onDecrease: () => void; onIncrease: () => void; canDecrease?: boolean; canIncrease?: boolean; variant?: 'card' | 'line' | 'pdp';
}) {
  const {tr} = useYasminat();
  const cls = variant === 'pdp' ? 'fnp-pdp-qty-stepper' : `fnp-pcard-stepper${variant === 'line' ? ' fnp-stepper-line' : ''}`;
  return <div className={cls} role="group" aria-label={label}>
    <button type="button" aria-label={tr('إنقاص', 'Decrease')} disabled={!canDecrease} onClick={onDecrease}><FnpIcon name="minus" size={13} weight="bold" /></button>
    <output aria-live="polite">{value}</output>
    <button type="button" aria-label={tr('زيادة', 'Increase')} disabled={!canIncrease} onClick={onIncrease}><FnpIcon name="plus" size={13} weight="bold" /></button>
  </div>;
}

'use client';
// Real Phosphor icons (duotone, the library the maquette recommends) replace the
// hand-drawn SVG imitations shipped with the Gemini template.
import {
  ArrowRight, Bell, CaretDown, CaretLeft, CaretRight, Check, Clock, Globe, Handbag, Heart, House,
  Leaf, MagnifyingGlass, Minus, Pause, Play, Plus, SquaresFour, Storefront, Tag, Truck, User, WhatsappLogo, X,
  type IconWeight,
} from '@phosphor-icons/react';

const icons = {
  arrow: ArrowRight, bell: Bell, caretDown: CaretDown, prev: CaretLeft, next: CaretRight, check: Check, clock: Clock,
  globe: Globe, bag: Handbag, heart: Heart, home: House, leaf: Leaf, search: MagnifyingGlass, minus: Minus,
  pause: Pause, play: Play, plus: Plus, grid: SquaresFour, store: Storefront, tag: Tag, truck: Truck, user: User,
  whatsapp: WhatsappLogo, close: X,
};
export type FnpIconName = keyof typeof icons;

/** `directional` icons point "forward" and are mirrored in RTL by fnp.css. */
export function FnpIcon({name, size = 18, weight = 'duotone', directional = false, className}: {name: FnpIconName; size?: number; weight?: IconWeight; directional?: boolean; className?: string}) {
  const Icon = icons[name];
  return <Icon size={size} weight={weight} aria-hidden focusable={false} className={[directional ? 'fnp-dir-icon' : '', className || ''].join(' ').trim() || undefined} />;
}

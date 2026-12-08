'use client';
// Shared icon module for the storefront: Solar Icons ("broken" line style, bold when
// active/filled) by 480 Design, CC BY 4.0, via @solar-icons/react (MIT).
// Every component imports FnpIcon from here, so the pack can change in one place.
import type {ComponentType} from 'react';
import {HomeIcon} from '@solar-icons/react/broken/home';
import {Widget3Icon} from '@solar-icons/react/broken/widget-3';
import {BagSmileIcon} from '@solar-icons/react/broken/bag-smile';
import {HeartIcon} from '@solar-icons/react/broken/heart';
import {UserRoundedIcon} from '@solar-icons/react/broken/user-rounded';
import {BellIcon} from '@solar-icons/react/broken/bell';
import {MagnifierIcon} from '@solar-icons/react/broken/magnifier';
import {GlobalIcon} from '@solar-icons/react/broken/global';
import {TagIcon} from '@solar-icons/react/broken/tag';
import {ShopIcon} from '@solar-icons/react/broken/shop';
import {TruckIcon} from '@solar-icons/react/broken/truck';
import {LeafIcon} from '@solar-icons/react/broken/leaf';
import {ClockCircleIcon} from '@solar-icons/react/broken/clock-circle';
import {ArrowRightIcon} from '@solar-icons/react/broken/arrow-right';
import {AltArrowRightIcon} from '@solar-icons/react/broken/alt-arrow-right';
import {AltArrowLeftIcon} from '@solar-icons/react/broken/alt-arrow-left';
import {AltArrowDownIcon} from '@solar-icons/react/broken/alt-arrow-down';
import {PlayIcon} from '@solar-icons/react/broken/play';
import {PauseIcon} from '@solar-icons/react/broken/pause';
import {AddIcon} from '@solar-icons/react/linear/add';
import {MinusIcon} from '@solar-icons/react/linear/minus';
import {CheckIcon} from '@solar-icons/react/linear/check';
import {CloseIcon} from '@solar-icons/react/linear/close';
import {Sun2Icon} from '@solar-icons/react/broken/sun-2';
import {WaterdropIcon} from '@solar-icons/react/broken/waterdrop';
import {TemperatureIcon} from '@solar-icons/react/broken/temperature';
import {CloudRainIcon} from '@solar-icons/react/broken/cloud-rain';
import {PawPrintIcon} from '@solar-icons/react/broken/paw-print';
import {HandHeartIcon} from '@solar-icons/react/broken/hand-heart';
import {RulerAngularIcon} from '@solar-icons/react/broken/ruler-angular';
import {BoxMinimalisticIcon} from '@solar-icons/react/broken/box-minimalistic';
import {Home2Icon} from '@solar-icons/react/broken/home-2';
import {DangerCircleIcon} from '@solar-icons/react/broken/danger-circle';
import {DocumentTextIcon} from '@solar-icons/react/broken/document-text';
import {HomeIcon as HomeBold} from '@solar-icons/react/bold/home';
import {Widget3Icon as Widget3Bold} from '@solar-icons/react/bold/widget-3';
import {BagSmileIcon as BagSmileBold} from '@solar-icons/react/bold/bag-smile';
import {HeartIcon as HeartBold} from '@solar-icons/react/bold/heart';
import {UserRoundedIcon as UserRoundedBold} from '@solar-icons/react/bold/user-rounded';
import {PlayIcon as PlayBold} from '@solar-icons/react/bold/play';
import brand from './icons.json';

type SolarIcon = ComponentType<{size?: number | string; color?: string; strokeWidth?: number; className?: string; 'aria-hidden'?: boolean}>;
const LINE = {
  home: HomeIcon, grid: Widget3Icon, bag: BagSmileIcon, heart: HeartIcon, user: UserRoundedIcon, bell: BellIcon,
  search: MagnifierIcon, globe: GlobalIcon, tag: TagIcon, store: ShopIcon, truck: TruckIcon, leaf: LeafIcon,
  clock: ClockCircleIcon, arrow: ArrowRightIcon, next: AltArrowRightIcon, prev: AltArrowLeftIcon, caretDown: AltArrowDownIcon,
  play: PlayIcon, pause: PauseIcon, plus: AddIcon, minus: MinusIcon, check: CheckIcon, close: CloseIcon,
  // Product guide facts (see lib/helpers/product-guide.ts).
  sun: Sun2Icon, water: WaterdropIcon, temperature: TemperatureIcon, humidity: CloudRainIcon, pet: PawPrintIcon, level: HandHeartIcon,
  size: RulerAngularIcon, material: BoxMinimalisticIcon, place: Home2Icon, warning: DangerCircleIcon, manual: DocumentTextIcon,
} satisfies Record<string, SolarIcon>;
// "fill" = the bold (solid) version, used for active tabs and saved favourites.
const BOLD: Partial<Record<keyof typeof LINE, SolarIcon>> = {home: HomeBold, grid: Widget3Bold, bag: BagSmileBold, heart: HeartBold, user: UserRoundedBold, play: PlayBold};

export type FnpIconName = keyof typeof LINE | 'whatsapp';
type Weight = 'regular' | 'duotone' | 'bold' | 'fill';

/** `directional` icons point "forward" and are mirrored in RTL by fnp.css. */
export function FnpIcon({name, size = 18, weight, directional = false, className}: {name: FnpIconName; size?: number; weight?: Weight; directional?: boolean; className?: string}) {
  const cls = ['fnp-ico', directional ? 'fnp-dir-icon' : '', className || ''].filter(Boolean).join(' ');
  // Solar has no brand logos: WhatsApp keeps the template's glyph.
  if (name === 'whatsapp') return <span className={cls} style={{width: size, height: size}} aria-hidden="true" dangerouslySetInnerHTML={{__html: brand.whatsapp}} />;
  const Icon = (weight === 'fill' && BOLD[name]) || LINE[name];
  return <span className={cls} style={{width: size, height: size}} aria-hidden="true"><Icon size={size} strokeWidth={weight === 'bold' ? 2 : 1.6} /></span>;
}

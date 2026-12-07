'use client';
// Shared page intro banner of the template (eyebrow, title, copy, optional action).
import type {ReactNode} from 'react';

export function FnpIntro({eyebrow, title, copy, action}: {eyebrow?: string; title: string; copy?: string; action?: ReactNode}) {
  return <div className="fnp-intro-banner">
    <div>
      {eyebrow && <span className="fnp-intro-eyebrow" lang="en">{eyebrow}</span>}
      <h1>{title}</h1>
      {copy && <p>{copy}</p>}
    </div>
    {action}
  </div>;
}

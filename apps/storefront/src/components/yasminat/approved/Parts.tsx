'use client';
import {useRef} from 'react';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {useYasminat} from '../Provider';
import {YasIcon} from '../Icon';
export function ApprovedNotifications(){const {tr,toggleLanguage,language}=useYasminat();const ref=useRef<HTMLDialogElement>(null);return <><button className="notification-button" onClick={()=>ref.current?.showModal()} aria-label={tr('الإشعارات','Notifications')} aria-haspopup="dialog"><YasIcon name="bell"/><span className="notification-badge">2</span></button><dialog className="yas-dialog" ref={ref}><h2>{tr('الإشعارات','Notifications')}</h2><p>{tr('بيانات تجريبية للمراجعة.','Preview data.')}</p><LocalizedClientLink href="/offers" onClick={()=>ref.current?.close()}>{tr('تصفح العروض','Browse offers')}</LocalizedClientLink><button className="secondary" onClick={toggleLanguage}>{language==='ar'?'English':'العربية'}</button><form method="dialog"><button className="secondary">{tr('إغلاق','Close')}</button></form></dialog></>;}

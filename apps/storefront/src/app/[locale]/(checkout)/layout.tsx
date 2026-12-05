import {YasHeader} from '@/components/yasminat/Shell';
import {DesktopHeader} from '@/components/yasminat/approved/DesktopShell';
export default function CheckoutLayout({children}:{children:React.ReactNode}){return <>
<DesktopHeader minimal/><YasHeader/>{children}</>;}

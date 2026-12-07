import {listCategories} from '@/lib/data/categories';
import {YasHeader} from '@/components/yasminat/Shell';
import {DesktopHeader} from '@/components/yasminat/approved/DesktopShell';
import {LegacyChrome} from '@/components/yasminat/fnp/LegacyChrome';
export const Header=async()=>{const {parentCategories}=await listCategories();return <LegacyChrome><DesktopHeader categories={parentCategories}/><YasHeader categories={parentCategories}/></LegacyChrome>;};

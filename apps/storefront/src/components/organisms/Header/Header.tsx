import {listCategories} from '@/lib/data/categories';
import {YasHeader} from '@/components/yasminat/Shell';
import {DesktopHeader} from '@/components/yasminat/approved/DesktopShell';
export const Header=async()=>{const {parentCategories}=await listCategories();return <><DesktopHeader categories={parentCategories}/><YasHeader categories={parentCategories}/></>;};

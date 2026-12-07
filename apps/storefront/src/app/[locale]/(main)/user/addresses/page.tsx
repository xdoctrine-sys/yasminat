import {redirect} from 'next/navigation';
// Kept for old links: the account screen holds this section.
export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  redirect(`/${locale}/account?tab=addresses`);
}

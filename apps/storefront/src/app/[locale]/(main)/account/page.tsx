import {Addresses} from '@/components/organisms';
import {ProfileDetails} from '@/components/molecules';
import {ProfilePassword} from '@/components/molecules/ProfileDetails/ProfilePassword';
import {FnpAccount, type AccountTab, type FnpOrderSummary} from '@/components/yasminat/fnp/FnpAccount';
import {retrieveCustomer} from '@/lib/data/customer';
import {listOrders} from '@/lib/data/orders';
import {listRegions} from '@/lib/data/regions';

export const metadata = {title: 'حسابي | My account', robots: {index: false, follow: false}};

// Delivery progress of an order group for the 4-step tracker.
function stepOf(statuses: (string | undefined)[]) {
  if (statuses.every(s => s === 'delivered')) return 3;
  if (statuses.some(s => s === 'shipped' || s === 'partially_shipped' || s === 'delivered' || s === 'partially_delivered')) return 2;
  if (statuses.some(s => s === 'fulfilled' || s === 'partially_fulfilled')) return 1;
  return 0;
}

export default async function AccountPage({searchParams}: {searchParams: Promise<{tab?: string}>}) {
  const {tab: rawTab} = await searchParams;
  const tab: AccountTab = rawTab === 'addresses' || rawTab === 'settings' ? rawTab : 'orders';
  const user = await retrieveCustomer();
  if (!user) return <FnpAccount customer={null} orders={[]} addressCount={0} tab={tab} />;

  const [orders, regions] = await Promise.all([listOrders(50).catch(() => []), tab === 'addresses' ? listRegions() : Promise.resolve([])]);
  // Mercur splits a checkout into one order per seller, grouped by order_group.
  const groups = new Map<string, typeof orders>();
  for (const order of orders) {
    const id = (order as {order_group: {id: string}}).order_group.id;
    groups.set(id, [...(groups.get(id) || []), order]);
  }
  const summaries: FnpOrderSummary[] = [...groups.entries()].map(([id, list]) => {
    const group = (list[0] as {order_group: {created_at?: string; display_id?: number}}).order_group;
    return {
      id, displayId: group.display_id ?? list[0].display_id ?? id.slice(-6), createdAt: String(group.created_at ?? list[0].created_at),
      total: list.reduce((n, o) => n + (o.total || 0), 0), currency: list[0].currency_code,
      canceled: list.every(o => o.status === 'canceled'),
      step: stepOf(list.map(o => o.fulfillment_status)),
      thumbnails: list.flatMap(o => (o.items || []).map(i => i.thumbnail).filter((t): t is string => !!t)),
    };
  });

  return <FnpAccount
    customer={{firstName: user.first_name || '', lastName: user.last_name || '', email: user.email, since: String(new Date(user.created_at || Date.now()).getFullYear())}}
    orders={summaries}
    addressCount={user.addresses?.length || 0}
    tab={tab}
    addresses={tab === 'addresses' ? <Addresses user={user} regions={regions} /> : undefined}
    settings={tab === 'settings' ? <><ProfileDetails user={user} /><ProfilePassword user={user} /></> : undefined}
  />;
}

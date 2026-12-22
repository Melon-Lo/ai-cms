import { Suspense } from 'react';
import { redirect } from 'next/navigation';

import { SitesDashboard } from '@/components/dashboard/SitesDashboard';
import { getCurrentUser } from '@/lib/auth/session';
import { listSitesByOwner } from '@/lib/db/sites';

async function DashboardLoader() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  const sites = await listSitesByOwner(user.id);
  return <SitesDashboard user={user} initialSites={sites} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500">
          載入網站列表中...
        </div>
      }
    >
      <DashboardLoader />
    </Suspense>
  );
}

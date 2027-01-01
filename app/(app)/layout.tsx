import NavModal from '@/components/UI/SideNav/NavModal';
import SideNav from '@/components/UI/SideNav/SideNav';
import { getAuthenticatedUser } from '@/utils/supabase/getAuthenticatedUser';
import type { ReactNode } from 'react';

type AppLayoutProps = {
	children: ReactNode;
};

export default async function AppLayout({ children }: AppLayoutProps) {
	await getAuthenticatedUser();

	return (
		<div className="flex flex-col md:flex-row min-h-screen bg-background">
			<NavModal />

			<SideNav />

			<main className="flex-1 min-w-0">{children}</main>
		</div>
	);
}

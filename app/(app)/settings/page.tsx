import AppearanceSelector from '@/components/UI/Appearance Selector/AppearanceSelector';
import { isTheme } from '@/types/theme';
import { updateThemeAction } from '@/app/actions/theme';
import { getAuthenticatedUser } from '@/utils/supabase/getAuthenticatedUser';

export default async function SettingsPage() {
	const { profile } = await getAuthenticatedUser();

	const initialTheme = isTheme(profile.theme) ? profile.theme : 'light';

	return (
		<main className="min-h-screen p-6">
			<h1 className="font-nunito-titles text-2xl font-bold text-text-primary">
				Settings
			</h1>

			<section className="mt-8">
				<h2 className="text-lg font-semibold text-text-primary">
					Appearance
				</h2>

				<p className="mt-1 text-sm font-sans-text text-text-secondary">
					Customize how Budgetier looks on your device.
				</p>

				<div className="mt-4">
					<AppearanceSelector
						initialTheme={initialTheme}
						onSave={updateThemeAction}
					/>
				</div>
			</section>
		</main>
	);
}

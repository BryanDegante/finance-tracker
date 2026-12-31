import PersonalInfo from '@/components/Profile/PersonalInfo';
import {
	updateProfileAction,
	updateEmailAction,
	deleteAccountAction,
} from '@/app/actions/profile';
import EmailAddress from '@/components/Profile/EmailAddress';
import DeleteAccount from '@/components/Profile/DeleteAccount';
import { getAuthenticatedUser } from '@/utils/supabase/getAuthenticatedUser';

export default async function Profile() {
	const { user, profile } = await getAuthenticatedUser();

	const fullName = profile.full_name;
	const displayName = profile.display_name;
	const email = user.email ?? '';

	return (
		<main className="min-h-screen p-4 sm:p-6 ">
			<div className="max-w-6xl w-full mx-auto">
				<h1 className="font-nunito-titles text-2xl font-bold text-text-primary">
					Profile
				</h1>
				<PersonalInfo
					fullName={fullName}
					displayName={displayName}
					onSave={updateProfileAction}
				/>
				<EmailAddress emailAddress={email} onSave={updateEmailAction} />
				<DeleteAccount
					userId={user.id}
					userEmail={email}
					onDeleteAccount={deleteAccountAction}
				/>
			</div>
		</main>
	);
}

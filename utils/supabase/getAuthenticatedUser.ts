import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';

export const getAuthenticatedUser = cache(async () => {
	const cookieStore = await cookies();
	const supabase = createClient(cookieStore);

	// Verify authentication
	const {
		data: { user },
		error: userError,
	} = await supabase.auth.getUser();

	if (userError || !user) {
		redirect('/');
	}

	// Retrieve the user's profile
	const { data: profile, error: profileError } = await supabase
		.from('profiles')
		.select(
			'id, full_name, display_name, theme, onboarding_completed, currency_code',
		)
		.eq('id', user.id)
		.maybeSingle();

	if (profileError) {
		throw new Error('Unable to load your profile.');
	}

	if (!profile) {
		throw new Error('Your profile could not be found.');
	}

	if (!profile.onboarding_completed) {
		redirect('/onboarding');
	}

	return {
		supabase,
		user,
		profile,
	};
});

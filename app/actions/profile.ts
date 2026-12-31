'use server';

import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/utils/supabase/admin';
import { redirect } from 'next/navigation';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

type UpdateProfileInput = {
	fullName: string;
	displayName: string;
};

export async function updateProfileAction(
	input: UpdateProfileInput,
): Promise<void> {
	if (
		!input ||
		typeof input.fullName !== 'string' ||
		typeof input.displayName !== 'string'
	) {
		throw new Error('Invalid profile information.');
	}

	const fullName = input.fullName.trim();
	const displayName = input.displayName.trim();

	if (!fullName || fullName.length > 60) {
		throw new Error('Please enter a valid full name.');
	}

	if (displayName.length > 60) {
		throw new Error('Display name cannot exceed 60 characters.');
	}

	const cookieStore = await cookies();
	const supabase = createClient(cookieStore);

	const {
		data: { user },
		error: authError,
	} = await supabase.auth.getUser();

	if (authError || !user) {
		throw new Error('You must be signed in to update your profile.');
	}

	const { data, error } = await supabase
		.from('profiles')
		.update({
			full_name: fullName,
			display_name: displayName || null,
		})
		.eq('id', user.id)
		.select('id')
		.maybeSingle();

	if (error) {
		console.error('Profile update failed:', error.code);
		throw new Error('Unable to save your profile. Please try again.');
	}

	if (!data) {
		throw new Error('Unable to find your profile.');
	}

	revalidatePath('/profile');
}

export async function updateEmailAction(newEmail: string): Promise<void> {
	if (typeof newEmail !== 'string' || !newEmail.trim()) {
		throw new Error('Please enter a valid email address.');
	}

	const email = newEmail.trim();

	if (email.length > 254) {
		throw new Error('Email address is too long.');
	}

	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

	if (!emailRegex.test(email)) {
		throw new Error('Please enter a valid email address.');
	}

	const cookieStore = await cookies();
	const supabase = createClient(cookieStore);

	const {
		data: { user },
		error: authError,
	} = await supabase.auth.getUser();

	if (authError || !user) {
		throw new Error('You must be signed in to change your email.');
	}

	if (user.email?.toLowerCase() === email.toLowerCase()) {
		throw new Error('This is already your current email address.');
	}

	const { error: updateError } = await supabase.auth.updateUser({
		email,
	});

	if (updateError) {
		console.error('Email update failed:', updateError.code);
		throw new Error('Unable to update your email. Please try again.');
	}

	revalidatePath('/profile');
}

type DeleteAccountInput = {
	userId: string;
	email: string;
	confirmationPhrase: string;
	password: string;
};

export async function deleteAccountAction(
	input: DeleteAccountInput,
): Promise<void> {
	if (
		!input ||
		typeof input.userId !== 'string' ||
		typeof input.email !== 'string' ||
		typeof input.confirmationPhrase !== 'string' ||
		typeof input.password !== 'string' ||
		!input.userId.trim() ||
		!input.email.trim() ||
		input.email.trim().length > 254 ||
		!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim()) ||
		input.confirmationPhrase !== 'DELETE' ||
		!input.password ||
		input.password.length > 1024
	) {
		throw new Error('Unable to verify account deletion.');
	}

	const cookieStore = await cookies();
	const supabase = createClient(cookieStore);

	const {
		data: { user },
		error: authError,
	} = await supabase.auth.getUser();

	if (
		authError ||
		!user ||
		!user.email ||
		user.id !== input.userId ||
		user.email.toLowerCase() !== input.email.trim().toLowerCase()
	) {
		throw new Error('Unable to verify account deletion.');
	}

	const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
	const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

	if (!supabaseUrl || !supabaseKey) {
		console.error('Supabase authentication configuration is missing.');
		throw new Error('Account deletion is temporarily unavailable.');
	}

	const verificationClient = createSupabaseClient(supabaseUrl, supabaseKey, {
		auth: {
			persistSession: false,
			autoRefreshToken: false,
			detectSessionInUrl: false,
		},
	});

	const { data: verificationData, error: verificationError } =
		await verificationClient.auth.signInWithPassword({
			email: user.email,
			password: input.password,
		});

	if (
		verificationError ||
		verificationData.user?.id !== user.id ||
		!verificationData.user.email ||
		verificationData.user.email.toLowerCase() !== user.email.toLowerCase()
	) {
		throw new Error('Unable to verify account deletion.');
	}

	const admin = createAdminClient();

	const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);

	if (deleteError) {
		console.error('Account deletion failed:', deleteError.code);
		throw new Error('Unable to delete your account. Please try again.');
	}

	const { error: signOutError } = await supabase.auth.signOut({
		scope: 'local',
	});

	if (signOutError) {
		console.error('Session cleanup failed:', signOutError.message);
	}

	redirect('/');
}

'use client';

import { useState } from 'react';

interface DeleteAccountProps {
	onDeleteAccount: (input: {
		userId: string;
		email: string;
		confirmationPhrase: string;
		password: string;
	}) => Promise<void>;
	userId: string;
	userEmail: string;
}

export default function DeleteAccount({
	onDeleteAccount,
	userId,
	userEmail,
}: DeleteAccountProps) {
	const [isConfirming, setIsConfirming] = useState(false);
	const [confirmInput, setConfirmInput] = useState('');
	const [password, setPassword] = useState('');
	const [isDeleting, setIsDeleting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const requiredPhrase = 'DELETE';
	const canConfirm = confirmInput.trim() === requiredPhrase;

	async function handleDelete() {
		if (!canConfirm || !password || isDeleting) return;

		setIsDeleting(true);
		setError(null);

		try {
			await onDeleteAccount({
				userId,
				email: userEmail,
				confirmationPhrase: confirmInput.trim(),
				password,
			});
		} catch {
			setError(
				'Something went wrong while deleting your account. Please check your password and try again.',
			);
			setIsDeleting(false);
		}
	}

	function handleCancel() {
		if (isDeleting) return;

		setIsConfirming(false);
		setConfirmInput('');
		setPassword('');
		setError(null);
	}

	return (
		<section
			aria-labelledby="delete-account-heading"
			className="my-6 flex flex-col gap-5 rounded-cozy border border-border bg-card p-5 shadow-cozy sm:p-6"
		>
			<div>
				<h2
					id="delete-account-heading"
					className="font-nunito-titles text-lg font-bold text-text-primary sm:text-xl"
				>
					Delete Account
				</h2>

				<p className="mt-2 text-sm leading-relaxed text-text-secondary">
					Permanently remove your account ({userEmail}), along with your
					budgets, transactions, and saved preferences. This action
					cannot be undone.
				</p>
			</div>

			{!isConfirming ? (
				<div className="flex justify-end">
					<button
						type="button"
						onClick={() => {
							setError(null);
							setIsConfirming(true);
						}}
						className="cursor-pointer rounded-cozy-sm border border-danger/30 bg-danger-bg px-4 py-2 text-sm font-semibold text-danger transition-colors hover:border-danger hover:bg-danger/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
					>
						Delete Account
					</button>
				</div>
			) : (
				<div className="flex flex-col gap-4 rounded-cozy-sm border border-danger/30 bg-danger-bg p-4 sm:p-5">
					<div className="flex flex-col gap-2">
						<label
							htmlFor="confirm-delete-input"
							className="text-sm font-semibold text-text-primary"
						>
							Type{' '}
							<span className="font-mono font-bold text-danger">
								{requiredPhrase}
							</span>{' '}
							to confirm permanent deletion
						</label>

						<input
							id="confirm-delete-input"
							type="text"
							value={confirmInput}
							onChange={(event) => {
								setConfirmInput(event.target.value);
								setError(null);
							}}
							placeholder={requiredPhrase}
							autoComplete="off"
							maxLength={requiredPhrase.length}
							disabled={isDeleting}
							aria-invalid={Boolean(error)}
							aria-describedby={
								error ? 'delete-account-error' : undefined
							}
							className="w-full max-w-xs rounded-cozy-sm border border-border bg-card px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted/60 focus:border-danger focus:ring-2 focus:ring-danger/20 disabled:cursor-not-allowed disabled:opacity-60"
						/>
					</div>

					<div className="flex flex-col gap-2">
						<label
							htmlFor="delete-account-password"
							className="text-sm font-semibold text-text-primary"
						>
							Enter your current password
						</label>

						<input
							id="delete-account-password"
							type="password"
							value={password}
							onChange={(event) => {
								setPassword(event.target.value);
								setError(null);
							}}
							autoComplete="current-password"
							maxLength={1024}
							disabled={isDeleting}
							className="w-full max-w-xs rounded-cozy-sm border border-border bg-card px-4 py-3 text-sm text-text-primary outline-none transition-colors focus:border-danger focus:ring-2 focus:ring-danger/20 disabled:cursor-not-allowed disabled:opacity-60"
						/>
					</div>

					{error && (
						<p
							id="delete-account-error"
							role="alert"
							className="text-sm font-medium text-danger"
						>
							{error}
						</p>
					)}

					<div className="flex flex-wrap justify-end gap-3">
						<button
							type="button"
							onClick={handleCancel}
							disabled={isDeleting}
							className="cursor-pointer rounded-cozy-sm border border-border bg-card px-4 py-2 text-sm font-semibold text-text-primary transition-colors hover:bg-card-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
						>
							Cancel
						</button>

						<button
							type="button"
							onClick={handleDelete}
							disabled={!canConfirm || !password || isDeleting}
							aria-busy={isDeleting}
							className="cursor-pointer rounded-cozy-sm border border-danger bg-danger px-4 py-2 text-sm font-semibold text-text-on-danger transition-colors hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
						>
							{isDeleting ? 'Deleting...' : 'Permanently Delete'}
						</button>
					</div>
				</div>
			)}
		</section>
	);
}

'use client';

import { useEffect, useState } from 'react';

type PersonalInfoProps = {
	displayName: string | null;
	fullName: string;
	onSave?: (data: { displayName: string; fullName: string }) => Promise<void>;
};

export default function PersonalInfo({
	displayName,
	fullName,
	onSave,
}: PersonalInfoProps) {
	const [isEditing, setIsEditing] = useState(false);
	const [isSaving, setIsSaving] = useState(false);

	const [currentDisplayName, setCurrentDisplayName] = useState(
		displayName ?? '',
	);
	const [currentFullName, setCurrentFullName] = useState(fullName);

	const [validationError, setValidationError] = useState<string | null>(null);

	useEffect(() => {
		if (!isEditing) {
			setCurrentDisplayName(displayName ?? '');
			setCurrentFullName(fullName);
		}
	}, [displayName, fullName, isEditing]);

	const handleEdit = () => {
		setValidationError(null);
		setIsEditing(true);
	};

	const handleCancel = () => {
		if (isSaving) return;

		setCurrentDisplayName(displayName ?? '');
		setCurrentFullName(fullName);
		setValidationError(null);
		setIsEditing(false);
	};

	const handleChange = (field: 'fullName' | 'displayName', value: string) => {
		if (field === 'fullName') {
			setCurrentFullName(value);
		} else {
			setCurrentDisplayName(value);
		}

		setValidationError(null);
	};

	const handleSave = async () => {
		if (isSaving) return;

		const updatedProfile = {
			fullName: currentFullName.trim(),
			displayName: currentDisplayName.trim(),
		};

		if (!updatedProfile.fullName) {
			setValidationError('Full name is required.');
			return;
		}

		if (updatedProfile.fullName.length > 60) {
			setValidationError('Full name must be 60 characters or fewer.');
			return;
		}

		if (updatedProfile.displayName.length > 60) {
			setValidationError('Display name must be 60 characters or fewer.');
			return;
		}

		if (!onSave) {
			setValidationError(
				'Saving is currently unavailable. Please try again later.',
			);
			return;
		}

		setIsSaving(true);
		setValidationError(null);

		try {
			await onSave(updatedProfile);

			setCurrentFullName(updatedProfile.fullName);
			setCurrentDisplayName(updatedProfile.displayName);
			setIsEditing(false);
		} catch {
			setValidationError(
				'Unable to save your changes. Please try again.',
			);
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<section
			aria-labelledby="personal-info-heading"
			className="my-6 flex flex-col gap-5 rounded-cozy border border-border bg-card p-5 shadow-cozy sm:p-6"
		>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h2
					id="personal-info-heading"
					className="font-nunito-titles text-lg font-bold text-text-primary sm:text-xl"
				>
					Personal Information
				</h2>

				<span className="rounded-full bg-card-muted px-3 py-1 text-xs font-medium capitalize text-text-secondary">
					{isEditing ? 'Edit mode' : 'View mode'}
				</span>
			</div>

			<div className="flex flex-col gap-5">
				<div className="flex flex-col gap-2">
					<label
						htmlFor="fullName"
						className="text-sm font-semibold text-text-secondary"
					>
						Full Name
					</label>

					{isEditing ? (
						<input
							id="fullName"
							type="text"
							autoComplete="name"
							maxLength={60}
							required
							disabled={isSaving}
							value={currentFullName}
							onChange={(event) =>
								handleChange('fullName', event.target.value)
							}
							aria-invalid={Boolean(validationError)}
							aria-describedby={
								validationError ? 'profile-error' : undefined
							}
							className="w-full rounded-cozy-sm border border-border bg-card px-4 py-3 text-sm text-text-primary outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
						/>
					) : (
						<p className="rounded-cozy-sm bg-card-muted px-4 py-3 text-sm text-text-primary">
							{currentFullName || (
								<span className="italic text-text-muted">
									Not provided
								</span>
							)}
						</p>
					)}
				</div>

				<div className="flex flex-col gap-2">
					<label
						htmlFor="displayName"
						className="text-sm font-semibold text-text-secondary"
					>
						Display Name
					</label>

					{isEditing ? (
						<input
							id="displayName"
							type="text"
							autoComplete="nickname"
							maxLength={60}
							disabled={isSaving}
							value={currentDisplayName}
							onChange={(event) =>
								handleChange('displayName', event.target.value)
							}
							aria-invalid={Boolean(validationError)}
							aria-describedby={
								validationError ? 'profile-error' : undefined
							}
							className="w-full rounded-cozy-sm border border-border bg-card px-4 py-3 text-sm text-text-primary outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
						/>
					) : (
						<p className="rounded-cozy-sm bg-card-muted px-4 py-3 text-sm text-text-primary">
							{currentDisplayName || (
								<span className="italic text-text-muted">
									Not provided
								</span>
							)}
						</p>
					)}
				</div>
			</div>

			{validationError && isEditing && (
				<p
					id="profile-error"
					role="alert"
					className="text-sm text-danger"
				>
					{validationError}
				</p>
			)}

			<div className="flex flex-wrap justify-end gap-3 pt-1">
				{isEditing ? (
					<>
						<button
							type="button"
							onClick={handleCancel}
							disabled={isSaving}
							className="cursor-pointer rounded-cozy-sm border border-border bg-card px-4 py-2 text-sm font-semibold text-text-primary transition-colors hover:bg-card-muted disabled:cursor-not-allowed disabled:opacity-60"
						>
							Cancel
						</button>

						<button
							type="button"
							onClick={handleSave}
							disabled={isSaving}
							aria-busy={isSaving}
							className="flex cursor-pointer items-center justify-center gap-2 rounded-cozy-sm bg-primary px-5 py-2 text-sm font-semibold text-text-on-primary shadow-sm transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
						>
							{isSaving ? (
								<>
									<span
										aria-hidden="true"
										className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
									/>
									Saving...
								</>
							) : (
								'Save Changes'
							)}
						</button>
					</>
				) : (
					<button
						type="button"
						onClick={handleEdit}
						className="cursor-pointer rounded-cozy-sm bg-secondary px-5 py-2 text-sm font-semibold text-text-on-secondary shadow-sm transition-colors hover:bg-secondary-hover"
					>
						Edit
					</button>
				)}
			</div>

			{isEditing && isSaving && (
				<p role="status" className="text-right text-xs text-text-muted">
					Saving your profile...
				</p>
			)}
		</section>
	);
}

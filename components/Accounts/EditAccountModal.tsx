'use client';

import {
	useCallback,
	useEffect,
	useId,
	useRef,
	useState,
	type KeyboardEvent,
	type SyntheticEvent,
} from 'react';
import { useGSAP } from '@gsap/react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { FaCheck } from 'react-icons/fa6';

export type AccountType = 'checking' | 'savings';

interface EditAccountModalProps {
	initialName: string;
	initialType: AccountType;
	onClose: () => void;
	onSave?: (updated: {
		name: string;
		accountType: AccountType;
	}) => Promise<void>;
}

export default function EditAccountModal({
	initialName,
	initialType,
	onClose,
	onSave,
}: EditAccountModalProps) {
	const [name, setName] = useState(initialName);
	const [accountType, setAccountType] = useState<AccountType>(initialType);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isClosing, setIsClosing] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const titleId = useId();

	const nameInputRef = useRef<HTMLInputElement>(null);
	const backdropRef = useRef<HTMLDivElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const previousFocusRef = useRef<HTMLElement | null>(null);

	const isClosingRef = useRef(false);
	const isSubmittingRef = useRef(false);

	const handleClose = useCallback(() => {
		if (isClosingRef.current) return;

		isClosingRef.current = true;
		setIsClosing(true);

		const backdrop = backdropRef.current;
		const dialog = dialogRef.current;

		if (!backdrop || !dialog) {
			onClose();
			return;
		}

		const timeline = gsap.timeline({
			onComplete: onClose,
		});

		timeline
			.to(
				dialog,
				{
					opacity: 0,
					y: 12,
					scale: 0.97,
					duration: 0.18,
					ease: 'power2.in',
				},
				0,
			)
			.to(
				backdrop,
				{
					opacity: 0,
					duration: 0.18,
					ease: 'power2.in',
				},
				0,
			);
	}, [onClose]);

	// Opening animation
	useGSAP(
		() => {
			gsap.fromTo(
				backdropRef.current,
				{ opacity: 0 },
				{
					opacity: 1,
					duration: 0.22,
					ease: 'power2.out',
				},
			);

			gsap.fromTo(
				dialogRef.current,
				{
					opacity: 0,
					y: 18,
					scale: 0.96,
					transformOrigin: '50% 50%',
				},
				{
					opacity: 1,
					y: 0,
					scale: 1,
					duration: 0.28,
					ease: 'power3.out',
					clearProps: 'transform',
				},
			);

			gsap.fromTo(
				'[data-modal-stagger]',
				{ opacity: 0, y: 10 },
				{
					opacity: 1,
					y: 0,
					duration: 0.24,
					stagger: 0.05,
					delay: 0.06,
					ease: 'power2.out',
					clearProps: 'transform',
				},
			);
		},
		{ scope: dialogRef },
	);

	// Save and restore focus, and lock background scrolling.
	// This effect only runs when the modal mounts/unmounts.
	useEffect(() => {
		previousFocusRef.current =
			document.activeElement instanceof HTMLElement
				? document.activeElement
				: null;

		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		const focusTimer = requestAnimationFrame(() => {
			if (!isClosingRef.current) {
				nameInputRef.current?.focus();
			}
		});

		return () => {
			cancelAnimationFrame(focusTimer);
			document.body.style.overflow = previousOverflow;

			if (previousFocusRef.current?.isConnected) {
				previousFocusRef.current.focus();
			}
		};
	}, []);

	// Escape key handling is separate so submitting does not
	// trigger the focus-restoration cleanup above.
	useEffect(() => {
		function handleKeyDown(event: globalThis.KeyboardEvent) {
			if (
				event.key === 'Escape' &&
				!isSubmittingRef.current &&
				!isClosingRef.current
			) {
				handleClose();
			}
		}

		document.addEventListener('keydown', handleKeyDown);

		return () => {
			document.removeEventListener('keydown', handleKeyDown);
		};
	}, [handleClose]);

	function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
		if (isClosingRef.current || event.key !== 'Tab') {
			return;
		}

		const dialog = dialogRef.current;
		if (!dialog) return;

		const focusableElements = Array.from(
			dialog.querySelectorAll<HTMLElement>(
				'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
			),
		).filter((element) => element.getAttribute('aria-hidden') !== 'true');

		if (!focusableElements.length) {
			event.preventDefault();
			dialog.focus();
			return;
		}

		const firstElement = focusableElements[0];
		const lastElement = focusableElements[focusableElements.length - 1];
		const activeElement = document.activeElement;

		if (activeElement === dialog) {
			event.preventDefault();
			(event.shiftKey ? lastElement : firstElement).focus();
			return;
		}

		if (event.shiftKey) {
			if (
				activeElement === firstElement ||
				!dialog.contains(activeElement)
			) {
				event.preventDefault();
				lastElement.focus();
			}
		} else {
			if (
				activeElement === lastElement ||
				!dialog.contains(activeElement)
			) {
				event.preventDefault();
				firstElement.focus();
			}
		}
	}

	if (typeof document === 'undefined') return null;

	const trimmedName = name.trim();

	const hasChanges =
		trimmedName.length > 0 &&
		trimmedName.length <= 60 &&
		(trimmedName !== initialName.trim() || accountType !== initialType);

	async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
		event.preventDefault();

		if (!hasChanges || isSubmittingRef.current || isClosingRef.current) {
			return;
		}

		dialogRef.current?.focus();

		isSubmittingRef.current = true;
		setIsSubmitting(true);
		setError(null);

		try {
			await onSave?.({
				name: trimmedName,
				accountType,
			});

			// Only close after the save succeeds.
			handleClose();
		} catch (err) {
			setError(
				err instanceof Error
					? err.message
					: 'Something went wrong while updating your account.',
			);
			dialogRef.current?.focus();

			isSubmittingRef.current = false;
			setIsSubmitting(false);
		}
	}

	return createPortal(
		<div
			ref={backdropRef}
			inert={isClosing}
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
			onMouseDown={(event) => {
				if (
					event.target === event.currentTarget &&
					!isSubmittingRef.current &&
					!isClosingRef.current
				) {
					handleClose();
				}
			}}
		>
			<div
				ref={dialogRef}
				role="dialog"
				aria-modal="true"
				aria-labelledby={titleId}
				aria-busy={isSubmitting || isClosing}
				tabIndex={-1}
				onKeyDown={handleDialogKeyDown}
				className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-cozy border border-border bg-card p-6 shadow-cozy"
			>
				<div
					data-modal-stagger
					className="flex items-center justify-between"
				>
					<h2
						id={titleId}
						className="text-xl font-bold text-text-primary"
					>
						Edit Account
					</h2>

					<button
						type="button"
						onClick={handleClose}
						disabled={isSubmitting || isClosing}
						aria-label="Close modal"
						className="
							flex h-10 w-10 items-center justify-center rounded-full
							text-text-secondary transition-colors
							hover:bg-card-muted hover:text-text-primary cursor-pointer
							focus-visible:outline-none focus-visible:ring-2
							focus-visible:ring-primary
							disabled:cursor-not-allowed disabled:opacity-60
						"
					>
						✕
					</button>
				</div>

				<form onSubmit={handleSubmit} className="mt-5 space-y-4">
					{/* Account Name */}
					<div data-modal-stagger>
						<label
							htmlFor="edit-account-name"
							className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-muted"
						>
							Account Name
						</label>

						<input
							ref={nameInputRef}
							id="edit-account-name"
							type="text"
							required
							maxLength={60}
							value={name}
							disabled={isSubmitting || isClosing}
							onChange={(event) => setName(event.target.value)}
							placeholder="e.g. Everyday Checking"
							className="
								w-full rounded-cozy-sm border border-border
								bg-surface-tint px-3.5 py-2.5
								text-text-primary placeholder:text-text-muted
								transition-colors hover:border-border-hover
								focus:border-secondary focus:outline-none
								focus-visible:ring-2 focus-visible:ring-secondary
								disabled:opacity-60
							"
						/>

						<p className="mt-1 text-right text-xs text-text-muted">
							{name.length}/60
						</p>
					</div>

					{/* Account Type */}
					<fieldset
						data-modal-stagger
						disabled={isSubmitting || isClosing}
					>
						<legend className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-muted">
							Account Type
						</legend>

						<div className="flex gap-2.5">
							{(['checking', 'savings'] as const).map((type) => {
								const isChecked = accountType === type;

								return (
									<label
										key={type}
										className={`
											flex flex-1 cursor-pointer items-center
											justify-center gap-2 rounded-full
											border px-4 py-2 text-sm font-semibold
											capitalize transition-colors
											has-focus-visible:ring-2 has-focus-visible:ring-primary has-focus-visible:ring-offset-2
											${
												isChecked
													? 'border-secondary bg-secondary text-text-on-primary hover:bg-secondary-hover'
													: 'border-border bg-secondary-light/60 text-text-secondary hover:border-border-hover hover:bg-secondary-light hover:text-text-primary'
											}
										`}
									>
										<input
											type="radio"
											name="edit_account_type"
											value={type}
											checked={isChecked}
											onChange={() =>
												setAccountType(type)
											}
											className="sr-only"
										/>

										<span
											aria-hidden="true"
											className={`
												flex h-4 w-4 items-center
												justify-center rounded-full
												border text-[10px]
												${
													isChecked
														? 'border-text-on-primary bg-text-on-primary text-secondary'
														: 'border-border-hover bg-card text-transparent'
												}
											`}
										>
											<FaCheck />
										</span>

										<span>{type}</span>
									</label>
								);
							})}
						</div>
					</fieldset>

					{/* Save error */}
					{error && (
						<p
							role="alert"
							className="rounded-cozy-sm border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700"
						>
							{error}
						</p>
					)}

					{/* Actions */}
					<div
						data-modal-stagger
						className="flex flex-wrap justify-end gap-2 pt-2"
					>
						<button
							type="button"
							onClick={handleClose}
							disabled={isSubmitting || isClosing}
							className="
								cursor-pointer rounded-cozy-sm border
								border-border px-4 py-2 text-sm font-medium
								text-text-secondary transition-colors
								hover:border-border-hover hover:bg-surface-tint
								hover:text-text-primary
								focus-visible:outline-none
								focus-visible:ring-2 focus-visible:ring-primary
								disabled:cursor-not-allowed disabled:opacity-50
							"
						>
							Cancel
						</button>

						<button
							type="submit"
							disabled={!hasChanges || isSubmitting || isClosing}
							className="
								cursor-pointer rounded-cozy-sm bg-secondary
								px-4 py-2 text-sm font-semibold
								text-text-on-primary transition-colors
								hover:bg-secondary-hover
								focus-visible:outline-none
								focus-visible:ring-2 focus-visible:ring-secondary
								disabled:cursor-not-allowed disabled:opacity-50
							"
						>
							{isSubmitting ? 'Saving...' : 'Save Changes'}
						</button>
					</div>
				</form>
			</div>
		</div>,
		document.body,
	);
}

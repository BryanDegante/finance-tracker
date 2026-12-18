'use client';

import {
	useCallback,
	useEffect,
	useRef,
	useState,
	type FormEvent,
	type KeyboardEvent,
} from 'react';
import { useGSAP } from '@gsap/react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { FaCheck } from 'react-icons/fa6';
import { createAccount } from '@/app/actions/accounts';

type AccountType = 'checking' | 'savings';

type AccountModalProps = {
	onClose: () => void;
	onSuccess: () => void;
};

export default function AccountModal({
	onClose,
	onSuccess,
}: AccountModalProps) {
	const [accountType, setAccountType] = useState<AccountType>('checking');
	const [name, setName] = useState('');
	const [initialBalance, setInitialBalance] = useState('');
	const [error, setError] = useState('');
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isClosing, setIsClosing] = useState(false);

	const backdropRef = useRef<HTMLDivElement>(null);
	const dialogRef = useRef<HTMLDivElement>(null);
	const isClosingRef = useRef(false);

	const isBusy = isSubmitting || isClosing;

	// Close modal with GSAP timeline.
	const handleClose = useCallback(
		(afterClose?: () => void) => {
			if (isClosingRef.current) return;

			isClosingRef.current = true;
			setIsClosing(true);

			const backdrop = backdropRef.current;
			const dialog = dialogRef.current;
			const finishClose = afterClose ?? onClose;

			if (!backdrop || !dialog) {
				finishClose();
				return;
			}

			const timeline = gsap.timeline({
				onComplete: finishClose,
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
		},
		[onClose],
	);

	// Entrance animation.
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

	// Manage focus when the modal mounts and unmounts.
	useEffect(() => {
		const previousFocus = document.activeElement as HTMLElement | null;
		const dialog = dialogRef.current;

		const focusTimer = requestAnimationFrame(() => {
			if (isClosingRef.current) return;

			const firstInput = dialog?.querySelector<HTMLElement>(
				'input:not([type="radio"])',
			);

			firstInput?.focus();
		});

		return () => {
			cancelAnimationFrame(focusTimer);

			if (previousFocus?.isConnected) {
				previousFocus.focus();
			}
		};
	}, []);

	// Handle Escape independently of focus restoration.
	useEffect(() => {
		function handleEscape(e: globalThis.KeyboardEvent) {
			if (e.key === 'Escape' && !isSubmitting && !isClosing) {
				handleClose();
			}
		}

		document.addEventListener('keydown', handleEscape);

		return () => {
			document.removeEventListener('keydown', handleEscape);
		};
	}, [handleClose, isSubmitting, isClosing]);

	// Keyboard focus trap.
	function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
		if (e.key !== 'Tab') return;

		if (isBusy) {
			e.preventDefault();
			dialogRef.current?.focus();
			return;
		}

		const focusableElements =
			dialogRef.current?.querySelectorAll<HTMLElement>(
				'button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])',
			);

		if (!focusableElements?.length) return;

		const firstElement = focusableElements[0];
		const lastElement = focusableElements[focusableElements.length - 1];

		if (e.shiftKey && document.activeElement === firstElement) {
			e.preventDefault();
			lastElement.focus();
		} else if (!e.shiftKey && document.activeElement === lastElement) {
			e.preventDefault();
			firstElement.focus();
		}
	}

	// Form submission.
	async function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();

		if (isBusy) return;

		setError('');

		const trimmedName = name.trim();

		if (!trimmedName) {
			setError('Please enter an account name.');
			return;
		}

		if (trimmedName.length > 60) {
			setError('Account names must be 60 characters or fewer.');
			return;
		}

		if (!initialBalance || !/^\d+(\.\d{1,2})?$/.test(initialBalance)) {
			setError(
				'Enter a valid nonnegative balance with up to two decimal places.',
			);
			return;
		}

		dialogRef.current?.focus();
		setIsSubmitting(true);

		try {
			const result = await createAccount({
				name: trimmedName,
				accountType,
				initialBalance,
			});

			if (!result.success) {
				setError(result.error);
				setIsSubmitting(false);
				return;
			}

			// Close the modal, then notify AddAccount of success.
			handleClose(onSuccess);
		} catch {
			setError(
				'Something went wrong while creating your account. Please try again.',
			);
			setIsSubmitting(false);
		}
	}

	if (typeof document === 'undefined') return null;

	return createPortal(
		<div
			ref={backdropRef}
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
			onClick={() => {
				if (!isBusy) handleClose();
			}}
		>
			<div
				ref={dialogRef}
				role="dialog"
				aria-modal="true"
				aria-labelledby="add-account-title"
				aria-busy={isBusy}
				tabIndex={-1}
				onClick={(e) => e.stopPropagation()}
				onKeyDown={handleKeyDown}
				className="
					w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto
					rounded-cozy border border-border bg-card
					p-5 sm:p-6 shadow-cozy
				"
			>
				{/* Modal Header */}
				<div
					data-modal-stagger
					className="flex items-center justify-between"
				>
					<h2
						id="add-account-title"
						className="text-xl font-bold text-text-primary"
					>
						Add Account
					</h2>

					<button
						type="button"
						onClick={() => handleClose()}
						disabled={isBusy}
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

				{/* Account Form */}
				<form onSubmit={handleSubmit} className="mt-5 space-y-4">
					{/* Account Type */}
					<fieldset data-modal-stagger disabled={isBusy}>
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
											flex flex-1 cursor-pointer items-center justify-center
											gap-2 rounded-full border px-4 py-2 text-sm
											font-semibold capitalize transition-colors
											${
												isChecked
													? 'border-secondary bg-secondary text-text-on-primary'
													: 'border-border bg-card-muted text-text-secondary hover:text-text-primary hover:border-border-hover'
											}
										`}
									>
										<input
											type="radio"
											name="account_type"
											value={type}
											checked={isChecked}
											onChange={() =>
												setAccountType(type)
											}
											className="peer sr-only"
										/>

										<span
											aria-hidden="true"
											className={`
												flex h-4 w-4 items-center justify-center
												rounded-full border text-[10px]
												peer-focus-visible:ring-2
												peer-focus-visible:ring-primary
												peer-focus-visible:ring-offset-2
												peer-focus-visible:ring-offset-card
												${
													isChecked
														? 'border-text-on-primary bg-text-on-primary text-secondary'
														: 'border-border bg-card'
												}
											`}
										>
											{isChecked && <FaCheck />}
										</span>

										<span>{type}</span>
									</label>
								);
							})}
						</div>
					</fieldset>

					{/* Account Name */}
					<div data-modal-stagger>
						<label
							htmlFor="account-name"
							className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-muted"
						>
							Account Name
						</label>

						<input
							id="account-name"
							type="text"
							required
							maxLength={60}
							disabled={isBusy}
							value={name}
							onChange={(e) => {
								setName(e.target.value);
								setError('');
							}}
							placeholder="e.g. Everyday Checking"
							className="
								w-full rounded-cozy-sm border border-border
								bg-surface-tint px-3.5 py-2.5 text-text-primary
								placeholder:text-text-muted
								focus:border-primary focus:outline-none
								focus-visible:ring-2 focus-visible:ring-primary
								disabled:opacity-60
							"
						/>
					</div>

					{/* Initial Balance */}
					<div data-modal-stagger>
						<label
							htmlFor="account-balance"
							className="mb-2 block text-xs font-semibold uppercase tracking-wider text-text-muted"
						>
							Initial Balance
						</label>

						<div className="relative">
							<span
								aria-hidden="true"
								className="
									pointer-events-none absolute left-3.5 top-1/2
									-translate-y-1/2 text-text-muted
								"
							>
								$
							</span>

							<input
								id="account-balance"
								type="number"
								min="0"
								max="9999999999.99"
								step="0.01"
								required
								inputMode="decimal"
								disabled={isBusy}
								value={initialBalance}
								onChange={(e) => {
									setInitialBalance(e.target.value);
									setError('');
								}}
								placeholder="0.00"
								className="
									w-full rounded-cozy-sm border border-border
									bg-surface-tint py-2.5 pl-8 pr-3.5
									text-text-primary tabular-nums
									placeholder:text-text-muted
									focus:border-primary focus:outline-none
									focus-visible:ring-2 focus-visible:ring-primary
									disabled:opacity-60
								"
							/>
						</div>
					</div>

					{/* Validation Error */}
					{error && (
						<p role="alert" className="text-sm text-red-600">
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
							onClick={() => handleClose()}
							disabled={isBusy}
							className="
								min-h-11 cursor-pointer rounded-cozy-sm border border-border
								px-4 py-2 text-sm font-medium text-text-secondary
								transition-colors hover:bg-card-muted
								hover:text-text-primary hover:border-border-hover
								focus-visible:outline-none focus-visible:ring-2
								focus-visible:ring-primary
								disabled:cursor-not-allowed disabled:opacity-60
							"
						>
							Cancel
						</button>

						<button
							type="submit"
							disabled={isBusy}
							className="
								min-h-11 cursor-pointer rounded-cozy-sm bg-secondary
								px-4 py-2 text-sm font-semibold text-text-on-primary
								transition-colors hover:bg-secondary-hover
								focus-visible:outline-none focus-visible:ring-2
								focus-visible:ring-primary focus-visible:ring-offset-2
								disabled:cursor-not-allowed disabled:opacity-60
							"
						>
							{isSubmitting ? 'Adding...' : 'Add Account'}
						</button>
					</div>
				</form>
			</div>
		</div>,
		document.body,
	);
}

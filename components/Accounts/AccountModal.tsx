'use client';

import {
	useCallback,
	useEffect,
	useRef,
	useState,
	type KeyboardEvent,
	type SyntheticEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { FaCheck } from 'react-icons/fa6';

type AccountType = 'checking' | 'savings';

type AccountModalProps = {
	onClose: () => void;
};

export default function AccountModal({ onClose }: AccountModalProps) {
	const [accountType, setAccountType] = useState<AccountType>('checking');
	const [name, setName] = useState('');
	const [initialBalance, setInitialBalance] = useState('');
	const [error, setError] = useState('');

	const dialogRef = useRef<HTMLDivElement>(null);

	const handleClose = useCallback(() => {
		onClose();
	}, [onClose]);

	useEffect(() => {
		const previousFocus = document.activeElement as HTMLElement | null;
		const dialog = dialogRef.current;

		const firstInput = dialog?.querySelector<HTMLElement>(
			'input:not([type="radio"])',
		);

		firstInput?.focus();

		function handleEscape(e: globalThis.KeyboardEvent) {
			if (e.key === 'Escape') {
				handleClose();
			}
		}

		document.addEventListener('keydown', handleEscape);

		return () => {
			document.removeEventListener('keydown', handleEscape);
			previousFocus?.focus();
		};
	}, [handleClose]);

	function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
		if (e.key !== 'Tab') return;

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

	function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
		e.preventDefault();
		setError('');

		const trimmedName = name.trim();
		const balance = Number(initialBalance);

		if (!trimmedName) {
			setError('Please enter an account name.');
			return;
		}

		if (!Number.isFinite(balance)) {
			setError('Please enter a valid balance.');
			return;
		}

		// Temporary: Connect this to your Server Action later.
		console.log({
			account_type: accountType,
			name: trimmedName,
			initial_balance: balance,
		});

		handleClose();
	}

	if (typeof document === 'undefined') return null;

	return createPortal(
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
			onClick={handleClose}
		>
			<div
				ref={dialogRef}
				role="dialog"
				aria-modal="true"
				aria-labelledby="add-account-title"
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
				<div className="flex items-center justify-between">
					<h2
						id="add-account-title"
						className="text-xl font-bold text-text-primary"
					>
						Add Account
					</h2>

					<button
						type="button"
						onClick={handleClose}
						aria-label="Close modal"
						className="
							flex h-10 w-10 items-center justify-center rounded-full
							text-text-secondary transition-colors
							hover:bg-card-muted hover:text-text-primary cursor-pointer
							focus-visible:outline-none focus-visible:ring-2
							focus-visible:ring-primary
						"
					>
						✕
					</button>
				</div>

				{/* Account Form */}
				<form onSubmit={handleSubmit} className="mt-5 space-y-4">
					{/* Account Type */}
					<fieldset>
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
											className="sr-only"
										/>

										<span
											aria-hidden="true"
											className={`
												flex h-4 w-4 items-center justify-center
												rounded-full border text-[10px]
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
					<div>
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
							"
						/>
					</div>

					{/* Initial Balance */}
					<div>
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
								step="0.01"
								required
								inputMode="decimal"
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
					<div className="flex flex-wrap justify-end gap-2 pt-2">
						<button
							type="button"
							onClick={handleClose}
							className="
								min-h-11 cursor-pointer rounded-cozy-sm border border-border
								px-4 py-2 text-sm font-medium text-text-secondary
								transition-colors hover:bg-card-muted
								hover:text-text-primary hover:border-border-hover
								focus-visible:outline-none focus-visible:ring-2
								focus-visible:ring-primary
							"
						>
							Cancel
						</button>

						<button
							type="submit"
							className="
								min-h-11 cursor-pointer rounded-cozy-sm bg-secondary
								px-4 py-2 text-sm font-semibold text-text-on-primary
								transition-opacity hover:bg-secondary-hover
								focus-visible:outline-none focus-visible:ring-2
								focus-visible:ring-primary focus-visible:ring-offset-2
							"
						>
							Add Account
						</button>
					</div>
				</form>
			</div>
		</div>,
		document.body,
	);
}

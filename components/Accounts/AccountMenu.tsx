'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { BsThreeDotsVertical } from 'react-icons/bs';

interface AccountMenuProps {
	onEditClick?: () => void;
	onDeleteClick?: () => void;
}

export default function AccountMenu({
	onEditClick,
	onDeleteClick,
}: AccountMenuProps) {
	const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
	const [isArmed, setIsArmed] = useState(false);

	const menuId = useId();
	const menuContainerRef = useRef<HTMLDivElement>(null);
	const triggerButtonRef = useRef<HTMLButtonElement>(null);

	function closeMenu(restoreFocus = false) {
		setIsAccountMenuOpen(false);
		setIsArmed(false);

		if (restoreFocus) {
			triggerButtonRef.current?.focus();
		}
	}

	function handleEditClick() {
		closeMenu(false);
		onEditClick?.();
	}

	function handleDeleteClick() {
		if (!isArmed) {
			setIsArmed(true);
			return;
		}

		closeMenu(false);
		onDeleteClick?.();
	}

	useEffect(() => {
		if (!isAccountMenuOpen) return;

		function handlePointerDown(event: PointerEvent) {
			if (
				menuContainerRef.current &&
				!menuContainerRef.current.contains(event.target as Node)
			) {
				closeMenu(false);
			}
		}

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === 'Escape') {
				closeMenu(true);
			}
		}

		document.addEventListener('pointerdown', handlePointerDown);
		document.addEventListener('keydown', handleKeyDown);

		return () => {
			document.removeEventListener('pointerdown', handlePointerDown);
			document.removeEventListener('keydown', handleKeyDown);
		};
	}, [isAccountMenuOpen]);

	return (
		<div ref={menuContainerRef} className="relative inline-block">
			<button
				ref={triggerButtonRef}
				type="button"
				aria-label="Account options"
				aria-expanded={isAccountMenuOpen}
				aria-controls={menuId}
				onClick={() => {
					if (isAccountMenuOpen) {
						closeMenu(false);
					} else {
						setIsArmed(false);
						setIsAccountMenuOpen(true);
					}
				}}
				className="
					cursor-pointer rounded-cozy-sm p-2
					text-text-primary transition-colors
					hover:bg-primary-light
					focus-visible:outline-none
					focus-visible:ring-2 focus-visible:ring-primary
				"
			>
				<BsThreeDotsVertical aria-hidden="true" />
			</button>

			{isAccountMenuOpen && (
				<div
					id={menuId}
					className="
						absolute right-0 z-20 mt-2 min-w-48
						rounded-cozy-sm border border-border
						bg-card p-1.5 shadow-cozy
					"
				>
					<button
						type="button"
						onClick={handleEditClick}
						className="
							mb-1.5 w-full cursor-pointer whitespace-nowrap
							rounded-cozy-sm px-3.5 py-2
							text-left text-sm font-medium
							text-text-primary transition-colors
							hover:bg-card-muted
							focus-visible:outline-none
							focus-visible:ring-2 focus-visible:ring-primary
						"
					>
						Edit Account
					</button>

					<button
						type="button"
						onClick={handleDeleteClick}
						className={`
							w-full cursor-pointer whitespace-nowrap
							rounded-cozy-sm px-3.5 py-2
							text-left text-sm font-semibold
							transition-colors
							focus-visible:outline-none
							focus-visible:ring-2 focus-visible:ring-danger
							focus-visible:ring-offset-2
							${
								isArmed
									? 'bg-danger text-white hover:opacity-95'
									: 'border border-danger/30 bg-danger-bg text-danger hover:border-danger hover:bg-danger/15'
							}
						`}
					>
						{isArmed ? 'Confirm deletion' : 'Remove Account'}
					</button>

					{isArmed && (
						<button
							type="button"
							onClick={() => setIsArmed(false)}
							className="
								mt-1 w-full cursor-pointer rounded-cozy-sm
								px-3.5 py-1.5 text-left text-xs font-medium
								text-text-secondary transition-colors
								hover:bg-card-muted hover:text-text-primary
								focus-visible:outline-none
								focus-visible:ring-2 focus-visible:ring-primary
							"
						>
							Cancel
						</button>
					)}
				</div>
			)}
		</div>
	);
}

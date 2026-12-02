'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { HiMenu, HiX } from 'react-icons/hi';
import NavLink from './NavLink';
import { logoutAction } from '@/app/actions/auth';

import {
	MdAccountBalance,
	MdHome,
	MdCalendarMonth,
	MdCalculate,
	MdAttachMoney,
	MdOutlineSettings,
	MdOutlineLogout,
	MdOutlineSavings,
	MdAccountCircle,
} from 'react-icons/md';

import { TbMoneybag } from 'react-icons/tb';

export default function NavModal() {
	const [isOpen, setIsOpen] = useState(false);

	const backdropRef = useRef<HTMLButtonElement>(null);
	const sidebarRef = useRef<HTMLDivElement>(null);
	const menuButtonRef = useRef<HTMLButtonElement>(null);
	const closeButtonRef = useRef<HTMLButtonElement>(null);
	const isClosingRef = useRef(false);

	const closeDrawer = useCallback(() => {
		if (isClosingRef.current) return;
		isClosingRef.current = true;

		const backdrop = backdropRef.current;
		const sidebar = sidebarRef.current;

		if (!backdrop || !sidebar) {
			isClosingRef.current = false;
			setIsOpen(false);
			return;
		}

		gsap.killTweensOf([backdrop, sidebar, '[data-drawer-item]']);

		gsap.to(sidebar, {
			xPercent: -100,
			duration: 0.22,
			ease: 'power2.in',
			overwrite: true,
		});

		gsap.to(backdrop, {
			opacity: 0,
			duration: 0.2,
			ease: 'power2.in',
			overwrite: true,
			onComplete: () => {
				isClosingRef.current = false;
				setIsOpen(false);
			},
		});
	}, []);

	// GSAP drawer + backdrop + link entrance when opened
	useEffect(() => {
		if (!isOpen) return;

		isClosingRef.current = false;

		const backdrop = backdropRef.current;
		const sidebar = sidebarRef.current;
		if (!backdrop || !sidebar) return;

		const ctx = gsap.context(() => {
			gsap.fromTo(
				backdrop,
				{ opacity: 0 },
				{ opacity: 1, duration: 0.24, ease: 'power2.out' },
			);

			gsap.fromTo(
				sidebar,
				{ xPercent: -100 },
				{
					xPercent: 0,
					duration: 0.32,
					ease: 'power3.out',
					clearProps: 'transform',
				},
			);

			gsap.fromTo(
				'[data-drawer-item]',
				{ opacity: 0, x: -12 },
				{
					opacity: 1,
					x: 0,
					duration: 0.24,
					stagger: 0.025,
					delay: 0.08,
					ease: 'power2.out',
					clearProps: 'transform',
				},
			);
		}, sidebarRef);

		return () => ctx.revert();
	}, [isOpen]);

	// Body scroll lock, initial focus, Escape, and Tab focus trap
	useEffect(() => {
		if (!isOpen) return;

		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		const focusTimer = requestAnimationFrame(() => {
			closeButtonRef.current?.focus();
		});

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.preventDefault();
				closeDrawer();
				return;
			}

			if (event.key === 'Tab') {
				const focusableElements =
					sidebarRef.current?.querySelectorAll<HTMLElement>(
						'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
					);

				if (!focusableElements?.length) {
					event.preventDefault();
					return;
				}

				const firstElement = focusableElements[0];
				const lastElement =
					focusableElements[focusableElements.length - 1];

				const focusIsOutside = !sidebarRef.current?.contains(
					document.activeElement,
				);

				if (
					event.shiftKey &&
					(document.activeElement === firstElement || focusIsOutside)
				) {
					event.preventDefault();
					lastElement.focus();
				} else if (
					!event.shiftKey &&
					(document.activeElement === lastElement || focusIsOutside)
				) {
					event.preventDefault();
					firstElement.focus();
				}
			}
		};

		document.addEventListener('keydown', handleKeyDown);

		return () => {
			cancelAnimationFrame(focusTimer);
			document.body.style.overflow = previousOverflow;
			document.removeEventListener('keydown', handleKeyDown);
			menuButtonRef.current?.focus();
		};
	}, [isOpen, closeDrawer]);

	return (
		<>
			{/* Mobile Header */}
			<header className="flex md:hidden items-center justify-between h-16 px-4 border-b border-border bg-background sticky top-0 z-40 w-full shrink-0">
				<div className="flex items-center gap-3">
					<button
						ref={menuButtonRef}
						type="button"
						onClick={() => setIsOpen(true)}
						aria-label="Open navigation menu"
						aria-expanded={isOpen}
						aria-controls="mobile-navigation-dialog"
						className="p-2 rounded-cozy-sm text-text-primary hover:bg-primary-light transition-colors cursor-pointer"
					>
						<HiMenu aria-hidden="true" className="text-2xl" />
					</button>

					<Link href="/dashboard" className="flex items-center gap-2">
						<figure className="w-7 h-7 relative shrink-0">
							<Image
								src="/budgetier2.png"
								fill
								alt=""
								sizes="28px"
								className="object-contain"
							/>
						</figure>

						<span className="font-quicksand-decorative text-lg text-text-primary font-bold">
							Budgetier
						</span>
					</Link>
				</div>
			</header>

			{/* Mobile Navigation Drawer */}
			{isOpen && (
				<div className="fixed inset-0 z-50 flex md:hidden">
					{/* Backdrop */}
					<button
						ref={backdropRef}
						type="button"
						onClick={closeDrawer}
						aria-label="Close navigation menu"
						className="fixed inset-0 bg-card-muted/50 cursor-pointer"
					/>

					<div
						ref={sidebarRef}
						id="mobile-navigation-dialog"
						role="dialog"
						aria-modal="true"
						aria-labelledby="mobile-navigation-title"
						className="relative z-10 flex flex-col w-4/5 max-w-xs h-full bg-background border-r border-border p-6 shadow-xl overflow-y-auto"
					>
						{/* Header */}
						<div
							data-drawer-item
							className="flex items-center justify-between mb-8 shrink-0"
						>
							<div className="flex items-center gap-2">
								<figure className="w-7 h-7 relative shrink-0">
									<Image
										src="/budgetier2.png"
										fill
										alt=""
										sizes="28px"
										className="object-contain"
									/>
								</figure>

								<span
									id="mobile-navigation-title"
									className="font-quicksand-decorative text-lg text-text-primary font-bold"
								>
									Budgetier
								</span>
							</div>

							<button
								ref={closeButtonRef}
								type="button"
								onClick={closeDrawer}
								aria-label="Close navigation menu"
								className="p-2 rounded-cozy-sm text-text-primary hover:bg-primary-light transition-colors cursor-pointer"
							>
								<HiX aria-hidden="true" className="text-2xl" />
							</button>
						</div>

						{/* Navigation Links */}
						<nav
							aria-label="Mobile navigation links"
							className="flex flex-col gap-1.5"
							onClick={closeDrawer}
						>
							<div data-drawer-item>
								<NavLink
									href="/dashboard"
									text="Dashboard"
									icon={MdHome}
									isExpanded={true}
								/>
							</div>

							<div data-drawer-item>
								<NavLink
									href="/transactions"
									text="Transactions"
									icon={MdAttachMoney}
									isExpanded={true}
								/>
							</div>

							<div data-drawer-item>
								<NavLink
									href="/accounts"
									text="Accounts"
									icon={MdAccountBalance}
									isExpanded={true}
								/>
							</div>

							<div data-drawer-item>
								<NavLink
									href="/budgets"
									text="Budgets"
									icon={MdCalculate}
									isExpanded={true}
								/>
							</div>

							<div data-drawer-item>
								<NavLink
									href="/calendar"
									text="Calendar"
									icon={MdCalendarMonth}
									isExpanded={true}
								/>
							</div>

							<div data-drawer-item>
								<NavLink
									href="/debt"
									text="Debt"
									icon={TbMoneybag}
									isExpanded={true}
								/>
							</div>

							<div data-drawer-item>
								<NavLink
									href="/savings"
									text="Savings"
									icon={MdOutlineSavings}
									isExpanded={true}
								/>
							</div>

							{/* Account Navigation */}
							<div
								data-drawer-item
								className="flex flex-col gap-1.5 mt-6 pt-4 border-t border-border/50"
							>
								<NavLink
									href="/profile"
									text="Profile"
									icon={MdAccountCircle}
									isExpanded={true}
								/>

								<NavLink
									href="/settings"
									text="Settings"
									icon={MdOutlineSettings}
									isExpanded={true}
								/>
							</div>

							{/* Logout Action */}
							<div
								data-drawer-item
								className="mt-4 pt-4 border-t border-border/50"
							>
								<form action={logoutAction} className="w-full">
									<button
										type="submit"
										className="w-full text-text-primary flex items-center justify-start text-base sm:text-lg font-medium rounded-cozy-sm font-nunito-titles transition-colors py-2.5 px-3 hover:bg-primary-light cursor-pointer"
									>
										<div className="w-6 h-6 flex items-center justify-center shrink-0">
											<MdOutlineLogout
												aria-hidden="true"
												className="text-xl"
											/>
										</div>

										<div className="overflow-hidden opacity-100 w-auto ml-3">
											<span className="whitespace-nowrap">
												Logout
											</span>
										</div>
									</button>
								</form>
							</div>
						</nav>
					</div>
				</div>
			)}
		</>
	);
}

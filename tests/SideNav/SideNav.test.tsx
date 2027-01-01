import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SideNav from '../../components/UI/SideNav/SideNav';

// Mock GSAP so we can inspect animation behavior without running animations.
const { gsapTo, gsapKill } = vi.hoisted(() => ({
	gsapTo: vi.fn(() => ({
		kill: vi.fn(),
	})),
	gsapKill: vi.fn(),
}));

vi.mock('gsap', () => ({
	default: {
		to: gsapTo,
	},
}));

vi.mock('next/navigation', () => ({
	usePathname: () => '/dashboard',
}));

vi.mock('next/image', () => ({
	default: ({
		fill,
		...props
	}: React.ComponentProps<'img'> & { fill?: boolean }) => <img {...props} />,
}));

vi.mock('@/app/actions/auth', () => ({
	logoutAction: vi.fn(),
}));

describe('SideNav', () => {
	beforeEach(() => {
		vi.clearAllMocks();

		vi.stubGlobal(
			'getComputedStyle',
			vi.fn(() => ({
				getPropertyValue: () => '13rem',
			})),
		);
	});

	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	const getSidebar = () => screen.getByRole('complementary');

	const getPrimaryNavigation = () =>
		screen.getByRole('navigation', {
			name: /primary navigation/i,
		});

	const getAccountNavigation = () =>
		screen.getByRole('navigation', {
			name: /account navigation/i,
		});

	it('renders the sidebar', () => {
		render(<SideNav />);

		expect(getSidebar()).toBeInTheDocument();
	});

	it('renders the Budgetier branding', () => {
		render(<SideNav />);

		expect(
			screen.getByRole('heading', { name: 'Budgetier' }),
		).toBeInTheDocument();
	});

	it('renders all primary navigation links', () => {
		render(<SideNav />);

		const navigation = getPrimaryNavigation();

		const expectedLinks = [
			['Dashboard', '/dashboard'],
			['Transactions', '/transactions'],
			['Accounts', '/accounts'],
			['Budgets', '/budgets'],
			['Calendar', '/calendar'],
			['Debt', '/debt'],
			['Savings', '/savings'],
		];

		expectedLinks.forEach(([label, href]) => {
			const link = screen.getByRole('link', { name: label });

			expect(navigation).toContainElement(link);
			expect(link).toHaveAttribute('href', href);
		});
	});

	it('renders all account navigation links', () => {
		render(<SideNav />);

		const navigation = getAccountNavigation();

		const expectedLinks = [
			['Profile', '/profile'],
			['Settings', '/settings'],
		];

		expectedLinks.forEach(([label, href]) => {
			const link = screen.getByRole('link', { name: label });

			expect(navigation).toContainElement(link);
			expect(link).toHaveAttribute('href', href);
		});
	});

	it('marks the current route as active', () => {
		render(<SideNav />);

		expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
			'aria-current',
			'page',
		);
	});

	it('does not mark inactive routes as active', () => {
		render(<SideNav />);

		expect(
			screen.getByRole('link', { name: 'Transactions' }),
		).not.toHaveAttribute('aria-current', 'page');
	});

	it('starts with the sidebar collapsed', () => {
		render(<SideNav />);

		const sidebar = getSidebar();

		expect(sidebar).toBeInTheDocument();

		expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
			'title',
			'Dashboard',
		);

		expect(
			screen
				.getByRole('link', { name: 'Dashboard' })
				.querySelector('span:last-child'),
		).toHaveAttribute('aria-hidden', 'true');
	});

	it('expands the sidebar when the pointer enters', () => {
		render(<SideNav />);

		fireEvent.mouseEnter(getSidebar());

		expect(gsapTo).toHaveBeenCalledWith(
			getSidebar(),
			expect.objectContaining({
				width: '13rem',
			}),
		);

		expect(
			screen.getByRole('link', { name: 'Dashboard' }),
		).not.toHaveAttribute('title');
	});

	it('collapses the sidebar when the pointer leaves', () => {
		render(<SideNav />);

		fireEvent.mouseEnter(getSidebar());
		fireEvent.mouseLeave(getSidebar());

		expect(gsapTo).toHaveBeenLastCalledWith(
			getSidebar(),
			expect.objectContaining({
				width: '5rem',
			}),
		);
	});

	it('expands the sidebar when keyboard focus enters', () => {
		render(<SideNav />);

		const dashboardLink = screen.getByRole('link', {
			name: 'Dashboard',
		});

		fireEvent.focus(dashboardLink);

		expect(gsapTo).toHaveBeenLastCalledWith(
			getSidebar(),
			expect.objectContaining({
				width: '13rem',
			}),
		);

		expect(dashboardLink).not.toHaveAttribute('title');
	});

	it('keeps the sidebar expanded when focus moves between its links', () => {
		render(<SideNav />);

		const dashboardLink = screen.getByRole('link', {
			name: 'Dashboard',
		});

		const transactionsLink = screen.getByRole('link', {
			name: 'Transactions',
		});

		fireEvent.focus(dashboardLink);

		fireEvent.blur(dashboardLink, {
			relatedTarget: transactionsLink,
		});

		expect(gsapTo).toHaveBeenLastCalledWith(
			getSidebar(),
			expect.objectContaining({
				width: '13rem',
			}),
		);
	});

	it('collapses when focus leaves the sidebar', () => {
		render(<SideNav />);

		const sidebar = getSidebar();
		const dashboardLink = screen.getByRole('link', {
			name: 'Dashboard',
		});

		fireEvent.focus(dashboardLink);

		fireEvent.blur(dashboardLink, {
			relatedTarget: document.body,
		});

		expect(gsapTo).toHaveBeenLastCalledWith(
			sidebar,
			expect.objectContaining({
				width: '5rem',
			}),
		);
	});

	it('stays expanded when the pointer leaves but keyboard focus remains inside', () => {
		render(<SideNav />);

		const sidebar = getSidebar();
		const dashboardLink = screen.getByRole('link', {
			name: 'Dashboard',
		});

		fireEvent.mouseEnter(sidebar);
		fireEvent.focus(dashboardLink);
		fireEvent.mouseLeave(sidebar);

		expect(gsapTo).toHaveBeenLastCalledWith(
			sidebar,
			expect.objectContaining({
				width: '13rem',
			}),
		);
	});

	it('stays expanded when focus leaves but the pointer remains inside', () => {
		render(<SideNav />);

		const sidebar = getSidebar();
		const dashboardLink = screen.getByRole('link', {
			name: 'Dashboard',
		});

		fireEvent.mouseEnter(sidebar);
		fireEvent.focus(dashboardLink);

		fireEvent.blur(dashboardLink, {
			relatedTarget: document.body,
		});

		expect(gsapTo).toHaveBeenLastCalledWith(
			sidebar,
			expect.objectContaining({
				width: '13rem',
			}),
		);
	});

	it('renders the logout button', () => {
		render(<SideNav />);

		expect(
			screen.getByRole('button', { name: /log out/i }),
		).toBeInTheDocument();
	});

	it('renders the logout form', () => {
		render(<SideNav />);

		const logoutButton = screen.getByRole('button', {
			name: /log out/i,
		});

		expect(logoutButton.closest('form')).toBeInTheDocument();
	});

	it('provides a logout tooltip while collapsed', () => {
		render(<SideNav />);

		expect(
			screen.getByRole('button', { name: /log out/i }),
		).toHaveAttribute('title', 'Log out');
	});
});

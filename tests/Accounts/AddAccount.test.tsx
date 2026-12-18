import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import AddAccount from '@/components/Accounts/AddAccount';

const { mockRefresh } = vi.hoisted(() => ({
	mockRefresh: vi.fn(),
}));

vi.mock('next/navigation', () => ({
	useRouter: () => ({
		refresh: mockRefresh,
	}),
}));

vi.mock('@/components/Accounts/AccountModal', () => ({
	default: ({
		onClose,
		onSuccess,
	}: {
		onClose: () => void;
		onSuccess: () => void;
	}) => (
		<div role="dialog" aria-label="Add Account">
			<button type="button" onClick={onClose}>
				Close modal
			</button>

			<button type="button" onClick={onSuccess}>
				Complete account creation
			</button>
		</div>
	),
}));

afterEach(() => {
	cleanup();
	vi.clearAllMocks();
});

describe('AddAccount', () => {
	it('renders the Add Account button', () => {
		render(<AddAccount remainingAccounts={3} />);

		expect(
			screen.getByRole('button', { name: /add account/i }),
		).toBeInTheDocument();
	});

	it('opens the account modal when the button is clicked', () => {
		render(<AddAccount remainingAccounts={3} />);

		fireEvent.click(screen.getByRole('button', { name: /add account/i }));

		expect(
			screen.getByRole('dialog', { name: /add account/i }),
		).toBeInTheDocument();
	});

	it('closes the account modal when onClose is called', () => {
		render(<AddAccount remainingAccounts={3} />);

		fireEvent.click(screen.getByRole('button', { name: /add account/i }));

		fireEvent.click(screen.getByRole('button', { name: /close modal/i }));

		expect(
			screen.queryByRole('dialog', { name: /add account/i }),
		).not.toBeInTheDocument();
	});

	it('disables the Add Account button when no slots remain', () => {
		render(<AddAccount remainingAccounts={0} />);

		expect(
			screen.getByRole('button', { name: /add account/i }),
		).toBeDisabled();
	});

	it('displays the maximum account limit message when no slots remain', () => {
		render(<AddAccount remainingAccounts={0} />);

		expect(
			screen.getByText("You've reached the maximum of 5 accounts."),
		).toBeInTheDocument();
	});

	it('does not open the modal when no slots remain', () => {
		render(<AddAccount remainingAccounts={0} />);

		fireEvent.click(screen.getByRole('button', { name: /add account/i }));

		expect(
			screen.queryByRole('dialog', { name: /add account/i }),
		).not.toBeInTheDocument();
	});

	it('closes the modal and refreshes the router after successful creation', () => {
		render(<AddAccount remainingAccounts={3} />);

		fireEvent.click(screen.getByRole('button', { name: /add account/i }));

		fireEvent.click(
			screen.getByRole('button', {
				name: /complete account creation/i,
			}),
		);

		expect(
			screen.queryByRole('dialog', { name: /add account/i }),
		).not.toBeInTheDocument();

		expect(mockRefresh).toHaveBeenCalledOnce();
	});
});

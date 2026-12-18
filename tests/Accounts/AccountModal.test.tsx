import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import AccountModal from '@/components/Accounts/AccountModal';

const { mockCreateAccount } = vi.hoisted(() => ({
	mockCreateAccount: vi.fn(),
}));

vi.mock('@/app/actions/accounts', () => ({
	createAccount: mockCreateAccount,
}));

vi.mock('@gsap/react', () => ({
	useGSAP: vi.fn(),
}));

vi.mock('gsap', () => ({
	default: {
		fromTo: vi.fn(),
		timeline: vi.fn(({ onComplete }) => {
			const timeline = {
				to: vi.fn(),
			};

			timeline.to.mockImplementation(() => {
				if (timeline.to.mock.calls.length === 2) {
					onComplete?.();
				}

				return timeline;
			});

			return timeline;
		}),
	},
}));

function renderModal() {
	const onClose = vi.fn();
	const onSuccess = vi.fn();

	render(<AccountModal onClose={onClose} onSuccess={onSuccess} />);

	return { onClose, onSuccess };
}

function getForm(): HTMLFormElement {
	const dialog = screen.getByRole('dialog');
	const form = dialog.querySelector('form');

	if (!form) {
		throw new Error('Account modal form was not found.');
	}

	return form;
}

function fillValidForm() {
	fireEvent.change(screen.getByLabelText(/account name/i), {
		target: { value: 'Everyday Checking' },
	});

	fireEvent.change(screen.getByLabelText(/initial balance/i), {
		target: { value: '250.50' },
	});
}

function getFocusableElements(dialog: HTMLElement) {
	return Array.from(
		dialog.querySelectorAll<HTMLElement>(
			'button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])',
		),
	);
}

describe('AccountModal', () => {
	beforeEach(() => {
		vi.clearAllMocks();

		mockCreateAccount.mockResolvedValue({
			success: true,
		});
	});

	afterEach(() => {
		cleanup();
	});

	it('renders the modal with its title', () => {
		renderModal();

		expect(
			screen.getByRole('heading', { name: 'Add Account' }),
		).toBeInTheDocument();
	});

	it('renders the account name and initial balance fields', () => {
		renderModal();

		expect(screen.getByLabelText(/account name/i)).toBeInTheDocument();

		expect(screen.getByLabelText(/initial balance/i)).toBeInTheDocument();
	});

	it('defaults to the checking account type', () => {
		renderModal();

		expect(screen.getByRole('radio', { name: 'checking' })).toBeChecked();

		expect(
			screen.getByRole('radio', { name: 'savings' }),
		).not.toBeChecked();
	});

	it('allows the user to select savings', () => {
		renderModal();

		fireEvent.click(screen.getByRole('radio', { name: 'savings' }));

		expect(screen.getByRole('radio', { name: 'savings' })).toBeChecked();
	});

	it('focuses the account name input when the modal opens', async () => {
		renderModal();

		await waitFor(() => {
			expect(screen.getByLabelText(/account name/i)).toHaveFocus();
		});
	});

	it('rejects an empty account name', async () => {
		renderModal();

		fireEvent.change(screen.getByLabelText(/initial balance/i), {
			target: { value: '100' },
		});

		fireEvent.submit(getForm());

		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Please enter an account name.',
		);

		expect(mockCreateAccount).not.toHaveBeenCalled();
	});

	it('rejects account names longer than 60 characters', async () => {
		renderModal();

		fireEvent.change(screen.getByLabelText(/account name/i), {
			target: { value: 'A'.repeat(61) },
		});

		fireEvent.change(screen.getByLabelText(/initial balance/i), {
			target: { value: '100' },
		});

		fireEvent.submit(getForm());

		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Account names must be 60 characters or fewer.',
		);

		expect(mockCreateAccount).not.toHaveBeenCalled();
	});

	it('rejects a negative initial balance', async () => {
		renderModal();

		fireEvent.change(screen.getByLabelText(/account name/i), {
			target: { value: 'Checking' },
		});

		fireEvent.change(screen.getByLabelText(/initial balance/i), {
			target: { value: '-100' },
		});

		fireEvent.submit(getForm());

		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Enter a valid nonnegative balance with up to two decimal places.',
		);

		expect(mockCreateAccount).not.toHaveBeenCalled();
	});

	it('rejects balances with more than two decimal places', async () => {
		renderModal();

		fireEvent.change(screen.getByLabelText(/account name/i), {
			target: { value: 'Checking' },
		});

		fireEvent.change(screen.getByLabelText(/initial balance/i), {
			target: { value: '100.123' },
		});

		fireEvent.submit(getForm());

		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Enter a valid nonnegative balance with up to two decimal places.',
		);

		expect(mockCreateAccount).not.toHaveBeenCalled();
	});

	it('rejects an empty initial balance', async () => {
		renderModal();

		fireEvent.change(screen.getByLabelText(/account name/i), {
			target: { value: 'Checking' },
		});

		fireEvent.submit(getForm());

		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Enter a valid nonnegative balance with up to two decimal places.',
		);

		expect(mockCreateAccount).not.toHaveBeenCalled();
	});

	it('trims the account name before submitting', async () => {
		renderModal();

		fireEvent.change(screen.getByLabelText(/account name/i), {
			target: { value: '  Everyday Checking  ' },
		});

		fireEvent.change(screen.getByLabelText(/initial balance/i), {
			target: { value: '250.50' },
		});

		fireEvent.submit(getForm());

		await waitFor(() => {
			expect(mockCreateAccount).toHaveBeenCalledWith({
				name: 'Everyday Checking',
				accountType: 'checking',
				initialBalance: '250.50',
			});
		});
	});

	it('submits the selected savings account type', async () => {
		renderModal();

		fillValidForm();

		fireEvent.click(screen.getByRole('radio', { name: 'savings' }));

		fireEvent.submit(getForm());

		await waitFor(() => {
			expect(mockCreateAccount).toHaveBeenCalledWith({
				name: 'Everyday Checking',
				accountType: 'savings',
				initialBalance: '250.50',
			});
		});
	});

	it('displays an error returned by the server action', async () => {
		mockCreateAccount.mockResolvedValue({
			success: false,
			error: 'Maximum of 5 accounts reached.',
		});

		renderModal();

		fillValidForm();

		fireEvent.submit(getForm());

		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Maximum of 5 accounts reached.',
		);
	});

	it('recovers when account creation rejects', async () => {
		const { onClose, onSuccess } = renderModal();

		mockCreateAccount.mockRejectedValueOnce(
			new Error('Profile query failed.'),
		);

		fillValidForm();

		fireEvent.submit(getForm());

		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Something went wrong while creating your account. Please try again.',
		);

		expect(
			screen.getByRole('button', { name: 'Add Account' }),
		).toBeEnabled();

		expect(onSuccess).not.toHaveBeenCalled();

		// The modal should allow the user to cancel after the failed request.
		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('calls onSuccess after a successful account creation', async () => {
		const { onSuccess } = renderModal();

		fillValidForm();

		fireEvent.submit(getForm());

		await waitFor(() => {
			expect(onSuccess).toHaveBeenCalledTimes(1);
		});
	});

	it('prevents duplicate submissions while a request is pending', async () => {
		let resolveRequest!: (value: { success: boolean }) => void;

		mockCreateAccount.mockImplementation(
			() =>
				new Promise((resolve) => {
					resolveRequest = resolve;
				}),
		);

		renderModal();

		fillValidForm();

		fireEvent.submit(getForm());

		await waitFor(() => {
			expect(mockCreateAccount).toHaveBeenCalledTimes(1);
		});

		fireEvent.submit(getForm());

		expect(mockCreateAccount).toHaveBeenCalledTimes(1);

		resolveRequest({ success: true });
	});

	it('closes when the close button is clicked', () => {
		const { onClose } = renderModal();

		fireEvent.click(screen.getByRole('button', { name: 'Close modal' }));

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('closes when the cancel button is clicked', () => {
		const { onClose } = renderModal();

		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('does not close when clicking inside the dialog', () => {
		const { onClose } = renderModal();

		fireEvent.click(screen.getByRole('dialog'));

		expect(onClose).not.toHaveBeenCalled();
	});

	it('closes when the backdrop is clicked', () => {
		const { onClose } = renderModal();

		const dialog = screen.getByRole('dialog');
		const backdrop = dialog.parentElement;

		expect(backdrop).toBeTruthy();

		fireEvent.click(backdrop!);

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('closes when Escape is pressed', () => {
		const { onClose } = renderModal();

		fireEvent.keyDown(document, {
			key: 'Escape',
		});

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('moves focus to the last focusable element when Shift+Tab is pressed on the first element', () => {
		renderModal();

		const dialog = screen.getByRole('dialog');
		const focusableElements = getFocusableElements(dialog);

		expect(focusableElements.length).toBeGreaterThan(1);

		const firstElement = focusableElements[0];
		const lastElement = focusableElements[focusableElements.length - 1];

		firstElement.focus();

		expect(firstElement).toHaveFocus();

		fireEvent.keyDown(firstElement, {
			key: 'Tab',
			shiftKey: true,
		});

		expect(lastElement).toHaveFocus();
	});

	it('moves focus to the first focusable element when Tab is pressed on the last element', () => {
		renderModal();

		const dialog = screen.getByRole('dialog');
		const focusableElements = getFocusableElements(dialog);

		expect(focusableElements.length).toBeGreaterThan(1);

		const firstElement = focusableElements[0];
		const lastElement = focusableElements[focusableElements.length - 1];

		lastElement.focus();

		expect(lastElement).toHaveFocus();

		fireEvent.keyDown(lastElement, {
			key: 'Tab',
		});

		expect(firstElement).toHaveFocus();
	});

it('keeps focus inside the dialog while account creation is pending', async () => {
	let resolveRequest!: (value: { success: boolean }) => void;

	mockCreateAccount.mockImplementation(
		() =>
			new Promise((resolve) => {
				resolveRequest = resolve;
			}),
	);

	renderModal();

	fillValidForm();

	fireEvent.submit(getForm());

	const dialog = screen.getByRole('dialog');

	await waitFor(() => {
		expect(mockCreateAccount).toHaveBeenCalledTimes(1);
	});

	expect(dialog).toHaveFocus();

	resolveRequest({ success: true });
});

it('does not close when Escape is pressed while account creation is pending', async () => {
	let resolveRequest!: (value: { success: boolean }) => void;

	const { onClose } = renderModal();

	mockCreateAccount.mockImplementation(
		() =>
			new Promise((resolve) => {
				resolveRequest = resolve;
			}),
	);

	fillValidForm();

	fireEvent.submit(getForm());

	await waitFor(() => {
		expect(mockCreateAccount).toHaveBeenCalledTimes(1);
	});

	fireEvent.keyDown(document, {
		key: 'Escape',
	});

	expect(onClose).not.toHaveBeenCalled();
	expect(screen.getByRole('dialog')).toBeInTheDocument();

	resolveRequest({ success: true });
});

});

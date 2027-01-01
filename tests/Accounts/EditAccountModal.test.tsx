import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EditAccountModal from '@/components/Accounts/EditAccountModal';

vi.mock('@gsap/react', () => ({
	useGSAP: vi.fn(),
}));

const { mockAnimation, mockTimeline, mockTimelineOptions } = vi.hoisted(() => {
	const animation: { onComplete: (() => void) | null } = {
		onComplete: null,
	};

	const timeline = {
		to: vi.fn((_target: unknown, options?: { onComplete?: () => void }) => {
			if (options?.onComplete) {
				animation.onComplete = options.onComplete;
			}

			return timeline;
		}),
	};

	return {
		mockAnimation: animation,
		mockTimeline: timeline,
		mockTimelineOptions: vi.fn(),
	};
});

vi.mock('gsap', () => ({
	default: {
		timeline: vi.fn((options?: { onComplete?: () => void }) => {
			mockTimelineOptions(options);

			if (options?.onComplete) {
				mockAnimation.onComplete = options.onComplete;
			}

			return mockTimeline;
		}),
	},
}));

const createProps = (
	overrides: Partial<React.ComponentProps<typeof EditAccountModal>> = {},
) => ({
	initialName: 'Chase Checking',
	initialType: 'checking' as const,
	onClose: vi.fn(),
	onSave: vi.fn().mockResolvedValue(undefined),
	...overrides,
});

const renderModal = (
	props: Partial<React.ComponentProps<typeof EditAccountModal>> = {},
) => {
	return render(<EditAccountModal {...createProps(props)} />);
};

const nameInput = () => screen.getByRole('textbox', { name: /account name/i });

const saveButton = () =>
	screen.getByRole('button', { name: /save changes|saving/i });

const cancelButton = () => screen.getByRole('button', { name: /cancel/i });

const closeButton = () => screen.getByRole('button', { name: /close modal/i });

describe('EditAccountModal', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mockAnimation.onComplete = null;
	});

	afterEach(() => {
		cleanup();
		document.body.style.overflow = '';
	});

	describe('Rendering', () => {
		it('renders the dialog', () => {
			renderModal();

			expect(screen.getByRole('dialog')).toBeInTheDocument();
		});

		it('renders the initial account name', () => {
			renderModal();

			expect(nameInput()).toHaveValue('Chase Checking');
		});

		it('renders the checking account type as selected', () => {
			renderModal();

			expect(
				screen.getByRole('radio', { name: /checking/i }),
			).toBeChecked();
		});

		it('renders the savings account type as selected when provided', () => {
			renderModal({ initialType: 'savings' });

			expect(
				screen.getByRole('radio', { name: /savings/i }),
			).toBeChecked();
		});

		it('renders the Save Changes button', () => {
			renderModal();

			expect(saveButton()).toHaveTextContent('Save Changes');
		});

		it('renders the Cancel button', () => {
			renderModal();

			expect(cancelButton()).toBeInTheDocument();
		});

		it('renders the close button', () => {
			renderModal();

			expect(closeButton()).toBeInTheDocument();
		});

		it('marks the dialog as modal', () => {
			renderModal();

			expect(screen.getByRole('dialog')).toHaveAttribute(
				'aria-modal',
				'true',
			);
		});
	});

	describe('Account name', () => {
		it('allows the account name to be edited', async () => {
			const user = userEvent.setup();

			renderModal();

			await user.clear(nameInput());
			await user.type(nameInput(), 'Updated Account');

			expect(nameInput()).toHaveValue('Updated Account');
		});

		it('limits the account name to 60 characters', () => {
			renderModal();

			expect(nameInput()).toHaveAttribute('maxLength', '60');
		});

		it('disables saving when the name has not changed', () => {
			renderModal();

			expect(saveButton()).toBeDisabled();
		});

		it('disables saving when the name is empty', async () => {
			const user = userEvent.setup();

			renderModal();

			await user.clear(nameInput());

			expect(saveButton()).toBeDisabled();
		});

		it('disables saving when the name contains only whitespace', async () => {
			const user = userEvent.setup();

			renderModal();

			await user.clear(nameInput());
			await user.type(nameInput(), '   ');

			expect(saveButton()).toBeDisabled();
		});

		it('enables saving when the name changes', async () => {
			const user = userEvent.setup();

			renderModal();

			await user.clear(nameInput());
			await user.type(nameInput(), 'Updated Account');

			expect(saveButton()).toBeEnabled();
		});
	});

	describe('Account type', () => {
		it('allows changing checking to savings', async () => {
			const user = userEvent.setup();

			renderModal();

			await user.click(screen.getByRole('radio', { name: /savings/i }));

			expect(
				screen.getByRole('radio', { name: /savings/i }),
			).toBeChecked();
		});

		it('allows changing savings to checking', async () => {
			const user = userEvent.setup();

			renderModal({ initialType: 'savings' });

			await user.click(screen.getByRole('radio', { name: /checking/i }));

			expect(
				screen.getByRole('radio', { name: /checking/i }),
			).toBeChecked();
		});

		it('enables saving when only the account type changes', async () => {
			const user = userEvent.setup();

			renderModal();

			await user.click(screen.getByRole('radio', { name: /savings/i }));

			expect(saveButton()).toBeEnabled();
		});
	});

	describe('Saving', () => {
		it('calls onSave with the updated account name and type', async () => {
			const user = userEvent.setup();
			const onSave = vi.fn().mockResolvedValue(undefined);

			renderModal({ onSave });

			await user.clear(nameInput());
			await user.type(nameInput(), 'Updated Account');
			await user.click(screen.getByRole('radio', { name: /savings/i }));
			await user.click(saveButton());

			await waitFor(() => {
				expect(onSave).toHaveBeenCalledWith({
					name: 'Updated Account',
					accountType: 'savings',
				});
			});
		});

		it('trims whitespace from the account name before saving', async () => {
			const user = userEvent.setup();
			const onSave = vi.fn().mockResolvedValue(undefined);

			renderModal({ onSave });

			await user.clear(nameInput());
			fireEvent.change(nameInput(), {
				target: { value: '  Updated Account  ' },
			});
			await user.click(saveButton());

			await waitFor(() => {
				expect(onSave).toHaveBeenCalledWith({
					name: 'Updated Account',
					accountType: 'checking',
				});
			});
		});

		it('shows Saving while the save operation is pending', async () => {
			const user = userEvent.setup();

			let resolveSave!: () => void;

			const onSave = vi.fn(
				() =>
					new Promise<void>((resolve) => {
						resolveSave = resolve;
					}),
			);

			renderModal({ onSave });

			await user.clear(nameInput());
			await user.type(nameInput(), 'Updated Account');
			await user.click(saveButton());

			expect(
				screen.getByRole('button', { name: /saving/i }),
			).toBeDisabled();

			expect(screen.getByRole('dialog')).toHaveAttribute(
				'aria-busy',
				'true',
			);

			resolveSave();
		});

		it('disables the name input while saving', async () => {
			const user = userEvent.setup();

			let resolveSave!: () => void;

			const onSave = vi.fn(
				() =>
					new Promise<void>((resolve) => {
						resolveSave = resolve;
					}),
			);

			renderModal({ onSave });

			await user.clear(nameInput());
			await user.type(nameInput(), 'Updated Account');
			await user.click(saveButton());

			expect(nameInput()).toBeDisabled();

			resolveSave();
		});

		it('keeps focus on the dialog when Tab is pressed while saving', async () => {
			const user = userEvent.setup();

			let resolveSave!: () => void;

			const onSave = vi.fn(
				() =>
					new Promise<void>((resolve) => {
						resolveSave = resolve;
					}),
			);

			renderModal({ onSave });

			await user.clear(nameInput());
			await user.type(nameInput(), 'Updated Account');
			await user.click(saveButton());

			const dialog = screen.getByRole('dialog');

			expect(dialog).toHaveFocus();

			fireEvent.keyDown(dialog, { key: 'Tab' });

			expect(dialog).toHaveFocus();

			resolveSave();
		});

		it('keeps focus on the dialog when Shift+Tab is pressed while saving', async () => {
			const user = userEvent.setup();

			let resolveSave!: () => void;

			const onSave = vi.fn(
				() =>
					new Promise<void>((resolve) => {
						resolveSave = resolve;
					}),
			);

			renderModal({ onSave });

			await user.clear(nameInput());
			await user.type(nameInput(), 'Updated Account');
			await user.click(saveButton());

			const dialog = screen.getByRole('dialog');

			expect(dialog).toHaveFocus();

			fireEvent.keyDown(dialog, {
				key: 'Tab',
				shiftKey: true,
			});

			expect(dialog).toHaveFocus();

			resolveSave();
		});

		it('allows focus to move into the controls after a failed save', async () => {
			const user = userEvent.setup();

			const onSave = vi
				.fn()
				.mockRejectedValue(new Error('Unable to update account'));

			renderModal({ onSave });

			await user.clear(nameInput());
			await user.type(nameInput(), 'Updated Account');
			await user.click(saveButton());

			await screen.findByRole('alert');

			const dialog = screen.getByRole('dialog');

			expect(dialog).toHaveFocus();

			fireEvent.keyDown(dialog, { key: 'Tab' });

			expect(closeButton()).toHaveFocus();
		});

		it('displays an error when saving fails', async () => {
			const user = userEvent.setup();

			const onSave = vi
				.fn()
				.mockRejectedValue(new Error('Unable to update account'));

			renderModal({ onSave });

			await user.clear(nameInput());
			await user.type(nameInput(), 'Updated Account');
			await user.click(saveButton());

			expect(await screen.findByRole('alert')).toHaveTextContent(
				'Unable to update account',
			);
		});

		it('allows another save attempt after an error', async () => {
			const user = userEvent.setup();

			const onSave = vi
				.fn()
				.mockRejectedValueOnce(new Error('Update failed'))
				.mockResolvedValueOnce(undefined);

			renderModal({ onSave });

			await user.clear(nameInput());
			await user.type(nameInput(), 'Updated Account');
			await user.click(saveButton());

			expect(await screen.findByRole('alert')).toBeInTheDocument();

			await user.click(saveButton());

			await waitFor(() => {
				expect(onSave).toHaveBeenCalledTimes(2);
			});
		});
	});

	describe('Closing', () => {
		it('calls onClose after the Cancel close animation completes', async () => {
			const user = userEvent.setup();
			const onClose = vi.fn();

			renderModal({ onClose });

			const timelineCallsBeforeClose =
				mockTimelineOptions.mock.calls.length;

			await user.click(cancelButton());

			expect(mockTimelineOptions).toHaveBeenCalledTimes(
				timelineCallsBeforeClose + 1,
			);
			expect(mockAnimation.onComplete).toEqual(expect.any(Function));

			mockAnimation.onComplete?.();

			expect(onClose).toHaveBeenCalledTimes(1);
		});

		it('calls onClose after the Escape close animation completes', () => {
			const onClose = vi.fn();

			renderModal({ onClose });

			const timelineCallsBeforeClose =
				mockTimelineOptions.mock.calls.length;

			fireEvent.keyDown(document, { key: 'Escape' });

			expect(mockTimelineOptions).toHaveBeenCalledTimes(
				timelineCallsBeforeClose + 1,
			);
			expect(mockAnimation.onComplete).toEqual(expect.any(Function));

			mockAnimation.onComplete?.();

			expect(onClose).toHaveBeenCalledTimes(1);
		});

		it('does not close when Escape is pressed while saving', async () => {
			const user = userEvent.setup();
			const onClose = vi.fn();

			let resolveSave!: () => void;

			const onSave = vi.fn(
				() =>
					new Promise<void>((resolve) => {
						resolveSave = resolve;
					}),
			);

			renderModal({ onClose, onSave });

			await user.clear(nameInput());
			await user.type(nameInput(), 'Updated Account');
			await user.click(saveButton());

			const timelineCallsBeforeEscape =
				mockTimelineOptions.mock.calls.length;

			fireEvent.keyDown(document, { key: 'Escape' });

			expect(onClose).not.toHaveBeenCalled();
			expect(mockTimelineOptions).toHaveBeenCalledTimes(
				timelineCallsBeforeEscape,
			);

			resolveSave();
		});
	});

	describe('Body scroll', () => {
		it('locks body scrolling while the modal is mounted', () => {
			renderModal();

			expect(document.body.style.overflow).toBe('hidden');
		});

		it('restores body scrolling when the modal unmounts', () => {
			document.body.style.overflow = 'auto';

			const { unmount } = renderModal();

			expect(document.body.style.overflow).toBe('hidden');

			unmount();

			expect(document.body.style.overflow).toBe('auto');
		});
	});
});

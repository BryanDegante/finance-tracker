import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EmailAddress from '@/components/Profile/EmailAddress';

describe('EmailAddress', () => {
	const initialEmail = 'user@example.com';
	const mockOnSave = vi.fn().mockResolvedValue(undefined);

	beforeEach(() => {
		mockOnSave.mockReset();
		mockOnSave.mockResolvedValue(undefined);
	});

	const renderEmailAddress = () =>
		render(
			<EmailAddress emailAddress={initialEmail} onSave={mockOnSave} />,
		);

	describe('Rendering', () => {
		it('renders the Email Address heading and description', () => {
			renderEmailAddress();

			expect(
				screen.getByRole('heading', { name: 'Email Address' }),
			).toBeInTheDocument();

			expect(
				screen.getByText(
					'Manage the email address associated with your account.',
				),
			).toBeInTheDocument();
		});

		it('displays the initial email address', () => {
			renderEmailAddress();

			expect(screen.getByText(initialEmail)).toBeInTheDocument();
			expect(screen.getByText('Current email')).toBeInTheDocument();
		});

		it('starts in view mode', () => {
			renderEmailAddress();

			expect(
				screen.getByRole('button', { name: 'Edit' }),
			).toBeInTheDocument();
			expect(screen.queryByLabelText('Email')).not.toBeInTheDocument();
		});

		it('does not display the email input until Edit is clicked', () => {
			renderEmailAddress();

			expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
		});
	});

	describe('Editing', () => {
		it('opens edit mode when Edit is clicked', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			expect(screen.getByLabelText('Email')).toBeInTheDocument();
			expect(
				screen.getByRole('button', { name: 'Cancel' }),
			).toBeInTheDocument();
			expect(
				screen.getByRole('button', { name: 'Save Changes' }),
			).toBeInTheDocument();
		});

		it('populates the input with the current email', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			expect(screen.getByLabelText('Email')).toHaveValue(initialEmail);
		});

		it('updates the input when the user changes the email', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			const input = screen.getByLabelText('Email');

			await user.clear(input);
			await user.type(input, 'new@example.com');

			expect(input).toHaveValue('new@example.com');
		});

		it('restores the original email when Cancel is clicked', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			const input = screen.getByLabelText('Email');

			await user.clear(input);
			await user.type(input, 'new@example.com');

			await user.click(screen.getByRole('button', { name: 'Cancel' }));

			expect(screen.getByText(initialEmail)).toBeInTheDocument();
			expect(screen.queryByLabelText('Email')).not.toBeInTheDocument();
		});
	});

	describe('Validation', () => {
		it('displays an error when saving an empty email', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));
			await user.clear(screen.getByLabelText('Email'));
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(screen.getByRole('alert')).toHaveTextContent(
				'Email address is required.',
			);

			expect(mockOnSave).not.toHaveBeenCalled();
		});

		it('displays an error when saving an invalid email', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			const input = screen.getByLabelText('Email');

			await user.clear(input);
			await user.type(input, 'invalid-email');
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(screen.getByRole('alert')).toHaveTextContent(
				'Please enter a valid email address.',
			);

			expect(mockOnSave).not.toHaveBeenCalled();
		});

		it('marks the input as invalid when validation fails', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));
			await user.clear(screen.getByLabelText('Email'));
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(screen.getByLabelText('Email')).toHaveAttribute(
				'aria-invalid',
				'true',
			);
		});

		it('associates the validation error with the input', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));
			await user.clear(screen.getByLabelText('Email'));
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(screen.getByLabelText('Email')).toHaveAttribute(
				'aria-describedby',
				'email-error',
			);
		});

		it('clears the validation error when the user changes the input', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));
			await user.clear(screen.getByLabelText('Email'));
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(screen.getByRole('alert')).toBeInTheDocument();

			await user.type(screen.getByLabelText('Email'), 'new@example.com');

			expect(screen.queryByRole('alert')).not.toBeInTheDocument();
		});

		it('rejects an email longer than 254 characters', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			const input = screen.getByLabelText('Email');
			const longEmail = `${'a'.repeat(245)}@example.com`;

			// Set the value directly to bypass the browser's maxLength restriction.
			fireEvent.change(input, {
				target: { value: longEmail },
			});

			expect(input).toHaveValue(longEmail);

			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(screen.getByRole('alert')).toHaveTextContent(
				'Email address is too long.',
			);

			expect(mockOnSave).not.toHaveBeenCalled();
		});

		it('does not call onSave when the email is unchanged', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(mockOnSave).not.toHaveBeenCalled();
			expect(screen.getByText(initialEmail)).toBeInTheDocument();
		});

		it('treats email addresses as unchanged regardless of letter casing', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			const input = screen.getByLabelText('Email');

			await user.clear(input);
			await user.type(input, 'USER@EXAMPLE.COM');
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(mockOnSave).not.toHaveBeenCalled();
		});

		it('clears validation errors when Cancel is clicked', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));
			await user.clear(screen.getByLabelText('Email'));
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(screen.getByRole('alert')).toBeInTheDocument();

			await user.click(screen.getByRole('button', { name: 'Cancel' }));

			expect(screen.queryByRole('alert')).not.toBeInTheDocument();
		});
	});

	describe('Saving', () => {
		it('trims a valid email before calling onSave', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			const input = screen.getByLabelText('Email');

			await user.clear(input);
			await user.type(input, '  new@example.com  ');
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(mockOnSave).toHaveBeenCalledWith('new@example.com');
		});

		it('displays a confirmation message after a successful save', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			const input = screen.getByLabelText('Email');

			await user.clear(input);
			await user.type(input, 'new@example.com');
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(await screen.findByRole('status')).toHaveTextContent(
				'Check your inbox to confirm your new email address.',
			);
		});

		it('exits edit mode and keeps displaying the original email after a successful save', async () => {
			const user = userEvent.setup();

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			const input = screen.getByLabelText('Email');

			await user.clear(input);
			await user.type(input, 'new@example.com');
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(await screen.findByRole('status')).toBeInTheDocument();

			expect(screen.getByText(initialEmail)).toBeInTheDocument();
			expect(screen.queryByLabelText('Email')).not.toBeInTheDocument();
			expect(
				screen.getByRole('button', { name: 'Edit' }),
			).toBeInTheDocument();
		});

		it('displays the error returned by onSave and stays in edit mode', async () => {
			const user = userEvent.setup();

			mockOnSave.mockRejectedValueOnce(
				new Error('Unable to update your email. Please try again.'),
			);

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			const input = screen.getByLabelText('Email');

			await user.clear(input);
			await user.type(input, 'new@example.com');
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(await screen.findByRole('alert')).toHaveTextContent(
				'Unable to update your email. Please try again.',
			);

			expect(screen.getByLabelText('Email')).toHaveValue(
				'new@example.com',
			);
		});

		it('displays a fallback error when onSave rejects with a non-Error value', async () => {
			const user = userEvent.setup();

			mockOnSave.mockRejectedValueOnce('Unexpected failure');

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			const input = screen.getByLabelText('Email');

			await user.clear(input);
			await user.type(input, 'new@example.com');
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(await screen.findByRole('alert')).toHaveTextContent(
				'Unable to update your email. Please try again.',
			);
		});

		it('does not show a confirmation message when onSave fails', async () => {
			const user = userEvent.setup();

			mockOnSave.mockRejectedValueOnce(new Error('Update failed.'));

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			const input = screen.getByLabelText('Email');

			await user.clear(input);
			await user.type(input, 'new@example.com');
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(await screen.findByRole('alert')).toHaveTextContent(
				'Update failed.',
			);

			expect(
				screen.queryByText(
					'Check your inbox to confirm your new email address.',
				),
			).not.toBeInTheDocument();
		});

		it('disables controls while saving', async () => {
			const user = userEvent.setup();

			let resolveSave!: () => void;

			mockOnSave.mockImplementationOnce(
				() =>
					new Promise<void>((resolve) => {
						resolveSave = resolve;
					}),
			);

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			const input = screen.getByLabelText('Email');

			await user.clear(input);
			await user.type(input, 'new@example.com');
			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(
				screen.getByRole('button', { name: /saving/i }),
			).toBeDisabled();
			expect(input).toBeDisabled();
			expect(
				screen.getByRole('button', { name: 'Cancel' }),
			).toBeDisabled();

			resolveSave();

			expect(await screen.findByRole('status')).toHaveTextContent(
				'Check your inbox to confirm your new email address.',
			);
		});

		it('does not allow repeated submissions while saving', async () => {
			const user = userEvent.setup();

			let resolveSave!: () => void;

			mockOnSave.mockImplementationOnce(
				() =>
					new Promise<void>((resolve) => {
						resolveSave = resolve;
					}),
			);

			renderEmailAddress();

			await user.click(screen.getByRole('button', { name: 'Edit' }));

			const input = screen.getByLabelText('Email');

			await user.clear(input);
			await user.type(input, 'new@example.com');

			await user.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(mockOnSave).toHaveBeenCalledTimes(1);
			expect(
				screen.getByRole('button', { name: /saving/i }),
			).toBeDisabled();

			resolveSave();

			await screen.findByRole('status');

			expect(mockOnSave).toHaveBeenCalledTimes(1);
		});
	});
});

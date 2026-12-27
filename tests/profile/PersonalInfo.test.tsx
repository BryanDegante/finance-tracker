import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import PersonalInfo from '@/components/Profile/PersonalInfo';

describe('PersonalInfo', () => {
	const mockOnSave = vi.fn().mockResolvedValue(undefined);

	const defaultProps = {
		fullName: 'Bryan Degante',
		displayName: 'Bryan',
		onSave: mockOnSave,
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('Rendering', () => {
		it('displays the profile information passed through props', () => {
			render(<PersonalInfo {...defaultProps} />);

			expect(screen.getByText('Bryan Degante')).toBeInTheDocument();
			expect(screen.getByText('Bryan')).toBeInTheDocument();
			expect(
				screen.getByText('Personal Information'),
			).toBeInTheDocument();
			expect(screen.getByText('View mode')).toBeInTheDocument();
		});

		it('starts in view mode', () => {
			render(<PersonalInfo {...defaultProps} />);

			expect(
				screen.getByRole('button', { name: 'Edit' }),
			).toBeInTheDocument();
			expect(
				screen.queryByLabelText('Full Name'),
			).not.toBeInTheDocument();
		});

		it('updates displayed values when props change outside edit mode', async () => {
			const { rerender } = render(<PersonalInfo {...defaultProps} />);

			rerender(
				<PersonalInfo
					{...defaultProps}
					fullName="Updated Name"
					displayName="Updated Display"
				/>,
			);

			await waitFor(() => {
				expect(screen.getByText('Updated Name')).toBeInTheDocument();
				expect(screen.getByText('Updated Display')).toBeInTheDocument();
			});
		});
	});

	describe('Editing', () => {
		it('enters edit mode when Edit is clicked', () => {
			render(<PersonalInfo {...defaultProps} />);

			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

			expect(screen.getByText('Edit mode')).toBeInTheDocument();
			expect(screen.getByLabelText('Full Name')).toHaveValue(
				'Bryan Degante',
			);
			expect(screen.getByLabelText('Display Name')).toHaveValue('Bryan');
		});

		it('allows the user to update both names', () => {
			render(<PersonalInfo {...defaultProps} />);

			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

			fireEvent.change(screen.getByLabelText('Full Name'), {
				target: { value: 'New Full Name' },
			});

			fireEvent.change(screen.getByLabelText('Display Name'), {
				target: { value: 'New Display Name' },
			});

			expect(screen.getByLabelText('Full Name')).toHaveValue(
				'New Full Name',
			);
			expect(screen.getByLabelText('Display Name')).toHaveValue(
				'New Display Name',
			);
		});

		it('restores the original values when Cancel is clicked', () => {
			render(<PersonalInfo {...defaultProps} />);

			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

			fireEvent.change(screen.getByLabelText('Full Name'), {
				target: { value: 'Changed Name' },
			});

			fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

			expect(screen.getByText('Bryan Degante')).toBeInTheDocument();
			expect(screen.getByText('View mode')).toBeInTheDocument();
		});
	});

	describe('Validation', () => {
		it('displays an error when full name is empty', () => {
			render(<PersonalInfo {...defaultProps} />);

			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

			fireEvent.change(screen.getByLabelText('Full Name'), {
				target: { value: '   ' },
			});

			fireEvent.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(screen.getByRole('alert')).toHaveTextContent(
				'Full name is required.',
			);

			expect(mockOnSave).not.toHaveBeenCalled();
			expect(screen.getByText('Edit mode')).toBeInTheDocument();
		});

		it('rejects a full name longer than 60 characters', () => {
			render(<PersonalInfo {...defaultProps} />);

			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

			fireEvent.change(screen.getByLabelText('Full Name'), {
				target: { value: 'A'.repeat(61) },
			});

			fireEvent.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(screen.getByRole('alert')).toHaveTextContent(
				'Full name must be 60 characters or fewer.',
			);

			expect(mockOnSave).not.toHaveBeenCalled();
		});

		it('rejects a display name longer than 60 characters', () => {
			render(<PersonalInfo {...defaultProps} />);

			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

			fireEvent.change(screen.getByLabelText('Display Name'), {
				target: { value: 'A'.repeat(61) },
			});

			fireEvent.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(screen.getByRole('alert')).toHaveTextContent(
				'Display name must be 60 characters or fewer.',
			);

			expect(mockOnSave).not.toHaveBeenCalled();
		});

		it('allows an empty display name', async () => {
			render(<PersonalInfo {...defaultProps} />);

			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

			fireEvent.change(screen.getByLabelText('Display Name'), {
				target: { value: '' },
			});

			fireEvent.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			await waitFor(() => {
				expect(mockOnSave).toHaveBeenCalledWith({
					fullName: 'Bryan Degante',
					displayName: '',
				});
			});
		});

		it('clears the validation error when the user changes an input', () => {
			render(<PersonalInfo {...defaultProps} />);

			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

			fireEvent.change(screen.getByLabelText('Full Name'), {
				target: { value: '' },
			});

			fireEvent.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(screen.getByRole('alert')).toBeInTheDocument();

			fireEvent.change(screen.getByLabelText('Full Name'), {
				target: { value: 'Bryan Degante' },
			});

			expect(screen.queryByRole('alert')).not.toBeInTheDocument();
		});

		it('shows an error when saving is unavailable', () => {
			render(
				<PersonalInfo fullName="Bryan Degante" displayName="Bryan" />,
			);

			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
			fireEvent.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(screen.getByRole('alert')).toHaveTextContent(
				'Saving is currently unavailable. Please try again later.',
			);
		});
	});

	describe('Saving', () => {
		it('trims whitespace before passing values to onSave', async () => {
			render(<PersonalInfo {...defaultProps} />);

			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

			fireEvent.change(screen.getByLabelText('Full Name'), {
				target: { value: '  Bryan Degante  ' },
			});

			fireEvent.change(screen.getByLabelText('Display Name'), {
				target: { value: '  Bryan  ' },
			});

			fireEvent.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			await waitFor(() => {
				expect(mockOnSave).toHaveBeenCalledWith({
					fullName: 'Bryan Degante',
					displayName: 'Bryan',
				});
			});
		});

		it('exits edit mode after a successful save', async () => {
			const { rerender } = render(<PersonalInfo {...defaultProps} />);

			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

			fireEvent.change(screen.getByLabelText('Full Name'), {
				target: { value: 'Updated Name' },
			});

			fireEvent.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			await waitFor(() => {
				expect(mockOnSave).toHaveBeenCalledWith({
					fullName: 'Updated Name',
					displayName: 'Bryan',
				});
			});

			// Simulate the server returning the successfully saved values.
			rerender(
				<PersonalInfo
					{...defaultProps}
					fullName="Updated Name"
					displayName="Bryan"
				/>,
			);

			await waitFor(() => {
				expect(screen.getByText('Updated Name')).toBeInTheDocument();
				expect(screen.getByText('View mode')).toBeInTheDocument();
			});

			expect(
				screen.queryByLabelText('Full Name'),
			).not.toBeInTheDocument();
		});

		it('allows saving again after the display name is cleared and becomes null', async () => {
			const { rerender } = render(<PersonalInfo {...defaultProps} />);

			// First save: clear the display name.
			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

			fireEvent.change(screen.getByLabelText('Display Name'), {
				target: { value: '' },
			});

			fireEvent.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			await waitFor(() => {
				expect(mockOnSave).toHaveBeenCalledWith({
					fullName: 'Bryan Degante',
					displayName: '',
				});

				expect(screen.getByText('View mode')).toBeInTheDocument();
			});

			// Simulate the server returning null after the display name is cleared.
			rerender(<PersonalInfo {...defaultProps} displayName={null} />);

			// Second save: the component must handle null safely.
			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

			expect(screen.getByLabelText('Display Name')).toHaveValue('');

			fireEvent.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			await waitFor(() => {
				expect(mockOnSave).toHaveBeenCalledTimes(2);

				expect(mockOnSave).toHaveBeenLastCalledWith({
					fullName: 'Bryan Degante',
					displayName: '',
				});

				expect(screen.getByText('View mode')).toBeInTheDocument();
			});
		});

		it('displays an error and stays in edit mode when saving fails', async () => {
			mockOnSave.mockRejectedValueOnce(new Error('Database error'));

			render(<PersonalInfo {...defaultProps} />);

			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

			fireEvent.change(screen.getByLabelText('Full Name'), {
				target: { value: 'Updated Name' },
			});

			fireEvent.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(await screen.findByRole('alert')).toHaveTextContent(
				'Unable to save your changes. Please try again.',
			);

			expect(screen.getByText('Edit mode')).toBeInTheDocument();
			expect(screen.getByLabelText('Full Name')).toHaveValue(
				'Updated Name',
			);
		});

		it('disables controls while saving', async () => {
			let resolveSave!: () => void;

			const pendingSave = new Promise<void>((resolve) => {
				resolveSave = resolve;
			});

			mockOnSave.mockReturnValueOnce(pendingSave);

			render(<PersonalInfo {...defaultProps} />);

			fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
			fireEvent.click(
				screen.getByRole('button', { name: 'Save Changes' }),
			);

			expect(
				screen.getByRole('button', { name: 'Saving...' }),
			).toBeDisabled();
			expect(
				screen.getByRole('button', { name: 'Cancel' }),
			).toBeDisabled();
			expect(screen.getByLabelText('Full Name')).toBeDisabled();

			expect(screen.getByRole('status')).toHaveTextContent(
				'Saving your profile...',
			);

			resolveSave();

			await waitFor(() => {
				expect(screen.getByText('View mode')).toBeInTheDocument();
			});
		});
	});
});

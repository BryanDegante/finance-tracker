import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import AccountButton from '@/components/Accounts/AccountButton';

afterEach(() => {
	cleanup();
});

describe('AccountButton', () => {
	it('renders with the default accessible label', () => {
		render(<AccountButton onClick={vi.fn()} />);

		expect(
			screen.getByRole('button', { name: /add account/i }),
		).toBeInTheDocument();
	});

	it('uses a custom accessible label when provided', () => {
		render(
			<AccountButton
				onClick={vi.fn()}
				ariaLabel="Add another checking account"
			/>,
		);

		expect(
			screen.getByRole('button', {
				name: /add another checking account/i,
			}),
		).toBeInTheDocument();
	});

	it('calls onClick when clicked', () => {
		const onClick = vi.fn();

		render(<AccountButton onClick={onClick} />);

		fireEvent.click(screen.getByRole('button', { name: /add account/i }));

		expect(onClick).toHaveBeenCalledOnce();
	});

	it('does not call onClick when disabled', () => {
		const onClick = vi.fn();

		render(<AccountButton onClick={onClick} disabled />);

		const button = screen.getByRole('button', {
			name: /add account/i,
		});

		expect(button).toBeDisabled();

		fireEvent.click(button);

		expect(onClick).not.toHaveBeenCalled();
	});

	it('uses the accessible label as its title', () => {
		render(
			<AccountButton onClick={vi.fn()} ariaLabel="Add savings account" />,
		);

		expect(
			screen.getByRole('button', { name: /add savings account/i }),
		).toHaveAttribute('title', 'Add savings account');
	});
});

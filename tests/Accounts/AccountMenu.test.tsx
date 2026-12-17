import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import AccountMenu from '@/components/Accounts/AccountMenu';

afterEach(() => {
	cleanup();
});

describe('AccountMenu', () => {
	it('opens the menu when the trigger is clicked', () => {
		render(<AccountMenu isMain={false} />);

		fireEvent.click(
			screen.getByRole('button', { name: /account options/i }),
		);

		expect(
			screen.getByRole('button', { name: /remove account/i }),
		).toBeInTheDocument();
	});

	it('closes the menu when the trigger is clicked again', () => {
		render(<AccountMenu isMain={false} />);

		const trigger = screen.getByRole('button', {
			name: /account options/i,
		});

		fireEvent.click(trigger);

		expect(
			screen.getByRole('button', { name: /remove account/i }),
		).toBeInTheDocument();

		fireEvent.click(trigger);

		expect(
			screen.queryByRole('button', { name: /remove account/i }),
		).not.toBeInTheDocument();
	});

	it('requires confirmation before calling the remove callback', () => {
		const onRemoveClick = vi.fn();

		render(<AccountMenu isMain={false} onRemoveClick={onRemoveClick} />);

		fireEvent.click(
			screen.getByRole('button', { name: /account options/i }),
		);

		fireEvent.click(
			screen.getByRole('button', { name: /remove account/i }),
		);

		expect(
			screen.getByRole('button', { name: /confirm removal/i }),
		).toBeInTheDocument();

		expect(onRemoveClick).not.toHaveBeenCalled();

		fireEvent.click(
			screen.getByRole('button', { name: /confirm removal/i }),
		);

		expect(onRemoveClick).toHaveBeenCalledOnce();

		expect(
			screen.queryByRole('button', { name: /confirm removal/i }),
		).not.toBeInTheDocument();
	});

	it('cancels removal confirmation', () => {
		const onRemoveClick = vi.fn();

		render(<AccountMenu isMain={false} onRemoveClick={onRemoveClick} />);

		fireEvent.click(
			screen.getByRole('button', { name: /account options/i }),
		);

		fireEvent.click(
			screen.getByRole('button', { name: /remove account/i }),
		);

		expect(
			screen.getByRole('button', { name: /confirm removal/i }),
		).toBeInTheDocument();

		fireEvent.click(screen.getByRole('button', { name: /cancel/i }));

		expect(
			screen.getByRole('button', { name: /remove account/i }),
		).toBeInTheDocument();

		expect(
			screen.queryByRole('button', { name: /confirm removal/i }),
		).not.toBeInTheDocument();

		expect(onRemoveClick).not.toHaveBeenCalled();
	});

	it('closes the menu when clicking outside', () => {
		render(<AccountMenu isMain={false} />);

		fireEvent.click(
			screen.getByRole('button', { name: /account options/i }),
		);

		expect(
			screen.getByRole('button', { name: /remove account/i }),
		).toBeInTheDocument();

		fireEvent.pointerDown(document.body);

		expect(
			screen.queryByRole('button', { name: /remove account/i }),
		).not.toBeInTheDocument();
	});

	it('closes on Escape and restores focus to the trigger', () => {
		render(<AccountMenu isMain={false} />);

		const trigger = screen.getByRole('button', {
			name: /account options/i,
		});

		fireEvent.click(trigger);

		expect(
			screen.getByRole('button', { name: /remove account/i }),
		).toBeInTheDocument();

		fireEvent.keyDown(document, { key: 'Escape' });

		expect(
			screen.queryByRole('button', { name: /remove account/i }),
		).not.toBeInTheDocument();

		expect(trigger).toHaveFocus();
	});

	it('does not show the remove option for the Main Account', () => {
		render(<AccountMenu isMain={true} />);

		fireEvent.click(
			screen.getByRole('button', { name: /account options/i }),
		);

		expect(
			screen.getByRole('button', { name: /edit account/i }),
		).toBeInTheDocument();

		expect(
			screen.queryByRole('button', { name: /remove account/i }),
		).not.toBeInTheDocument();
	});
});

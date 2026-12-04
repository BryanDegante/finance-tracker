import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import AccountMenu from '@/components/Accounts/AccountMenu';

afterEach(() => {
	cleanup();
});

describe('AccountMenu', () => {
	it('opens the menu when the trigger is clicked', () => {
		render(<AccountMenu />);

		fireEvent.click(
			screen.getByRole('button', { name: /account options/i }),
		);

		expect(
			screen.getByRole('button', { name: /remove account/i }),
		).toBeInTheDocument();
	});

	it('closes the menu when the trigger is clicked again', () => {
		render(<AccountMenu />);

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

	it('requires confirmation before calling the delete callback', () => {
		const onDeleteClick = vi.fn();

		render(<AccountMenu onDeleteClick={onDeleteClick} />);

		fireEvent.click(
			screen.getByRole('button', { name: /account options/i }),
		);

		fireEvent.click(
			screen.getByRole('button', { name: /remove account/i }),
		);

		expect(
			screen.getByRole('button', { name: /confirm deletion/i }),
		).toBeInTheDocument();

		expect(onDeleteClick).not.toHaveBeenCalled();

		fireEvent.click(
			screen.getByRole('button', { name: /confirm deletion/i }),
		);

		expect(onDeleteClick).toHaveBeenCalledOnce();

		expect(
			screen.queryByRole('button', { name: /confirm deletion/i }),
		).not.toBeInTheDocument();
	});

	it('cancels deletion confirmation', () => {
		const onDeleteClick = vi.fn();

		render(<AccountMenu onDeleteClick={onDeleteClick} />);

		fireEvent.click(
			screen.getByRole('button', { name: /account options/i }),
		);

		fireEvent.click(
			screen.getByRole('button', { name: /remove account/i }),
		);

		expect(
			screen.getByRole('button', { name: /confirm deletion/i }),
		).toBeInTheDocument();

		fireEvent.click(screen.getByRole('button', { name: /cancel/i }));

		expect(
			screen.getByRole('button', { name: /remove account/i }),
		).toBeInTheDocument();

		expect(
			screen.queryByRole('button', { name: /confirm deletion/i }),
		).not.toBeInTheDocument();

		expect(onDeleteClick).not.toHaveBeenCalled();
	});

	it('closes the menu when clicking outside', () => {
		render(<AccountMenu />);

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
		render(<AccountMenu />);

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
});

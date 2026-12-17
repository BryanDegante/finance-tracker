'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AccountMenu from './AccountMenu';
import EditAccountModal from './EditAccountModal';
import { updateAccount, removeAccount } from '@/app/actions/accounts';

type AccountActionsProps = {
	id: string;
	name: string;
	type: 'checking' | 'savings';
	isMain: boolean;
};

export default function AccountActions({
	id,
	name,
	type,
	isMain,
}: AccountActionsProps) {
	const router = useRouter();

	const [isEditModalOpen, setIsEditModalOpen] = useState(false);
	const [removeError, setRemoveError] = useState('');

	function handleEditClick() {
		setIsEditModalOpen(true);
	}

	async function handleDeleteClick() {
		setRemoveError('');

		try {
			const result = await removeAccount({ id });

			if (!result.success) {
				setRemoveError(result.error);
				return;
			}

			router.refresh();
		} catch {
			setRemoveError('Unable to remove your account. Please try again.');
		}
	}

	return (
		<>
			<AccountMenu
				isMain={isMain}
				onEditClick={handleEditClick}
				onRemoveClick={handleDeleteClick}
			/>

			{removeError && (
				<p role="alert" className="mt-2 text-sm text-red-600">
					{removeError}
				</p>
			)}

			{isEditModalOpen && (
				<EditAccountModal
					initialName={name}
					initialType={type}
					onClose={() => setIsEditModalOpen(false)}
					onSave={async (updated) => {
						const result = await updateAccount({
							id,
							...updated,
						});

						if (!result.success) {
							throw new Error(result.error);
						}
					}}
				/>
			)}
		</>
	);
}

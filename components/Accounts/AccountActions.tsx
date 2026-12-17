'use client';

import { useState } from 'react';
import AccountMenu from './AccountMenu';
import EditAccountModal from './EditAccountModal';

type AccountActionsProps = {
	id: string;
	name: string;
	type: 'checking' | 'savings';
};

export default function AccountActions({
	id,
	name,
	type,
}: AccountActionsProps) {
	const [isEditModalOpen, setIsEditModalOpen] = useState(false);

	function handleEditClick() {
		setIsEditModalOpen(true);
	}

	function handleDeleteClick() {
		// We'll connect account deletion later.
	}

	return (
		<>
			<AccountMenu
				onEditClick={handleEditClick}
				onDeleteClick={handleDeleteClick}
			/>

			{isEditModalOpen && (
				<EditAccountModal
					initialName={name}
					initialType={type}
					onClose={() => setIsEditModalOpen(false)}
					onSave={(updated) => {
						console.log(id, updated);
					}}
				/>
			)}
		</>
	);
}

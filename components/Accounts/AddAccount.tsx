'use client';

import { useState } from 'react';
import AccountButton from './AccountButton';
import AccountModal from './AccountModal';

export default function AddAccount() {
	const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

	return (
		<div>
			<div className="flex w-full justify-center pt-4">
				<AccountButton onClick={() => setIsAccountModalOpen(true)} />
			</div>
			{isAccountModalOpen && (
				<AccountModal onClose={() => setIsAccountModalOpen(false)} />
			)}
		</div>
	);
}

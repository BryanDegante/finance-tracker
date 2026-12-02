'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AccountButton from './AccountButton';
import AccountModal from './AccountModal';

type AddAccountProps = {
	remainingAccounts: number;
};

export default function AddAccount({ remainingAccounts }: AddAccountProps) {
	const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
	const router = useRouter();

	const canAddAccount = remainingAccounts > 0;

	function handleSuccess() {
		setIsAccountModalOpen(false);
		router.refresh();
	}

	return (
		<div>
			<div className="flex w-full justify-center pt-4">
				<AccountButton
					onClick={() => setIsAccountModalOpen(true)}
					disabled={!canAddAccount}
				/>
			</div>

			{!canAddAccount && (
				<p className="mt-2 text-center text-sm text-text-muted">
					You've reached the maximum of 5 accounts.
				</p>
			)}

			{isAccountModalOpen && canAddAccount && (
				<AccountModal
					onClose={() => setIsAccountModalOpen(false)}
					onSuccess={handleSuccess}
				/>
			)}
		</div>
	);
}

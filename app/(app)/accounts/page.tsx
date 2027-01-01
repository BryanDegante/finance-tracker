import AccountCard from '@/components/Accounts/AccountCard';
import AddAccount from '@/components/Accounts/AddAccount';
import { getAuthenticatedUser } from '@/utils/supabase/getAuthenticatedUser';

const MAX_ACCOUNTS = 5;

export default async function Accounts() {
	const { supabase, user, profile } = await getAuthenticatedUser();

	const { data: accounts, error: accountsError } = await supabase
		.from('accounts')
		.select('id, name, account_type, actual_balance, is_main')
		.eq('user_id', user.id)
		.order('created_at', { ascending: true });

	if (accountsError) {
		throw new Error('Unable to load your accounts.');
	}

	const allAccounts = accounts ?? [];

	const currencyFormatter = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: profile.currency_code ?? 'USD',
	});

	const totalBalance = allAccounts.reduce(
		(total, account) => total + Number(account.actual_balance),
		0,
	);

	const checkingAccounts = allAccounts.filter(
		(account) => account.account_type === 'checking',
	);

	const savingsAccounts = allAccounts.filter(
		(account) => account.account_type === 'savings',
	);

	const remainingAccounts = Math.max(0, MAX_ACCOUNTS - allAccounts.length);

	return (
		<main className="min-h-screen p-4 sm:p-6">
			<div className="max-w-7xl w-full mx-auto">
				<h1 className="font-nunito-titles text-2xl font-bold text-text-primary">
					My Accounts
				</h1>

				<p className="mt-1 text-sm text-text-secondary">
					Manage your checking and savings accounts in one place.
				</p>

				{/* Main Accounts Container */}
				<div className="mt-6 rounded-cozy bg-card border border-border shadow-cozy p-4 sm:p-6">
					{/* Total Balance Summary */}
					<section className="rounded-cozy-sm bg-card-muted border border-border p-4 sm:p-5">
						<p className="text-sm text-text-secondary">
							Total Balance
						</p>

						<p className="mt-2 text-2xl sm:text-3xl font-bold text-text-primary">
							{currencyFormatter.format(totalBalance)}
						</p>

						<p className="mt-1 text-sm text-text-muted">
							Across {allAccounts.length}{' '}
							{allAccounts.length === 1 ? 'account' : 'accounts'}
						</p>
					</section>

					<div className="my-6 border-t border-border" />

					{/* Checking Accounts */}
					<section className="mt-6 space-y-3">
						<h2 className="font-nunito-titles text-lg font-bold text-text-primary">
							Checking Accounts
						</h2>

						{checkingAccounts.length > 0 ? (
							checkingAccounts.map((account) => (
								<AccountCard
									id={account.id}
									name={account.name}
									isMain={account.is_main}
									accountBalance={Number(
										account.actual_balance,
									)}
									currencyFormatter={currencyFormatter}
									key={account.id}
									type={account.account_type}
								/>
							))
						) : (
							<p className="text-sm text-text-secondary p-2">
								No checking accounts found.
							</p>
						)}
					</section>

					<div className="my-6 border-t border-border" />

					{/* Savings Accounts */}
					<section className="space-y-3">
						<h2 className="font-nunito-titles text-lg font-bold text-text-primary">
							Savings Accounts
						</h2>

						{savingsAccounts.length > 0 ? (
							savingsAccounts.map((account) => (
								<AccountCard
									id={account.id}
									name={account.name}
									accountBalance={Number(
										account.actual_balance,
									)}
									currencyFormatter={currencyFormatter}
									key={account.id}
									isMain={account.is_main}
									type={account.account_type}
								/>
							))
						) : (
							<p className="text-sm text-text-secondary p-2">
								No savings accounts found.
							</p>
						)}
					</section>

					{/* Add Account and Remaining Slots */}
					<div className="mt-6 border-t border-border pt-5">
						<div className="flex flex-col items-center justify-center gap-2 sm:gap-3">
							<AddAccount remainingAccounts={remainingAccounts} />

							<p className="text-sm text-text-muted">
								{remainingAccounts} of {MAX_ACCOUNTS} account
								slots remaining
							</p>
						</div>
					</div>
				</div>
			</div>
		</main>
	);
}

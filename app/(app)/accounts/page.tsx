import AccountCard from '@/components/Accounts/AccountCard';
import AddAccount from '@/components/Accounts/AddAccount';
import { getAuthenticatedUser } from '@/utils/supabase/getAuthenticatedUser';

export default async function Accounts() {
	const { supabase, user, profile } = await getAuthenticatedUser();

	const { data: accounts, error: accountsError } = await supabase
		.from('accounts')
		.select('id, name, account_type, initial_balance')
		.eq('user_id', user.id)
		.order('created_at', { ascending: true });

	if (accountsError) {
		throw new Error('Unable to load your accounts.');
	}

	const currencyFormatter = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: profile.currency_code ?? 'USD',
	});

	const totalBalance = (accounts ?? []).reduce(
		(total, account) => total + Number(account.initial_balance),
		0,
	);



	return (
		<main className="min-h-screen p-4 sm:p-6">
			<div className="max-w-7xl w-full mx-auto">
				<h1 className="font-nunito-titles text-2xl font-bold text-text-primary">
					My Accounts
				</h1>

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
							Across {accounts?.length ?? 0}{' '}
							{accounts?.length === 1 ? 'account' : 'accounts'}
						</p>
					</section>

					{/* Account List */}
					<section className="mt-4 sm:mt-5 space-y-3">
						{accounts && accounts.length > 0 ? (
							accounts.map((account) => (
								<AccountCard
									name={account.name}
									initialBalance={Number(
										account.initial_balance,
									)}
									currencyFormatter={currencyFormatter}
									key={account.id}
									type={account.account_type}
								/>
							))
						) : (
							<p className="text-sm text-text-secondary p-2">
								No accounts found.
							</p>
						)}
						<AddAccount />
						
					</section>
				</div>
			</div>
		</main>
	);
}

import Skeleton from '@/components/UI/Skeleton/Skeleton';

export default function AccountsLoading() {
	return (
		<main className="min-h-screen p-4 sm:p-6">
			<div className="max-w-7xl w-full mx-auto">
				{/* Page Heading */}
				<Skeleton className="h-8 w-40 rounded-cozy-sm" />

				<Skeleton className="mt-2 h-4 w-72 max-w-full rounded-cozy-sm" />

				{/* Main Accounts Container */}
				<div className="mt-6 rounded-cozy bg-card border border-border shadow-cozy p-4 sm:p-6">
					{/* Total Balance Summary */}
					<section className="rounded-cozy-sm bg-card-muted border border-border p-4 sm:p-5">
						<Skeleton className="h-4 w-28 rounded-cozy-sm" />

						<Skeleton className="mt-3 h-9 w-48 rounded-cozy-sm" />

						<Skeleton className="mt-2 h-4 w-36 rounded-cozy-sm" />
					</section>

					<div className="my-6 border-t border-border" />

					{/* Checking Accounts */}
					<section className="mt-6 space-y-3">
						<Skeleton className="h-6 w-44 rounded-cozy-sm" />

							<div
								className="rounded-cozy-sm bg-card-muted border border-border p-4 sm:p-5"
							>
								<div className="flex items-center justify-between gap-4">
									<Skeleton className="h-5 w-36 rounded-cozy-sm" />
									<Skeleton className="h-8 w-8 rounded-full" />
								</div>

								<Skeleton className="mt-4 h-7 w-40 rounded-cozy-sm" />
							</div>
					</section>

					<div className="my-6 border-t border-border" />

					{/* Savings Accounts */}
					<section className="space-y-3">
						<Skeleton className="h-6 w-40 rounded-cozy-sm" />

						<div className="rounded-cozy-sm bg-card-muted border border-border p-4 sm:p-5">
							<div className="flex items-center justify-between gap-4">
								<Skeleton className="h-5 w-36 rounded-cozy-sm" />
								<Skeleton className="h-8 w-8 rounded-full" />
							</div>

							<Skeleton className="mt-4 h-7 w-40 rounded-cozy-sm" />
						</div>
					</section>

					{/* Add Account and Remaining Slots */}
					<div className="mt-6 border-t border-border pt-5">
						<div className="flex flex-col items-center justify-center gap-3">
							<Skeleton className="h-11 w-36 rounded-cozy-sm" />

							<Skeleton className="h-4 w-48 rounded-cozy-sm" />
						</div>
					</div>
				</div>
			</div>
		</main>
	);
}

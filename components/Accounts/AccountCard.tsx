import { CiMoneyCheck1 } from 'react-icons/ci';
import { MdOutlineSavings } from 'react-icons/md';

type AccountCardProps = {
	type: 'checking' | 'savings';
	name: string;
	initialBalance: number;
	currencyFormatter: Intl.NumberFormat;
};

export default function AccountCard({
	type,
	name,
	initialBalance,
	currencyFormatter,
}: AccountCardProps) {
	return (
		<div className="bg-card-muted rounded-cozy-sm flex border border-border p-4 sm:p-5 justify-between items-center gap-3">
			<div className="flex items-center min-w-0">
				{type === 'checking' ? (
					<CiMoneyCheck1
						size={26}
						className="shrink-0"
						aria-hidden="true"
					/>
				) : (
					<MdOutlineSavings
						size={26}
						className="shrink-0"
						aria-hidden="true"
					/>
				)}

				<div className="ml-3 sm:ml-4 min-w-0">
					<p className="font-semibold text-base sm:text-lg text-text-primary truncate">
						{name}
					</p>
					<p className="font-medium text-text-secondary text-sm sm:text-base capitalize">
						{type}
					</p>
				</div>
			</div>

			<p className="font-semibold text-text-primary text-base sm:text-xl whitespace-nowrap tabular-nums">
				{currencyFormatter.format(initialBalance)}
			</p>
		</div>
	);
}

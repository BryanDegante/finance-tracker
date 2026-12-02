import { FaPlus } from 'react-icons/fa6';

type AccountButtonProps = {
	onClick: () => void;
	ariaLabel?: string;
	disabled?: boolean;
};

export default function AccountButton({
	onClick,
	ariaLabel = 'Add account',
	disabled = false,
}: AccountButtonProps) {
	return (
		<button
			type="button"
			onClick={onClick}
			aria-label={ariaLabel}
			title={ariaLabel}
			disabled={disabled}
			className="
				group relative min-h-11 min-w-11 overflow-hidden
				cursor-pointer p-2.5 sm:p-3
				text-xl text-text-primary border border-secondary rounded-cozy-sm
				transition-all duration-200 ease-out
				enabled:hover:text-text-on-primary
				enabled:focus-visible:text-text-on-primary
				focus:outline-none
				focus-visible:ring-2 focus-visible:ring-primary
				focus-visible:ring-offset-2 focus-visible:ring-offset-card
				active:scale-95
				disabled:opacity-50 disabled:cursor-not-allowed
			"
		>
			{/* Center-outward fill layer */}
			<span
				aria-hidden="true"
				className="
					pointer-events-none absolute top-1/2 left-1/2
					h-14 w-14 rounded-full bg-secondary
					-translate-x-1/2 -translate-y-1/2 scale-0 opacity-0
					transition-all duration-300 ease-out
					group-enabled:hover:scale-[2.6]
					group-enabled:hover:opacity-100
					group-enabled:focus-visible:scale-[2.6]
					group-enabled:focus-visible:opacity-100
				"
			/>

			{/* Icon above the fill */}
			<span
				aria-hidden="true"
				className="
					relative z-10 flex items-center justify-center
					transition-transform duration-200 ease-out
					group-enabled:hover:scale-110
					group-enabled:focus-visible:scale-110
				"
			>
				<FaPlus />
			</span>
		</button>
	);
}

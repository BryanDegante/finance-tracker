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
		relative isolate min-h-11 min-w-11 overflow-hidden
		cursor-pointer p-2.5 sm:p-3
		text-xl text-text-primary border border-secondary rounded-cozy-sm
		transition-colors duration-200 ease-out
		before:content-[''] before:pointer-events-none before:-z-10
		before:absolute before:top-1/2 before:left-1/2
		before:h-14 before:w-14 before:rounded-full before:bg-secondary
		before:-translate-x-1/2 before:-translate-y-1/2 before:scale-0 before:opacity-0
		before:transition-[transform,opacity] before:duration-300 before:ease-out
		enabled:hover:text-text-on-primary
		enabled:hover:before:scale-[2.6] enabled:hover:before:opacity-100
		enabled:focus-visible:text-text-on-primary
		enabled:focus-visible:before:scale-[2.6] enabled:focus-visible:before:opacity-100
		enabled:active:scale-95
		focus:outline-none
		focus-visible:ring-2 focus-visible:ring-primary
		focus-visible:ring-offset-2 focus-visible:ring-offset-card
		disabled:opacity-50 disabled:cursor-not-allowed
	"
		>
			<span
				aria-hidden="true"
				className="
			flex items-center justify-center
			transition-transform duration-200 ease-out
			enabled:hover:scale-110
			enabled:focus-visible:scale-110
		"
			>
				<FaPlus />
			</span>
		</button>
	);
}

import Skeleton from "@/components/UI/Skeleton/Skeleton";

function ProfileCardSkeleton({
	children,
	className = '',
}: {
	children: React.ReactNode;
	className?: string;
}) {
	return (
		<section
			aria-hidden="true"
			className={`flex flex-col gap-5 rounded-cozy border border-border bg-card p-5 shadow-cozy sm:p-6 ${className}`}
		>
			{children}
		</section>
	);
}

export default function ProfileLoading() {
	return (
		<main
			aria-label="Loading profile"
			aria-busy="true"
			className="min-h-screen p-4 sm:p-6"
		>
			<div className="mx-auto w-full max-w-6xl">
				<Skeleton className="mb-6 h-8 w-28 rounded-cozy-sm" />

				{/* Personal Information */}
				<ProfileCardSkeleton className="my-6">
					<div className="flex flex-wrap items-center justify-between gap-3">
						<Skeleton className="h-7 w-52 rounded-cozy-sm" />
						<Skeleton className="h-6 w-20 rounded-full" />
					</div>

					<div className="flex flex-col gap-5">
						<div className="flex flex-col gap-2">
							<Skeleton className="h-4 w-24 rounded-cozy-sm" />
							<Skeleton className="h-11 w-full rounded-cozy-sm" />
						</div>

						<div className="flex flex-col gap-2">
							<Skeleton className="h-4 w-28 rounded-cozy-sm" />
							<Skeleton className="h-11 w-full rounded-cozy-sm" />
						</div>
					</div>

					<div className="flex justify-end pt-1">
						<Skeleton className="h-10 w-24 rounded-cozy-sm" />
					</div>
				</ProfileCardSkeleton>

				{/* Email Address */}
				<ProfileCardSkeleton className="mt-6">
					<div className="flex flex-wrap items-center justify-between gap-3">
						<div className="flex flex-col gap-2">
							<Skeleton className="h-7 w-40 rounded-cozy-sm" />
							<Skeleton className="h-4 w-64 max-w-full rounded-cozy-sm" />
						</div>

						<Skeleton className="h-10 w-20 rounded-cozy-sm" />
					</div>

					<div className="flex flex-col gap-2">
						<Skeleton className="h-4 w-24 rounded-cozy-sm" />
						<Skeleton className="h-5 w-56 max-w-full rounded-cozy-sm" />
					</div>
				</ProfileCardSkeleton>

				{/* Delete Account */}
				<ProfileCardSkeleton className="my-6">
					<div className="flex flex-col gap-2">
						<Skeleton className="h-7 w-40 rounded-cozy-sm" />
						<Skeleton className="h-4 w-full max-w-lg rounded-cozy-sm" />
						<Skeleton className="h-4 w-3/4 max-w-md rounded-cozy-sm" />
					</div>

					<div className="flex justify-end">
						<Skeleton className="h-10 w-36 rounded-cozy-sm" />
					</div>
				</ProfileCardSkeleton>
			</div>
		</main>
	);
}

import { AdminDashboard } from "#/components/admin/admin-dashboard";
import { AdminLogin } from "#/components/admin/admin-login";
import { Card, CardContent, CardHeader } from "#/components/ui/card";
import { Skeleton } from "#/components/ui/skeleton";
import { selectAdminToken, useAdminStore } from "#/lib/admin-store";
import { useHydrated } from "#/lib/use-hydrated";

export function AdminPage() {
	const hydrated = useHydrated();
	const token = useAdminStore(selectAdminToken);

	if (!hydrated) {
		return <AdminAccessSkeleton />;
	}

	return token ? <AdminDashboard token={token} /> : <AdminLogin />;
}

function AdminAccessSkeleton() {
	return (
		<div className="motion-fade flex flex-col gap-5 py-3">
			<div className="flex items-center justify-between gap-3">
				<Skeleton className="h-10 w-36 rounded-full" />
				<Skeleton className="h-7 w-24 rounded-full" />
			</div>
			<Card className="gap-0 rounded-3xl border-border/80 py-0 shadow-sm">
				<CardHeader className="gap-3 px-5 pt-6">
					<Skeleton className="size-12 rounded-2xl" />
					<Skeleton className="h-8 w-48" />
					<Skeleton className="h-4 w-full" />
					<Skeleton className="h-4 w-4/5" />
				</CardHeader>
				<CardContent className="flex flex-col gap-4 px-5 pt-6 pb-6">
					<Skeleton className="h-11 w-full rounded-md" />
					<Skeleton className="h-12 w-full rounded-full" />
				</CardContent>
			</Card>
		</div>
	);
}

import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AdminPage } from "#/components/pages/admin-page";

const adminSearchSchema = z.object({
	tab: z.enum(["productos", "categorias"]).optional().catch(undefined),
});

export const Route = createFileRoute("/admin")({
	validateSearch: adminSearchSchema,
	head: () => ({
		meta: [
			{ title: "Administración | Los Varela" },
			{
				name: "description",
				content:
					"Panel privado para gestionar productos y categorías de Los Varela.",
			},
			{ name: "robots", content: "noindex, nofollow" },
		],
	}),
	component: AdminPage,
});

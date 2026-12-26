import type {} from "@redux-devtools/extension";
import { create } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";

interface AdminState {
	token: string | null;
	login: (token: string) => void;
	logout: () => void;
}

type PersistedAdminState = Pick<AdminState, "token">;

const ADMIN_STORAGE_KEY = "los-varela-admin";
const ADMIN_STORAGE_VERSION = 1;

export const useAdminStore = create<AdminState>()(
	devtools(
		persist(
			(set) => ({
				token: null,
				login: (token) => set({ token }, undefined, "login"),
				logout: () => set({ token: null }, undefined, "logout"),
			}),
			{
				name: ADMIN_STORAGE_KEY,
				version: ADMIN_STORAGE_VERSION,
				storage: createJSONStorage(() => localStorage),
				partialize: (state): PersistedAdminState => ({ token: state.token }),
				merge: (persistedState, currentState) => {
					const state = persistedState as
						| Partial<PersistedAdminState>
						| undefined;
					return {
						...currentState,
						token:
							typeof state?.token === "string" && state.token.length > 0
								? state.token
								: null,
					};
				},
			},
		),
		{
			name: "Los Varela",
			store: "admin",
			enabled: import.meta.env.DEV,
		},
	),
);

export const selectAdminToken = (state: AdminState) => state.token;

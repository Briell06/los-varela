import type {} from "@redux-devtools/extension";
import { create } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";
import {
	type DeliveryLocation,
	getDeliveryLocation,
} from "./delivery-locations";
import { parsePhoneToE164 } from "./phone";

export interface UserInfo {
	receiverName: string;
	senderPhone: string;
	receiverPhone: string;
	addressId: string;
}

interface UserStoreState extends UserInfo {
	saveUserInfo: (info: UserInfo) => void;
	setAddressId: (addressId: string) => void;
}

type PersistedUserState = UserInfo;

const USER_STORAGE_KEY = "los-varela-user";
const USER_STORAGE_VERSION = 1;

const EMPTY_USER_INFO: UserInfo = {
	receiverName: "",
	senderPhone: "",
	receiverPhone: "",
	addressId: "",
};

export const useUserStore = create<UserStoreState>()(
	devtools(
		persist(
			(set) => ({
				...EMPTY_USER_INFO,
				saveUserInfo: (info) =>
					set(
						{
							receiverName: info.receiverName.trim(),
							senderPhone:
								parsePhoneToE164(info.senderPhone, "US") ?? info.senderPhone,
							receiverPhone:
								parsePhoneToE164(info.receiverPhone, "CU") ??
								info.receiverPhone,
							addressId: getDeliveryLocation(info.addressId)?.id ?? "",
						},
						undefined,
						"saveUserInfo",
					),
				setAddressId: (addressId) =>
					set(
						{
							addressId: getDeliveryLocation(addressId)?.id ?? "",
						},
						undefined,
						"setAddressId",
					),
			}),
			{
				name: USER_STORAGE_KEY,
				version: USER_STORAGE_VERSION,
				storage: createJSONStorage(() => localStorage),
				partialize: (state): PersistedUserState => ({
					receiverName: state.receiverName,
					senderPhone: state.senderPhone,
					receiverPhone: state.receiverPhone,
					addressId: state.addressId,
				}),
				merge: (persistedState, currentState) => {
					const state = persistedState as
						| Partial<PersistedUserState>
						| undefined;

					return {
						...currentState,
						receiverName:
							typeof state?.receiverName === "string"
								? state.receiverName.trim()
								: "",
						senderPhone:
							typeof state?.senderPhone === "string"
								? (parsePhoneToE164(state.senderPhone, "US") ?? "")
								: "",
						receiverPhone:
							typeof state?.receiverPhone === "string"
								? (parsePhoneToE164(state.receiverPhone, "CU") ?? "")
								: "",
						addressId:
							typeof state?.addressId === "string" &&
							getDeliveryLocation(state.addressId)
								? state.addressId
								: "",
					};
				},
			},
		),
		{
			name: "Los Varela",
			store: "user",
			enabled: import.meta.env.DEV,
		},
	),
);

export function hasCompleteUserInfo(userInfo: UserInfo) {
	return Boolean(
		userInfo.receiverName.trim() &&
			parsePhoneToE164(userInfo.senderPhone, "US") &&
			parsePhoneToE164(userInfo.receiverPhone, "CU") &&
			getDeliveryLocation(userInfo.addressId),
	);
}

export const selectShippingLocation = (
	state: UserStoreState,
): DeliveryLocation | undefined => getDeliveryLocation(state.addressId);

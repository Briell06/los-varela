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
	address: string;
}

interface UserStoreState extends UserInfo {
	saveUserInfo: (info: UserInfo) => void;
	setAddressId: (addressId: string) => void;
}

type PersistedUserState = UserInfo;

const USER_STORAGE_KEY = "los-varela-user";
const USER_STORAGE_VERSION = 2;

const EMPTY_USER_INFO: UserInfo = {
	receiverName: "",
	senderPhone: "",
	receiverPhone: "",
	addressId: "",
	address: "",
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
							address: info.address.trim(),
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
					address: state.address,
				}),
				migrate: (persistedState) => {
					const state = persistedState as
						| Partial<PersistedUserState>
						| undefined;

					return {
						receiverName:
							typeof state?.receiverName === "string" ? state.receiverName : "",
						senderPhone:
							typeof state?.senderPhone === "string" ? state.senderPhone : "",
						receiverPhone:
							typeof state?.receiverPhone === "string"
								? state.receiverPhone
								: "",
						addressId:
							typeof state?.addressId === "string" ? state.addressId : "",
						address: typeof state?.address === "string" ? state.address : "",
					};
				},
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
						address:
							typeof state?.address === "string" ? state.address.trim() : "",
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
			getDeliveryLocation(userInfo.addressId) &&
			userInfo.address.trim(),
	);
}

export const selectShippingLocation = (
	state: UserStoreState,
): DeliveryLocation | undefined => getDeliveryLocation(state.addressId);

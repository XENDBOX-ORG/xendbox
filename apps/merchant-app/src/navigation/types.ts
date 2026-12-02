import type { AccountType } from '../features/auth/AccountCreationScreen';
import type { RiderOffer } from '../features/orders/RiderOffersScreen';

export type RootStackParamList = {
  UserType: undefined;
  Preview: undefined;
  CreateAccount: { accountType: AccountType };
  ValidateOtp: { email: string; accountType: AccountType };
  Login: undefined;
  App: undefined;
};

export type RoleStackParamList = {
  Home: undefined;
  CreateOrder: undefined;
  PickupDetails: { mode?: 'home' | 'station' };
  PriceBid: undefined;
  SearchingForRider: { offer?: number } | undefined;
  RiderOffers: { offers?: RiderOffer[] } | undefined;
  OrderSummary: undefined;
  OrderSuccess: undefined;
  [sectionKey: string]:
    | undefined
    | {
        mode?: 'home' | 'station';
        offer?: number;
        offers?: RiderOffer[];
      };
};

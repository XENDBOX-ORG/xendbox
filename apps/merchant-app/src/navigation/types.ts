import type { AccountType } from '../features/auth/AccountCreationScreen';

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
  SearchingForRider: undefined;
  RiderOffers: undefined;
  OrderSummary: undefined;
  OrderSuccess: undefined;
  [sectionKey: string]: undefined | { mode?: 'home' | 'station' };
};

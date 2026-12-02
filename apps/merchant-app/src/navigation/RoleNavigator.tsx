import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useSession } from '../auth/SessionProvider';
import { ConsumerHomeScreen } from '../features/home/ConsumerHomeScreen';
import { MerchantHomeScreen } from '../features/home/MerchantHomeScreen';
import { IndividualCreateOrderScreen } from '../features/orders/IndividualCreateOrderScreen';
import { MerchantCreateOrderScreen } from '../features/orders/MerchantCreateOrderScreen';
import { PickupDetailsScreen } from '../features/orders/PickupDetailsScreen';
import { PriceBidScreen } from '../features/orders/PriceBidScreen';
import { SearchingForRiderScreen } from '../features/orders/SearchingForRiderScreen';
import { RiderOffersScreen } from '../features/orders/RiderOffersScreen';
import { OrderSummaryScreen } from '../features/orders/OrderSummaryScreen';
import { OrderSuccessScreen } from '../features/orders/OrderSuccessScreen';
import { SectionPlaceholderScreen } from '../features/placeholder/SectionPlaceholderScreen';
import { getSectionsForRole } from '../roles/permissions';
import { colors, fonts } from '../shared/theme';
import type { RoleStackParamList } from './types';

const Stack = createNativeStackNavigator<RoleStackParamList>();

const CONSUMER_LIKE_ROLES: readonly string[] = ['CONSUMER', 'MERCHANT_OWNER'];

const getHomeScreen = (role: string | null) => {
  if (role === 'MERCHANT_OWNER') {
    return MerchantHomeScreen;
  }
  return ConsumerHomeScreen;
};

/** Merchant roles get the merchant prefill; everyone else uses individual. */
const getCreateOrderScreen = (role: string | null) =>
  role?.startsWith('MERCHANT_') ? MerchantCreateOrderScreen : IndividualCreateOrderScreen;

export function RoleNavigator() {
  const { role } = useSession();

  if (!role) return null;

  const activeRole = role;

  const sections = getSectionsForRole(activeRole);
  const isConsumerLike = CONSUMER_LIKE_ROLES.includes(activeRole);

  return (
    <Stack.Navigator
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        headerBackTitle: 'Back',
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontFamily: fonts.bold, fontSize: 17 },
      }}
    >
      <Stack.Screen
        name="Home"
        component={getHomeScreen(activeRole)}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CreateOrder"
        component={getCreateOrderScreen(activeRole)}
        options={{ title: 'Create order', headerShown: false }}
      />
      <Stack.Screen
        name="PickupDetails"
        component={PickupDetailsScreen}
        options={{ title: 'Pickup & Dropoff details', headerShown: false }}
      />
      <Stack.Screen
        name="PriceBid"
        component={PriceBidScreen}
        options={{ title: 'Offer your price', headerShown: false }}
      />
      <Stack.Screen
        name="SearchingForRider"
        options={{ title: 'Searching for riders', headerShown: false }}
      >
        {(props) => (
          <SearchingForRiderScreen
            onRidersFound={(offers) =>
              props.navigation.navigate('RiderOffers', { offers })
            }
          />
        )}
      </Stack.Screen>
      <Stack.Screen
        name="RiderOffers"
        component={RiderOffersScreen}
        options={{ title: 'Rider offers', headerShown: false }}
      />
      <Stack.Screen
        name="OrderSummary"
        component={OrderSummaryScreen}
        options={{ title: 'Order summary', headerShown: false }}
      />
      <Stack.Screen
        name="OrderSuccess"
        component={OrderSuccessScreen}
        options={{ title: 'Order success', headerShown: false }}
      />
      {sections.map((section) => (
        <Stack.Screen
          key={section.key}
          name={section.key}
          options={{ title: section.title }}
        >
          {() => <SectionPlaceholderScreen section={section} />}
        </Stack.Screen>
      ))}
    </Stack.Navigator>
  );
}

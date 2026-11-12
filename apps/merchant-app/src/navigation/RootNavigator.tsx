import {
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useSession } from '../auth/SessionProvider';
import { AccountCreationScreen } from '../features/auth/AccountCreationScreen';
import { RolePreviewScreen } from '../features/auth/RolePreviewScreen';
import { UserTypeScreen } from '../features/auth/UserTypeScreen';
import { ValidateOtpScreen } from '../features/auth/ValidateOtpScreen';
import { LoginScreen } from '../features/auth/LoginScreen';
import { colors, fonts } from '../shared/theme';
import { RoleNavigator } from './RoleNavigator';
import type { RootStackParamList } from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.brand,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.brand,
  },
} satisfies Theme;

export function RootNavigator() {
  const { session, signInAs } = useSession();

  return (
    <NavigationContainer theme={navigationTheme}>
      {session ? (
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
          <RootStack.Screen name="App" component={RoleNavigator} />
        </RootStack.Navigator>
      ) : (
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
          <RootStack.Screen name="UserType">
            {({ navigation }) => (
              <UserTypeScreen
                onCreateAccount={(accountType) =>
                  navigation.navigate('CreateAccount', { accountType })
                }
                onPreviewRoles={() => navigation.navigate('Preview')}
              />
            )}
          </RootStack.Screen>
          <RootStack.Screen name="CreateAccount">
            {({ navigation, route }) => (
              <AccountCreationScreen
                accountType={route.params.accountType}
                onBack={() => navigation.goBack()}
                onLoginPress={() => navigation.navigate('Login')}
                onSubmit={(values) =>
                  navigation.navigate('ValidateOtp', {
                    email: values.email,
                    accountType: route.params.accountType,
                  })
                }
              />
            )}
          </RootStack.Screen>
          <RootStack.Screen name="ValidateOtp">
            {({ navigation, route }) => (
              <ValidateOtpScreen
                email={route.params.email}
                onBack={() => navigation.goBack()}
                onResend={() => {
                  // Placeholder: real resend triggers a new OTP from the API.
                }}
                onSubmit={(otp) =>
                  signInAs(
                    route.params.accountType === 'individual'
                      ? 'CONSUMER'
                      : 'MERCHANT_OWNER',
                  )
                }
              />
            )}
          </RootStack.Screen>
          <RootStack.Screen name="Login">
            {({ navigation }) => (
              <LoginScreen
                onBack={() => navigation.goBack()}
                onSignUpPress={() => navigation.navigate('UserType')}
                onSubmit={({ email }) =>
                  signInAs('CONSUMER')
                }
              />
            )}
          </RootStack.Screen>
          <RootStack.Screen
            name="Preview"
            component={RolePreviewScreen}
            options={{
              headerBackTitle: 'Back',
              headerShown: true,
              headerShadowVisible: false,
              headerStyle: { backgroundColor: colors.surface },
              headerTintColor: colors.text,
              headerTitle: 'Preview roles',
              headerTitleStyle: { fontFamily: fonts.bold, fontSize: 17 },
            }}
          />
        </RootStack.Navigator>
      )}
    </NavigationContainer>
  );
}

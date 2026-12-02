import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { useSession } from "../../auth/SessionProvider";
import { Screen } from "../../shared/components/Screen/Screen";
import {
  colors,
  fonts,
  fontSize,
  lineHeight,
  radius,
} from "../../shared/theme";
import type { RoleStackParamList } from "../../navigation/types";

export function ConsumerHomeScreen() {
  const { session } = useSession();
  const navigation =
    useNavigation<NativeStackNavigationProp<RoleStackParamList>>();
  const [orderId, setOrderId] = useState("");

  const firstName = session?.user.firstName || "Muhammed";

  console.log(session);

  const recentOrders = [
    { id: "#XB-20480", route: "Garki → Kubwa", date: "Today" },
    { id: "#XB-20479", route: "Garki → Kubwa", date: "Today" },
    { id: "#XB-20478", route: "Wuse → Lugbe", date: "3 Days ago" },
  ];

  const handleTrack = () => {
    // Placeholder: navigate to tracking or validate order ID
  };

  const handleBack = () => {
    // Placeholder: navigate back
  };

  const handleNotifications = () => {
    // Placeholder: open notifications
  };

  const handleSendParcel = () => {
    navigation.navigate("CreateOrder");
  };

  return (
    <Screen edges={["top", "left", "right", "bottom"]} style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.topRow}>
          <Pressable
            accessibilityLabel="Go back"
            accessibilityRole="button"
            onPress={handleBack}
            style={styles.backButton}
            testID="home-back"
          >
            <Ionicons name="chevron-back" size={23} color="#111" />
          </Pressable>

          <Pressable
            accessibilityLabel="Notifications"
            accessibilityRole="button"
            onPress={handleNotifications}
            style={styles.notification}
            testID="home-notifications"
          >
            <Ionicons name="notifications-outline" size={27} color="#111" />
            <View style={styles.notificationDot}>
              <Text style={styles.notificationCount}>1</Text>
            </View>
          </Pressable>
        </View>

        {/* Greeting and wallet */}
        <View style={styles.greetingRow}>
          <View style={styles.greetingBlock}>
            <Text style={styles.greeting}>Hello {firstName}!</Text>
          </View>
          <View style={styles.balancePill}>
            <MaterialCommunityIcons
              name="wallet-outline"
              size={24}
              color="#873bff"
            />
            <Text style={styles.balance}>₦5,000</Text>
          </View>
        </View>

        {/* Track order */}
        <View style={styles.trackBar}>
          <Ionicons
            name="search-outline"
            size={25}
            color={colors.brand}
            style={styles.searchIcon}
          />

          <TextInput
            accessibilityLabel="Order ID"
            autoCapitalize="characters"
            autoCorrect={false}
            keyboardType="default"
            onChangeText={setOrderId}
            placeholder="Enter Order ID"
            placeholderTextColor="#858585"
            returnKeyType="done"
            style={styles.trackInput}
            value={orderId}
          />

          <Pressable
            accessibilityLabel="Track"
            accessibilityRole="button"
            onPress={handleTrack}
            style={styles.trackButton}
            testID="home-track"
          >
            <Text style={styles.trackButtonText}>Track</Text>
          </Pressable>
        </View>

        {/* Drone banner */}
        <View style={styles.bannerContainer}>
          <View style={styles.banner} />
          <View style={styles.promoBadge}>
            <Text style={styles.badgeText}>Coming soon</Text>
          </View>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>Drone delivery</Text>
            <Text style={styles.bannerDescription}>
              Parcels delivered in 30 minutes. Yeah, delivered autonomously, the
              future is here!
            </Text>
          </View>
        </View>

        {/* Send parcel */}
        <Pressable
          accessibilityLabel="Send a parcel"
          accessibilityRole="button"
          onPress={handleSendParcel}
          style={styles.sendButton}
          testID="home-send-parcel"
        >
          <Feather name="send" size={25} color={colors.brand} />
          <Text style={styles.sendText}>Send a parcel</Text>
        </Pressable>

        {/* Active delivery */}
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Active delivery</Text>
        </View>

        <View style={styles.activeCard}>
          <View style={styles.activeTop}>
            <View style={styles.documentIconBox}>
              <MaterialCommunityIcons
                name="text-box-edit-outline"
                size={27}
                color={colors.brand}
              />
            </View>
            <View style={styles.activeDetails}>
              <Text style={styles.activeOrder}>Order #XB-20483</Text>
              <Text style={styles.estimated}>
                Estimated delivery time: 1:30 PM
              </Text>
            </View>
            <View style={styles.ongoingPill}>
              <Text style={styles.ongoingText}>Ongoing</Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View style={styles.progressLine} />
            <ProgressStep label="Confirmed" complete />
            <ProgressStep label="Picked up" complete />
            <ProgressStep label="In transit" complete />
            <ProgressStep label="Delivered" />
          </View>
        </View>

        {/* Recent delivery */}
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Recent delivery</Text>
          <Pressable
            accessibilityLabel="See all"
            accessibilityRole="button"
            onPress={() => {}}
            style={styles.seeAll}
            testID="home-see-all"
          >
            <Text style={styles.seeAllText}>See all</Text>
          </Pressable>
        </View>

        <View style={styles.recentList}>
          {recentOrders.map((item) => (
            <Pressable
              key={item.id}
              accessibilityLabel={`Order ${item.id}`}
              accessibilityRole="button"
              style={styles.recentCard}
              testID={`home-recent-${item.id}`}
            >
              <View style={styles.parcelIconBox}>
                <MaterialCommunityIcons
                  name="package-variant-closed"
                  size={27}
                  color={colors.brand}
                />
              </View>

              <View style={styles.recentInfo}>
                <Text style={styles.orderId}>Order {item.id}</Text>
                <Text style={styles.route}>{item.route}</Text>
              </View>

              <Text style={styles.date}>{item.date}</Text>

              <Ionicons name="chevron-forward" size={19} color="#111" />
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* Bottom navigation */}
      <View style={styles.bottomNav}>
        <Pressable
          accessibilityLabel="Home"
          accessibilityRole="button"
          style={styles.tab}
          testID="home-tab-home"
        >
          <MaterialCommunityIcons
            name="home-outline"
            size={27}
            color={colors.brand}
          />
          <Text style={[styles.tabLabel, styles.activeTabLabel]}>Home</Text>
        </Pressable>

        <Pressable
          accessibilityLabel="Orders"
          accessibilityRole="button"
          style={styles.tab}
          testID="home-tab-orders"
        >
          <MaterialCommunityIcons
            name="file-document-edit-outline"
            size={27}
            color="#080808"
          />
          <Text style={styles.tabLabel}>Orders</Text>
        </Pressable>

        <Pressable
          accessibilityLabel="Wallet"
          accessibilityRole="button"
          style={styles.tab}
          testID="home-tab-wallet"
        >
          <MaterialCommunityIcons
            name="wallet-outline"
            size={27}
            color="#080808"
          />
          <Text style={styles.tabLabel}>Wallet</Text>
        </Pressable>

        <Pressable
          accessibilityLabel="Profile"
          accessibilityRole="button"
          style={styles.tab}
          testID="home-tab-profile"
        >
          <MaterialCommunityIcons
            name="account-circle-outline"
            size={27}
            color="#080808"
          />
          <Text style={styles.tabLabel}>Profile</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

type ProgressStepProps = {
  label: string;
  complete?: boolean;
};

function ProgressStep({ label, complete = false }: ProgressStepProps) {
  return (
    <View style={styles.progressStep}>
      <View
        style={[
          styles.stepCircle,
          complete ? styles.stepComplete : styles.stepPending,
        ]}
      >
        {complete ? <Ionicons name="checkmark" size={18} color="#fff" /> : null}
      </View>
      <Text style={[styles.stepLabel, complete && styles.stepLabelComplete]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.white,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingBottom: 70, // space for floating bottom nav
  },
  topRow: {
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 31,
    height: 31,
    alignItems: "center",
    justifyContent: "center",
  },
  notification: {
    width: 31,
    height: 31,
    alignItems: "center",
    justifyContent: "center",
  },
  notificationDot: {
    position: "absolute",
    right: 0,
    top: -1,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: "#ff3028",
    alignItems: "center",
    justifyContent: "center",
  },
  notificationCount: {
    color: "#fff",
    fontSize: 9,
    lineHeight: 11,
  },
  greetingRow: {
    height: 47,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 15,
  },
  greetingBlock: {
    flex: 1,
  },
  greeting: {
    fontSize: fontSize.heading,
    color: colors.ink,
    fontFamily: fonts.medium,
  },
  balancePill: {
    height: 34,
    paddingHorizontal: 9,
    borderRadius: 10,
    backgroundColor: "#f2eaff",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  balance: {
    fontSize: 13,
    color: "#777",
    fontFamily: fonts.regular,
  },
  trackBar: {
    height: 42,
    borderWidth: 1,
    borderColor: colors.brand,
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    marginTop: 1,
  },
  searchIcon: {
    marginLeft: 11,
    marginRight: 12,
  },
  trackInput: {
    flex: 1,
    height: "100%",
    fontSize: fontSize.base,
    paddingVertical: 0,
    color: "#222",
    fontFamily: fonts.regular,
  },
  trackButton: {
    height: "100%",
    width: 65,
    backgroundColor: colors.brand,
    alignItems: "center",
    justifyContent: "center",
  },
  trackButtonText: {
    color: "#fff",
    fontSize: fontSize.base,
    fontFamily: fonts.medium,
  },
  bannerContainer: {
    width: "100%",
    height: 124,
    marginTop: 15,
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
  },
  banner: {
    width: "100%",
    height: 124,
    backgroundColor: colors.brandTint,
  },
  promoBadge: {
    position: "absolute",
    left: 8,
    top: 8,
    backgroundColor: colors.brand,
    borderRadius: 6,
    height: 20,
    minWidth: 70,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: colors.white,
    fontSize: fontSize.xs,
    fontFamily: fonts.medium,
  },
  bannerContent: {
    position: "absolute",
    bottom: 12,
    left: 12,
    right: 12,
  },
  bannerTitle: {
    color: colors.ink,
    fontSize: fontSize.xl,
    fontFamily: fonts.bold,
    lineHeight: lineHeight.xl,
  },
  bannerDescription: {
    color: colors.textMuted,
    fontSize: fontSize.base,
    fontFamily: fonts.regular,
    lineHeight: lineHeight.base,
    marginTop: 4,
  },
  sendButton: {
    height: 50,
    borderWidth: 1,
    borderColor: "#d2d2d2",
    borderRadius: 9,
    marginTop: 22,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowRadius: 3,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    elevation: 3,
  },
  sendText: {
    fontSize: 16,
    color: colors.ink,
    fontFamily: fonts.medium,
  },
  sectionHeading: {
    marginTop: 23,
    marginBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: "600",
    color: colors.ink,
    fontFamily: fonts.semibold,
  },
  seeAll: {
    paddingHorizontal: 4,
  },
  seeAllText: {
    color: colors.brand,
    fontSize: fontSize.base,
    fontFamily: fonts.medium,
  },
  activeCard: {
    height: 134,
    borderWidth: 1,
    borderColor: "#d1d1d1",
    borderRadius: 9,
    paddingHorizontal: 8,
    paddingTop: 13,
  },
  activeTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  documentIconBox: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "#fff2e9",
    alignItems: "center",
    justifyContent: "center",
  },
  activeDetails: {
    marginLeft: 8,
    flex: 1,
  },
  activeOrder: {
    color: "#777",
    fontSize: fontSize.base,
    fontFamily: fonts.regular,
  },
  estimated: {
    color: colors.ink,
    fontSize: fontSize.sm,
    fontFamily: fonts.regular,
    marginTop: 4,
  },
  ongoingPill: {
    position: "absolute",
    right: 0,
    top: -1,
    backgroundColor: "#d4f5df",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  ongoingText: {
    color: "#11b85b",
    fontSize: fontSize.xs,
    fontFamily: fonts.medium,
  },
  progressTrack: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    position: "relative",
    paddingHorizontal: 0,
  },
  progressLine: {
    position: "absolute",
    top: 15,
    left: 25,
    right: 25,
    height: 2,
    backgroundColor: colors.success,
  },
  progressStep: {
    width: "25%",
    alignItems: "center",
    zIndex: 1,
  },
  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  stepComplete: {
    backgroundColor: colors.success,
  },
  stepPending: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: "#d0d0d0",
  },
  stepLabel: {
    fontSize: 11,
    color: "#111",
    marginTop: 4,
    textAlign: "center",
    fontFamily: fonts.regular,
  },
  stepLabelComplete: {
    color: colors.ink,
  },
  recentList: {
    gap: 11,
  },
  recentCard: {
    height: 70,
    borderWidth: 1,
    borderColor: "#d1d1d1",
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
  },
  parcelIconBox: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "#fff2e9",
    alignItems: "center",
    justifyContent: "center",
  },
  recentInfo: {
    marginLeft: 8,
    flex: 1,
  },
  orderId: {
    fontSize: fontSize.sm,
    color: "#777",
    fontFamily: fonts.regular,
  },
  route: {
    fontSize: fontSize.sm,
    color: colors.ink,
    marginTop: 3,
    fontFamily: fonts.regular,
  },
  date: {
    color: "#777",
    fontSize: fontSize.sm,
    marginRight: 3,
    fontFamily: fonts.regular,
  },
  bottomNav: {
    position: "absolute",
    bottom: 5,
    left: 35,
    right: 20,
    height: 47,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#ffd2b7",
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    shadowColor: colors.brand,
    shadowOpacity: 0.12,
    shadowRadius: 7,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    elevation: 4,
  },
  tab: {
    flex: 1,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  tabLabel: {
    fontSize: 10,
    color: "#111",
    marginTop: -1,
    fontFamily: fonts.regular,
  },
  activeTabLabel: {
    color: colors.brand,
  },
});

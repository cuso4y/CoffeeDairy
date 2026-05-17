import { Ionicons } from "@expo/vector-icons";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SegmentedTabs } from "../components/UI";
import { CalendarScreen } from "../screens/CalendarScreen";
import { CafeFootprintScreen, CafeMapScreen, CafeShopScreen } from "../screens/cafe/CafeScreens";
import { CafeImagesScreen, CheckinDetailScreen, CheckinEditorScreen, CheckinImagesScreen, ProductDetailScreen, ProductEditorScreen, ShopDetailScreen, ShopEditorScreen } from "../screens/cafe/CafeDetailScreens";
import { ComposeScreen } from "../screens/ComposeScreen";
import { GalleryScreen } from "../screens/GalleryScreen";
import { DiaryDetailScreen, DiaryEditorScreen, HandmadeDiaryScreen, HandmadeReviewScreen, ReviewDetailScreen, ReviewEditorScreen } from "../screens/handmade/HandmadeScreens";
import { colors, spacing } from "../theme";

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    primary: colors.accent,
    text: colors.text,
    border: colors.border
  }
};

const RootStack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function ComposePlaceholder() {
  return null;
}

function TabIcon({
  name,
  color,
  focused,
  label
}: {
  name: keyof typeof Ionicons.glyphMap;
  color: string;
  focused: boolean;
  label: string;
}) {
  return (
    <View style={styles.tabItem}>
      <Ionicons name={name} size={18} color={focused ? colors.text : color} />
      <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>{label}</Text>
    </View>
  );
}

function CafeNavigator() {
  const [activeTab, setActiveTab] = useState("FootPrint");

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <SegmentedTabs
        items={[
          { key: "FootPrint", label: "打卡" },
          { key: "Shop", label: "店铺" },
          { key: "Map", label: "地图" }
        ]}
        activeKey={activeTab}
        onChange={setActiveTab}
      />
      {activeTab === "FootPrint" ? <CafeFootprintScreen /> : activeTab === "Shop" ? <CafeShopScreen /> : <CafeMapScreen />}
    </View>
  );
}

function HandmadeNavigator() {
  const [activeTab, setActiveTab] = useState("Review");

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <SegmentedTabs
        items={[
          { key: "Review", label: "评测" },
          { key: "Diary", label: "日记" }
        ]}
        activeKey={activeTab}
        onChange={setActiveTab}
      />
      {activeTab === "Review" ? <HandmadeReviewScreen /> : <HandmadeDiaryScreen />}
    </View>
  );
}

function MainTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          height: 54 + insets.bottom,
          paddingBottom: insets.bottom + 4,
          paddingTop: 4,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1
        }
      }}
    >
      <Tabs.Screen
        name="Cafe"
        component={CafeNavigator}
        options={{
          tabBarIcon: ({ color, focused }) => <TabIcon name="home" color={color} focused={focused} label="咖啡店" />
        }}
      />
      <Tabs.Screen
        name="HandMade"
        component={HandmadeNavigator}
        options={{
          tabBarIcon: ({ color, focused }) => <TabIcon name="heart-outline" color={color} focused={focused} label="手作" />
        }}
      />
      <Tabs.Screen
        name="Compose"
        component={ComposePlaceholder}
        options={({ navigation }) => ({
          tabBarButton: () => (
            <Pressable onPress={() => navigation.getParent()?.navigate("ComposeModal" as never)} style={[styles.composeButton, { marginBottom: 14 + insets.bottom }]}>
              <Ionicons name="add" size={28} color="white" />
            </Pressable>
          )
        })}
      />
      <Tabs.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{
          tabBarIcon: ({ color, focused }) => <TabIcon name="calendar-outline" color={color} focused={focused} label="日历" />
        }}
      />
      <Tabs.Screen
        name="Gallery"
        component={GalleryScreen}
        options={{
          tabBarIcon: ({ color, focused }) => <TabIcon name="images-outline" color={color} focused={focused} label="图库" />
        }}
      />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer theme={theme}>
      <RootStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <RootStack.Screen name="MainTabs" component={MainTabs} />
        <RootStack.Screen name="ComposeModal" component={ComposeScreen} options={{ presentation: "transparentModal", animation: "fade" }} />
        <RootStack.Screen name="CheckinDetail" component={CheckinDetailScreen} />
        <RootStack.Screen name="CheckinEdit" component={CheckinEditorScreen} />
        <RootStack.Screen name="CheckinImages" component={CheckinImagesScreen} />
        <RootStack.Screen name="CafeImages" component={CafeImagesScreen} />
        <RootStack.Screen name="ShopDetail" component={ShopDetailScreen} />
        <RootStack.Screen name="ShopEdit" component={ShopEditorScreen} />
        <RootStack.Screen name="ProductDetail" component={ProductDetailScreen} />
        <RootStack.Screen name="ProductEdit" component={ProductEditorScreen} />
        <RootStack.Screen name="ReviewDetail" component={ReviewDetailScreen} />
        <RootStack.Screen name="ReviewEdit" component={ReviewEditorScreen} />
        <RootStack.Screen name="DiaryDetail" component={DiaryDetailScreen} />
        <RootStack.Screen name="DiaryEdit" component={DiaryEditorScreen} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    minWidth: 56
  },
  tabLabel: {
    fontSize: 10,
    color: colors.muted
  },
  tabLabelFocused: {
    color: colors.text,
    fontWeight: "600"
  },
  composeButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent,
    shadowColor: colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4
  }
});

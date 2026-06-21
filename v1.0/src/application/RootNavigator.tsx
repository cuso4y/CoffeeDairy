import { Ionicons } from "@expo/vector-icons";
import { BottomTabBarButtonProps, createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Pressable, StyleSheet, Text } from "react-native";
import { CoffeeHomeScreen } from "../features/coffee/screens/CoffeeHomeScreen";
import { ShopDetailScreen } from "../features/coffee/screens/ShopDetailScreen";
import { ProductDetailScreen } from "../features/coffee/screens/ProductDetailScreen";
import { CheckinDetailScreen } from "../features/coffee/screens/CheckinDetailScreen";
import { EditCheckinScreen } from "../features/coffee/screens/EditCheckinScreen";
import { EditShopScreen } from "../features/coffee/screens/EditShopScreen";
import { EditProductScreen } from "../features/coffee/screens/EditProductScreen";
import { HandmadeHomeScreen } from "../features/handmade/screens/HandmadeHomeScreen";
import { ReviewDetailScreen } from "../features/handmade/screens/ReviewDetailScreen";
import { DiaryDetailScreen } from "../features/handmade/screens/DiaryDetailScreen";
import { EditReviewScreen } from "../features/handmade/screens/EditReviewScreen";
import { EditDiaryScreen } from "../features/handmade/screens/EditDiaryScreen";
import { CalendarScreen } from "../features/calendar/screens/CalendarScreen";
import { GalleryScreen } from "../features/gallery/screens/GalleryScreen";
import { GalleryFullScreen } from "../features/gallery/screens/GalleryFullScreen";
import { ImagePreviewScreen } from "../features/gallery/screens/ImagePreviewScreen";
import { ComposeScreen } from "../features/compose/screens/ComposeScreen";
import { MainTabParamList, RootStackParamList } from "../types/navigation";
import { ui } from "../theme";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: ui.colors.bg } }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="ShopDetail" component={ShopDetailScreen} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
      <Stack.Screen name="CheckinDetail" component={CheckinDetailScreen} />
      <Stack.Screen name="ReviewDetail" component={ReviewDetailScreen} />
      <Stack.Screen name="DiaryDetail" component={DiaryDetailScreen} />
      <Stack.Screen name="GalleryFull" component={GalleryFullScreen} />
      <Stack.Screen name="ImagePreview" component={ImagePreviewScreen} />
      <Stack.Group screenOptions={{ presentation: "modal" }}>
        <Stack.Screen name="Compose" component={ComposeScreen} />
        <Stack.Screen name="EditCheckin" component={EditCheckinScreen} />
        <Stack.Screen name="EditShop" component={EditShopScreen} />
        <Stack.Screen name="EditProduct" component={EditProductScreen} />
        <Stack.Screen name="EditReview" component={EditReviewScreen} />
        <Stack.Screen name="EditDiary" component={EditDiaryScreen} />
      </Stack.Group>
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: ui.colors.red,
        tabBarInactiveTintColor: ui.colors.subtext,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ color, size }) => <Ionicons name={iconForTab(route.name)} color={color} size={size} />,
        tabBarButton: route.name === "Add" ? (props) => <AddButton {...props} /> : undefined
      })}
    >
      <Tabs.Screen name="Coffee" component={CoffeeHomeScreen} options={{ title: "咖啡店" }} />
      <Tabs.Screen name="Handmade" component={HandmadeHomeScreen} options={{ title: "手作" }} />
      <Tabs.Screen
        name="Add"
        component={AddPlaceholder}
        options={{ title: "" }}
        listeners={({ navigation }) => ({
          tabPress: (event) => {
            event.preventDefault();
            navigation.getParent()?.navigate("Compose");
          }
        })}
      />
      <Tabs.Screen name="Calendar" component={CalendarScreen} options={{ title: "日历" }} />
      <Tabs.Screen name="Gallery" component={GalleryScreen} options={{ title: "图库" }} />
    </Tabs.Navigator>
  );
}

function iconForTab(name: keyof MainTabParamList): keyof typeof Ionicons.glyphMap {
  switch (name) {
    case "Coffee":
      return "cafe-outline";
    case "Handmade":
      return "flask-outline";
    case "Calendar":
      return "calendar-outline";
    case "Gallery":
      return "images-outline";
    case "Add":
      return "add";
  }
}

function AddPlaceholder() {
  return null;
}

function AddButton(props: BottomTabBarButtonProps) {
  return (
    <Pressable {...props} style={styles.addButton}>
      <Ionicons name="add" size={24} color="#fff" />
      <Text style={styles.addText}>新增</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    minHeight: 72,
    paddingTop: 8,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: ui.colors.border,
    backgroundColor: ui.colors.card
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "600"
  },
  addButton: {
    top: -18,
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: ui.colors.red,
    shadowColor: ui.colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5
  },
  addText: {
    marginTop: 1,
    fontSize: 10,
    color: "#fff",
    fontWeight: "700"
  }
});

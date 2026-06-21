import { Ionicons } from "@expo/vector-icons";
import { BottomTabBarButtonProps, createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Pressable, StyleSheet, Text, View } from "react-native";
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
      <Stack.Screen name="Compose" component={ComposeScreen} options={{ presentation: "transparentModal", contentStyle: { backgroundColor: "transparent" } }} />
      <Stack.Group screenOptions={{ presentation: "modal" }}>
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
        tabBarItemStyle: styles.tabItem,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ color }) => route.name === "Add" ? null : <Ionicons name={iconForTab(route.name)} color={color} size={18} />,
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
    <View style={styles.addSlot}>
      <Pressable {...props} style={styles.addButton}>
        <Ionicons name="add" size={26} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 12,
    height: ui.size.footer,
    paddingTop: 8,
    paddingBottom: 8,
    paddingHorizontal: 6,
    borderTopWidth: 0,
    borderWidth: 1,
    borderColor: ui.colors.border,
    borderRadius: 24,
    backgroundColor: ui.colors.card,
    shadowColor: ui.colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4
  },
  tabItem: {
    minHeight: 44
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: "500",
    paddingBottom: 2
  },
  addSlot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  addButton: {
    top: -20,
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: ui.colors.red,
    shadowColor: ui.colors.shadowFloat,
    shadowOpacity: 1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5
  }
});

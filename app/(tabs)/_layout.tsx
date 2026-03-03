// // app/(tabs)/_layout.tsx
// // tab layout - defines bottom tab navigation
// import { Tabs } from "expo-router";
// import { Ionicons } from "@expo/vector-icons";


// export default function TabLayout() {
//   return (
//     <Tabs
//       screenOptions={{
//         // hide the header - we'll add our own in each screen
//         headerShown: false,
//         // tab bar styling
//         tabBarStyle: {
//           backgroundColor: "#16161D",
//           borderTopColor: "#2A2A35",
//           borderTopWidth: 1,
//           paddingBottom: 8,
//           paddingTop: 12,
//           height: 70,
//         },
//         // active/inactive colors
//         tabBarActiveTintColor: "#14F195",
//         tabBarInactiveTintColor: "#6B7280",
//       }}
//     >
//       {/* each Tab.Screen corresponds to a file in (tabs) folder */}
//       <Tabs.Screen
//         name="index"
//         options={{
//           title: "Wallet",
//           tabBarIcon: ({ color, size }) => (
//             <Ionicons name="wallet" size={size} color={color} />
//           ),
//         }}
//       />
//       <Tabs.Screen
//         name="swap"
//         options={{
//           title: "Swap",
//           tabBarIcon: ({ color, size }) => (
//             <Ionicons name="swap-horizontal" size={size} color={color} />
//           ),
//         }}
//       />
//       <Tabs.Screen
//         name="settings"
//         options={{
//           title: "Settings",
//           tabBarIcon: ({ color, size }) => (
//             <Ionicons name="settings" size={size} color={color} />
//           ),
//         }}
//       />
//     </Tabs>
//   );
// }

import { Tabs } from "expo-router";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const C = {
  border:    "#1E2330",
  accent:    "#00FFA3",
  accentDim: "#00FFA318",
  textSec:   "#6B7280",
};

function TabIcon({ name, label, focused }: {
  name: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  focused: boolean;
}) {
  return (
    <View style={[styles.tabItem, focused && styles.tabItemActive]} className="p-4">
      <Ionicons size={20} name={name} color={focused ? C.accent : C.textSec} />
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown:      false,
        tabBarShowLabel:  false,
        tabBarStyle:      styles.tabBar,
        tabBarBackground: () => (
          <View style={[StyleSheet.absoluteFill, styles.tabBarBg]} />
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="wallet-outline" label="Wallet" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="swap"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="swap-horizontal-outline" label="Swap" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="settings-outline" label="Setting" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position:        "absolute",
    bottom:          20,
    left:            20,
    right:           20,
    height:          64,
    borderRadius:    32,
    borderWidth:     1,
    borderColor:     C.border,
    backgroundColor: "transparent",
    elevation:       0,
    shadowColor:     "#000",
    shadowOffset:    { width: 0, height: 8 },
    shadowOpacity:   0.5,
    shadowRadius:    20,
    paddingBottom:   0,
    paddingTop:      0,
    paddingRight:4,
    paddingLeft:4
  },
  tabBarBg: {
    backgroundColor: "#111318F0",
    borderRadius:    32,
  },
  tabItem: {
    alignItems:        "center",
    justifyContent:    "center",
    gap:               4,
    paddingHorizontal: 16,
    paddingVertical:   8,
    borderRadius:      24,
    minWidth:          72,
  },
  tabItemActive:  { backgroundColor: C.accentDim },
  tabLabel:       { fontSize: 11, fontWeight: "600", color: C.textSec },
  tabLabelActive: { color: C.accent },
});
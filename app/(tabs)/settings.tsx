import { View, Text, TouchableOpacity, Switch, ScrollView, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { shortenAddress } from "@/utils";
import Toast from "react-native-toast-message";
import * as Clipboard from 'expo-clipboard';

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [biometrics, setBiometrics] = useState(false);

  const copyAddress = async () => await Clipboard.setStringAsync('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zDEtABm');

  return (
    <SafeAreaView className="flex-1 bg-[#0a0a0f] p-3">
      <ScrollView className="flex-1 px-6 pt-6" contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View className="mb-8">
          <Text className="text-4xl font-black text-white mb-2">Settings</Text>
          <Text className="text-gray-400 text-lg">Customize your experience</Text>
        </View>

        {/* Wallet Section */}
        <View className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-6 shadow-2xl shadow-black/40">
          <Text className="text-white text-xl font-bold mb-4">Wallet</Text>
          <TouchableOpacity className="flex-row items-center p-4 bg-white/10 rounded-2xl mb-4" onPress={copyAddress}>
            <Ionicons name="wallet" size={24} color="#10b981" className="mr-4" />
            <View className="flex-1">
              <Text className="text-white font-semibold text-base mb-1">{shortenAddress("9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zDEtABm")}</Text>
              <Text className="text-gray-500 text-sm">Active Wallet</Text>
            </View>
            <Ionicons name="copy-outline" size={20} color="#9CA3AF" />
          </TouchableOpacity>
          <TouchableOpacity className="flex-row items-center p-4 bg-white/10 rounded-2xl">
            <Ionicons name="add-circle-outline" size={24} color="#f59e0b" className="mr-4" />
            <Text className="text-white font-semibold text-base">Add Wallet</Text>
          </TouchableOpacity>
        </View>

        {/* Preferences */}
        <View className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-6 shadow-2xl shadow-black/40">
          <Text className="text-white text-xl font-bold mb-6">Preferences</Text>
          
          {/* Notifications Toggle */}
          <View className="flex-row justify-between items-center py-4 border-b border-white/10">
            <View>
              <Text className="text-white font-semibold text-lg mb-1">Push Notifications</Text>
              <Text className="text-gray-500 text-base">Lending updates & rewards</Text>
            </View>
            <Switch value={notifications} onValueChange={setNotifications} trackColor={{ true: "#10b981" }} />
          </View>

          {/* Dark Mode */}
          <View className="flex-row justify-between items-center py-4 border-b border-white/10">
            <View>
              <Text className="text-white font-semibold text-lg mb-1">Dark Mode</Text>
              <Text className="text-gray-500 text-base">Automatic / Always</Text>
            </View>
            <Switch value={darkMode} onValueChange={setDarkMode} trackColor={{ true: "#8b5cf6" }} />
          </View>

          {/* Biometrics */}
          <View className="flex-row justify-between items-center py-4">
            <View>
              <Text className="text-white font-semibold text-lg mb-1">Biometrics</Text>
              <Text className="text-gray-500 text-base">Secure app access</Text>
            </View>
            <Switch value={biometrics} onValueChange={setBiometrics} trackColor={{ true: "#f59e0b" }} />
          </View>
        </View>

        {/* Security & Network */}
        <View className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-8 shadow-2xl shadow-black/40">
          <Text className="text-white text-xl font-bold mb-6">Security</Text>
          <TouchableOpacity className="flex-row items-center p-4 bg-white/10 rounded-2xl mb-4">
            <Ionicons name="shield-checkmark-outline" size={24} color="#10b981" className="mr-4" />
            <Text className="text-white font-semibold text-base flex-1">Transaction Simulation</Text>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>
          <TouchableOpacity className="flex-row items-center p-4 bg-white/10 rounded-2xl">
            <Ionicons name="globe-outline" size={24} color="#3b82f6" className="mr-4" />
            <Text className="text-white font-semibold text-base flex-1">Network: Mainnet</Text>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Premium CTA Button */}
        {/* <LinearGradient
          colors={['#8b5cf6', '#ec4899']}
          className="p-5 rounded-3xl items-center shadow-2xl shadow-purple-500/50 mb-4"
        >
          <Text className="text-xl font-bold text-white">Upgrade to Pro</Text>
        </LinearGradient> */}

        {/* Logout */}
        <TouchableOpacity className="p-4 rounded-2xl bg-white/5 border border-red-500/30 items-center">
          <Text className="text-red-400 font-semibold text-lg">Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView> 
  );
}

import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Toast from "react-native-toast-message";
import { useWalletStore } from "@/services/wallet-store";
import { useWallet } from "@/hooks/useWallet";
import { ConnectButton } from "@/components/ConnectButton";
export default function SwapScreen() {
  const [fromAmount, setFromAmount] = useState("100");
  const [isSwapping, setIsSwapping] = useState(false);
  const [toAmount, setToAmount] = useState("0.28014");
  const [fromToken, setFromToken] = useState("USDC");
  const [toToken, setToToken] = useState("SOL");
  const { walletPublicKey } = useWalletStore();
  const { connect, disconnect, connected, connecting, publicKey } = useWallet();

  const swapTokens = () => {
    const tempToken = fromToken;
    const tempAmount = fromAmount;
    setFromToken(toToken);
    setToAmount(fromAmount);
    setToToken(tempToken);
    setFromAmount(toAmount);
  };

  const handleSwap = () => {
    if (!fromAmount || parseFloat(fromAmount) <= 0) {
      Alert.alert("Error", "Enter valid amount");
      return;
    }
    Alert.alert("Success", `Swapped ${fromAmount} ${fromToken} → ${toAmount} ${toToken}`);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0a0a0f] p-2" style={{ paddingTop: 50 }}  >
      {/* <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 140 }}> */}
      {/* Header */}
      <View className="mb-8">
        <Text className="text-4xl font-black text-white mb-2">Swap</Text>
        <Text className="text-gray-400 text-lg">Trade tokens instantly</Text>
      </View>

      {/* From Token - Premium Glass */}
      <View className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 mb-4 shadow-2xl shadow-black/40">
        <View className="flex-row justify-between items-center mb-4">
          <TouchableOpacity className="flex-row items-center bg-white/10 p-3 rounded-2xl border border-white/20 pr-4">
            <LinearGradient
              colors={['#a855f7', '#ec4899']}
              className="w-10 h-10 rounded-xl items-center justify-center mr-3"
            >
              <Text className="text-white font-bold text-base">$</Text>
            </LinearGradient>
            <Text className="text-white font-semibold text-xl mr-2 uppercase">{fromToken}</Text>
            <Ionicons name="chevron-down" size={20} color="#9CA3AF" />
          </TouchableOpacity>
          <TextInput
            className="text-5xl font-light text-white text-right ml-6"
            value={fromAmount}
            onChangeText={setFromAmount}
            keyboardType="decimal-pad"
            placeholder="0.0"
            placeholderTextColor="#6B7280"
          />
        </View>
        <View className="flex-row justify-between">
          <Text className="text-gray-500 text-base">Balance: 0.0661 USDC</Text>
          <Text className="text-gray-400 text-lg font-medium">$499.75</Text>
        </View>
      </View>

      {/* Swap Button */}
      <View className="items-center -mt-3 mb-1 z-10">
        <TouchableOpacity
          className="w-14 h-14 bg-[#0a0a0f] border-4 border-white/20 rounded-2xl items-center justify-center shadow-2xl shadow-black"
          onPress={swapTokens}
        >
          <Ionicons name="arrow-down" size={24} color="#F3F4F6" />
        </TouchableOpacity>
      </View>

      {/* To Token */}
      <View className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 pt-0 mb-10 shadow-2xl shadow-black/40">
        <View className="flex-row justify-between items-center mb-4">
          <TouchableOpacity className="flex-row items-center bg-white/10 p-3 rounded-2xl border border-white/20 pr-4">
            <LinearGradient
              colors={['#3b82f6', '#1d4ed8']}
              className="w-10 h-10 rounded-xl items-center justify-center mr-3"
            >
              <Text className="text-white font-bold text-base">S</Text>
            </LinearGradient>
            <Text className="text-white font-semibold text-xl mr-2 uppercase">{toToken}</Text>
            <Ionicons name="chevron-down" size={20} color="#9CA3AF" />
          </TouchableOpacity>
          <TextInput
            className="text-5xl font-light text-white text-right ml-6"
            value={toAmount}
            onChangeText={setToAmount}
            keyboardType="decimal-pad"
            placeholder="0.0"
            placeholderTextColor="#6B7280"
          />
        </View>
        <View className="flex-row justify-between">
          <Text className="text-gray-500 text-base">Balance: 250 SOL</Text>
          <Text className="text-gray-400 text-lg font-medium">$499.42</Text>
        </View>
      </View>

<ConnectButton
                connected={connected}
                connecting={connecting}
                publicKey={publicKey?.toBase58() ?? null}
                onConnect={connect}
                onDisconnect={disconnect}
              />

      {/* Premium Swap Button */}
      {/* <View className="p-2">
      <LinearGradient
        colors={['#14b8a6', '#10b981']}  // teal-400 to emerald-400
        className="p-4 rounded-full items-center shadow-3xl shadow-emerald-500/50 mb-6 self-stretch active:opacity-90"
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      // onPress={handleSwap}  // Add onPress
      >
        <Text className="text-xl font-bold text-gray-800">↓ Swap</Text>
      </LinearGradient>
      </View> */}
      <View className="p-2 mb-4">
  {walletPublicKey ? (
    <TouchableOpacity
      className="p-4 rounded-full items-center shadow-3xl shadow-emerald-500/50 self-stretch active:opacity-90"
      onPress={() => {
        setIsSwapping(true);
        setTimeout(() => {
          Toast.show({
            type: 'success',
            text1: 'Swap Successful!',
            text2: `${fromAmount} ${fromToken} → ${toAmount} ${toToken}`,
          });
          setIsSwapping(false);
        }, 1500);
      }}
      disabled={isSwapping}
    >
      <LinearGradient
        colors={isSwapping ? ['#9ca3af', '#6b7280'] : ['#14b8a6', '#10b981']}
        className="p-4 rounded-full items-center flex-1"
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text className={`text-xl font-bold ${isSwapping ? 'text-gray-300' : 'text-gray-800'}`}>
          {isSwapping ? 'Swapping...' : `↓ Swap ${fromAmount || ''} ${fromToken}`}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  ) : (
    <LinearGradient
      colors={['#6b7280', '#9ca3af']}
      className="p-4 rounded-full items-center shadow-3xl shadow-gray-500/30 self-stretch"
    >
      <Text className="text-xl font-bold text-gray-200">Connect Wallet</Text>

    </LinearGradient>
  )}
</View>
{/* Premium Swap Button - Pro Flow */}
<View className="p-2">
  {walletPublicKey ? (
    <TouchableOpacity
      className="active:opacity-90"
      onPress={() => {
        setIsSwapping(true);
        setTimeout(() => {
          Toast.show({
            type: 'success',
            text1: 'Swap Executed!',
            text2: `${fromAmount} ${fromToken} → ${toAmount} ${toToken}`,
          });
          setIsSwapping(false);
        }, 1500);
      }}
      disabled={isSwapping}
    >
      <LinearGradient
        colors={isSwapping ? ['#9ca3af', '#6b7280'] : ['#14b8a6', '#10b981']}
        className="p-4 rounded-full items-center shadow-3xl shadow-emerald-500/50 self-stretch"
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text className={`text-xl font-bold ${isSwapping ? 'text-gray-300' : 'text-gray-800'}`}>
          {isSwapping ? '⏳ Swapping...' : `↓ Swap ${fromAmount || ''} ${fromToken}`}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  ) : (
    <LinearGradient
      colors={['#6b7280', '#9ca3af']}
      className="p-4 rounded-full items-center shadow-3xl shadow-gray-500/30 self-stretch flex flex-row"
    >
      <Ionicons name="add-circle-outline" size={24} color="#f59e0b" className="mr-4" />
      <Text className="text-xl font-bold text-gray-200">Connect Wallet</Text>
    </LinearGradient>
  )}
</View>


      {/* Route Info */}
      <View className="bg-white/5 p-5 rounded-2xl border border-white/10 shadow-xl shadow-black/20">
        <Text className="text-gray-500 text-sm mb-2">Best Route</Text>
        <View className="flex-row items-center">
          <View className="w-2 h-2 bg-purple-400 rounded-full mr-2" />
          <Text className="text-white font-semibold text-base">USDC → SOL via Jupiter</Text>
        </View>
      </View>
      {/* </ScrollView> */}
    </SafeAreaView>
  );
}

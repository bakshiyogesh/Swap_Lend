import {
  View, Text, TouchableOpacity,
  ScrollView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView }  from 'react-native-safe-area-context';
import { StatusBar }     from 'expo-status-bar';
import { useWallet }     from '@/hooks/useWallet';
import { styles } from '@/components/swap/styles';
import { SwapUI } from '@/components/swap/swap-screen';
import { useWalletStore } from '@/services/wallet-store';



function WalletScreen({ onConnect, connecting, error,connected }: {
  onConnect: () => void;
  connecting: boolean;
  error: string | null;
  connected:boolean
}) {
  return (
    <View style={styles.connectContainer}>
      <View style={styles.heroSection}>
        <View style={styles.logoRing}>
          <View style={styles.logoInner}>
            <Text style={styles.logoGlyph}>⬡</Text>
          </View>
        </View>
        <Text style={styles.heroTitle}>SwapLend</Text>
        <Text style={styles.heroSub}>
          Swap any token on Solana.{'\n'}Best price via Jupiter routing.
        </Text>
      </View>

      <View style={styles.statsRow}>
        {[
          { label: 'Volume 24h', value: '$2.4B' },
          { label: 'Liquidity',  value: '$890M' },
          { label: 'DEX Routes', value: '20+'   },
        ].map(s => (
          <View key={s.label} style={styles.statBox}>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.connectBtn, connecting && styles.connectBtnDisabled]}
        onPress={onConnect}
        disabled={connecting}
        activeOpacity={0.85}
      >
        {connecting ? (
          <ActivityIndicator color="#000" />
        ) : connected ?<Text style={styles.connectBtnText}>Disconnect Wallet</Text>:(
          <Text style={styles.connectBtnText}>Connect Wallet</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.disclaimer}>
        Uses Mobile Wallet Adapter.{'\n'}Your keys never leave your wallet.
      </Text>
    </View>
  );
}


export default function SwapPage() {
  const wallet = useWallet();
  const publicKey = useWalletStore((s) => s.walletPublicKey);
  console.log({publicKey,wallet});
  

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <StatusBar style="light" />
      {publicKey ? (
        <SwapUI wallet={wallet} />
      ) : (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <WalletScreen
            onConnect={wallet?.connected ? wallet?.disconnect:wallet.connect}
            connecting={wallet.connecting}
            error={wallet.error}
            connected={wallet.connected}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}


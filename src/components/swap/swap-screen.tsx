import { useSwap } from "@/hooks/useSwap";
import { useWallet } from "@/hooks/useWallet";
import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { TokenModal } from "./token-modal";
import { styles } from "./styles";
import { TokenPill } from "./token-pill";
import { C } from "@/constants";
import { useWalletStore } from "@/services/wallet-store";
import { shortenAddress } from "@/utils";

export function SwapUI({ wallet }: { wallet: ReturnType<typeof useWallet> }) {
  const swap = useSwap(wallet?.publicKey as any);
  const publicKey = useWalletStore((s) => s.walletPublicKey);

  const [showInModal,  setShowInModal]  = useState(false);
  const [showOutModal, setShowOutModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [tokenInBal,   setTokenInBal]   = useState<number>(0);
  const [tokenOutBal,  setTokenOutBal]  = useState<number>(0);

  // Fetch token balances when tokens change
  useEffect(() => {
    if (swap.tokenIn) {
      if (swap.tokenIn.symbol === 'SOL') {
        setTokenInBal(wallet?.solBalance);
      } else {
        wallet.fetchTokenBalance(swap.tokenIn.mint).then(setTokenInBal);
      }
    }
  }, [swap.tokenIn, wallet.solBalance]);

  useEffect(() => {
    if (swap.tokenOut) {
      if (swap.tokenOut.symbol === 'SOL') {
        setTokenOutBal(wallet.solBalance);
      } else {
        wallet.fetchTokenBalance(swap.tokenOut.mint).then(setTokenOutBal);
      }
    }
  }, [swap.tokenOut, wallet.solBalance]);

  console.log({wallet});
  

  const isQuoting  = swap.status === 'quoting';
  const isSwapping = swap.status === 'swapping';
  const isSuccess  = swap.status === 'success';
  const isError    = swap.status === 'error';
  const canSwap    = swap.status === 'ready' && !!swap.amountIn && !!swap.amountOut;

  const handleMaxIn = () => {
    const max = swap.tokenIn?.symbol === 'SOL'
      ? Math.max(0, tokenInBal - 0.01).toFixed(4)
      : tokenInBal.toFixed(4);
    swap.onAmountInChange(max);
  };

  const slippageOptions = [
    { label: '0.1%', bps: 10  },
    { label: '0.5%', bps: 50  },
    { label: '1.0%', bps: 100 },
  ];

  return (
    <ScrollView
      style={styles.swapScroll}
      contentContainerStyle={styles.swapContent}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header */}
      <View style={styles.swapHeader}>
        <View>
          <Text style={styles.swapTitle}>Swap</Text>
          {/* <Text style={styles.swapSub}>Powered by Jupiter</Text> */}
        </View>
        <View style={styles.headerRight}>
          {/* <TouchableOpacity style={styles.settingsBtn} onPress={() => setShowSettings(v => !v)}>
            <Text style={styles.settingsIcon}>⚙</Text>
          </TouchableOpacity> */}
          <TouchableOpacity style={styles.walletChip} >
            <View style={styles.walletDot} />
            <Text style={styles.walletChipText}>{wallet.shortAddress|| shortenAddress(publicKey || "")}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Settings panel */}
      {showSettings && (
        <View style={styles.settingsPanel}>
          <Text style={styles.settingsPanelTitle}>Slippage Tolerance</Text>
          <View style={styles.slippageRow}>
            {slippageOptions.map(opt => (
              <TouchableOpacity
                key={opt.bps}
                style={[styles.slippageChip, swap.slippageBps === opt.bps && styles.slippageChipActive]}
                onPress={() => swap.setSlippageBps(opt.bps)}
              >
                <Text style={[styles.slippageChipText, swap.slippageBps === opt.bps && styles.slippageChipTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Swap card */}
      <View style={styles.swapCard}>

        {/* You Pay */}
        <View style={styles.swapBox}>
          <Text style={styles.swapBoxLabel}>You Pay</Text>
          <View style={styles.swapBoxRow}>
            <TextInput
              style={styles.amountInput}
              value={swap.amountIn}
              onChangeText={swap.onAmountInChange}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={C.textMuted}
            />
            <TokenPill token={swap.tokenIn} onPress={() => setShowInModal(true)} />
          </View>
          <View style={styles.swapBoxFooter}>
            <Text style={styles.usdValue} />
            <TouchableOpacity onPress={handleMaxIn} style={styles.maxBtn}>
              <Text style={styles.maxBtnText}>
                {tokenInBal.toFixed(4)} {swap.tokenIn?.symbol ?? ''} · MAX
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Flip */}
        <TouchableOpacity style={styles.flipBtn} onPress={swap.flipTokens} activeOpacity={0.7}>
          <Text style={styles.flipIcon}>⇅</Text>
        </TouchableOpacity>

        {/* You Receive */}
        <View style={[styles.swapBox, styles.swapBoxBottom]}>
          <Text style={styles.swapBoxLabel}>You Receive</Text>
          <View style={styles.swapBoxRow}>
            {isQuoting ? (
              <ActivityIndicator color={C.accent} style={{ flex: 1, alignItems: 'flex-start' }} />
            ) : (
              <Text style={[styles.amountDisplay, { color: swap.amountOut ? C.accent : C.textMuted }]}>
                {swap.amountOut || '0.00'}
              </Text>
            )}
            <TokenPill token={swap.tokenOut} onPress={() => setShowOutModal(true)} />
          </View>
          <View style={styles.swapBoxFooter}>
            <Text style={styles.usdValue} />
            <Text style={styles.balanceText}>
              {tokenOutBal.toFixed(4)} {swap.tokenOut?.symbol ?? ''}
            </Text>
          </View>
        </View>
      </View>

      {/* Route info */}
      {swap.quote && !isQuoting && (
        <View style={styles.routeCard}>
          <View style={styles.routeRow}>
            <Text style={styles.routeLabel}>Rate</Text>
            <Text style={styles.routeValue}>
              1 {swap.tokenIn?.symbol} ≈{' '}
              {(parseFloat(swap.amountOut) / parseFloat(swap.amountIn)).toFixed(4)}{' '}
              {swap.tokenOut?.symbol}
            </Text>
          </View>
          <View style={styles.routeRow}>
            <Text style={styles.routeLabel}>Price Impact</Text>
            <Text style={[
              styles.routeValue,
              { color: parseFloat(swap.priceImpact ?? '0') > 1 ? C.danger : C.accentText },
            ]}>
              {swap.priceImpact}%
            </Text>
          </View>
          <View style={styles.routeRow}>
            <Text style={styles.routeLabel}>Slippage</Text>
            <Text style={styles.routeValue}>{swap.slippageBps / 100}%</Text>
          </View>
          <View style={styles.routeRow}>
            <Text style={styles.routeLabel}>Route</Text>
            <Text style={styles.routeValue} numberOfLines={1}>
              {swap.quote.routePlan.map(r => r.swapInfo.label).join(' → ')}
            </Text>
          </View>
          <View style={[styles.routeRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.routeLabel}>Min. Received</Text>
            <Text style={styles.routeValue}>
              {(Number(swap.quote.otherAmountThreshold) / Math.pow(10, swap.tokenOut?.decimals ?? 6)).toFixed(4)}{' '}
              {swap.tokenOut?.symbol}
            </Text>
          </View>
        </View>
      )}

      {/* Error */}
      {isError && swap.error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{swap.error}</Text>
        </View>
      )}

      {/* Success */}
      {isSuccess && swap.signature && (
        <TouchableOpacity
          style={styles.successBox}
          onPress={() => Linking.openURL(`https://solscan.io/tx/${swap.signature}`)}
        >
          <Text style={styles.successText}>✓ Swap confirmed</Text>
          <Text style={styles.successLink}>View on Solscan →</Text>
        </TouchableOpacity>
      )}

      {/* Swap button */}
      <TouchableOpacity
        style={[styles.swapBtn, !canSwap && !isSwapping && styles.swapBtnDisabled]}
        onPress={swap.executeSwap}
        disabled={!canSwap && !isSwapping}
        activeOpacity={0.85}
      >
        {isSwapping ? (
          <ActivityIndicator color="#000" />
        ) : (
          <Text style={[styles.swapBtnText, !canSwap && styles.swapBtnTextDisabled]}>
            {!swap.tokenIn || !swap.tokenOut
              ? 'Select tokens'
              : !swap.amountIn
              ? 'Enter an amount'
              : isQuoting
              ? 'Fetching best route…'
              : isError
              ? 'Retry'
              : 'Swap'}
          </Text>
        )}
      </TouchableOpacity>

      <View style={styles.jupiterBadge}>
        <Text style={styles.jupiterBadgeText}>Best route via </Text>
        <Text style={[styles.jupiterBadgeText, { color: C.jupiter, fontWeight: '700' }]}>Jupiter</Text>
      </View>

      {/* Token modals */}
      <TokenModal
        visible={showInModal}
        onSelect={swap.onSelectTokenIn}
        onClose={() => setShowInModal(false)}
        exclude={swap.tokenOut?.symbol}
      />
      <TokenModal
        visible={showOutModal}
        onSelect={swap.onSelectTokenOut}
        onClose={() => setShowOutModal(false)}
        exclude={swap.tokenIn?.symbol}
      />
    </ScrollView>
  );
}
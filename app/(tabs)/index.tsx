import React, { useState, useCallback } from "react";
import {
  View, Text, TouchableOpacity, TextInput,
  StyleSheet, ScrollView, ActivityIndicator,
  Platform, Linking,
} from "react-native";
import { SafeAreaView }    from "react-native-safe-area-context";
import { StatusBar }       from "expo-status-bar";
import { Ionicons }        from "@expo/vector-icons";
import { useFocusEffect }  from "expo-router";
import { useWallet }       from "@/hooks/useWallet";
import { useSwap }         from "@/hooks/useSwap";
import { useWalletAssets } from "@/hooks/useWalletAssests";
import { useWalletStore }  from "@/services/wallet-store";
import { PortfolioSheet }  from "@/components/wallet/portfolio";
import { TOKENS, Token }   from "@/constants";

const C = {
  bg:          "#0A0C10",
  surface:     "#111318",
  surfaceHigh: "#181C24",
  border:      "#1E2330",
  accent:      "#00FFA3",
  accentDim:   "#00FFA318",
  accentText:  "#00E691",
  textPrimary: "#F0F2F5",
  textSec:     "#6B7280",
  textMuted:   "#3D4452",
  danger:      "#FF4D6A",
  dangerDim:   "#FF4D6A18",
  jupiter:     "#E84142",
};

// ── Token pill ────────────────────────────────────────────────────────────────
function TokenPill({ token, onPress }: { token: Token | null; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.tokenPill} onPress={onPress} activeOpacity={0.8}>
      {token ? (
        <>
          <View style={[styles.tokenDot, { backgroundColor: token.logoColor }]} />
          <Text style={styles.tokenPillSymbol}>{token.symbol}</Text>
        </>
      ) : (
        <Text style={[styles.tokenPillSymbol, { color: C.accent }]}>Select</Text>
      )}
      <Ionicons name="chevron-down" size={12} color={C.textSec} />
    </TouchableOpacity>
  );
}

// ── Token modal ───────────────────────────────────────────────────────────────
function TokenModal({
  visible, onSelect, onClose, exclude,
}: {
  visible:  boolean;
  onSelect: (t: Token) => void;
  onClose:  () => void;
  exclude?: string;
}) {
  if (!visible) return null;
  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modalSheet}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Select Token</Text>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="close" size={20} color={C.textSec} />
          </TouchableOpacity>
        </View>
        <ScrollView>
          {TOKENS.filter((t) => t.symbol !== exclude).map((token) => (
            <TouchableOpacity
              key={token.mint}
              style={styles.tokenRow}
              onPress={() => { onSelect(token); onClose(); }}
              activeOpacity={0.7}
            >
              <View style={[styles.tokenRowDot, { backgroundColor: token.logoColor }]}>
                <Text style={styles.tokenRowDotText}>{token.symbol[0]}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.tokenRowSymbol}>{token.symbol}</Text>
                <Text style={styles.tokenRowName}>{token.name}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

// ── Connect screen ────────────────────────────────────────────────────────────
function ConnectScreen({ onConnect, connecting, error }: {
  onConnect:  () => void;
  connecting: boolean;
  error:      string | null;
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
          Swap any token on Solana.{"\n"}Lend & borrow with Marginfi.
        </Text>
      </View>

      <View style={styles.statsRow}>
        {[
          { label: "Volume 24h", value: "$2.4B" },
          { label: "Liquidity",  value: "$890M" },
          { label: "Routes",     value: "20+"   },
        ].map((s) => (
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
        style={[styles.connectBtn, connecting && { opacity: 0.6 }]}
        onPress={onConnect}
        disabled={connecting}
        activeOpacity={0.85}
      >
        {connecting
          ? <ActivityIndicator color="#000" />
          : <Text style={styles.connectBtnText}>Connect Wallet</Text>
        }
      </TouchableOpacity>
      <Text style={styles.connectHint}>Opens your installed Solana wallet</Text>
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function SwapScreen() {
  const wallet   = useWallet();
  const storeKey = useWalletStore((s) => s.walletPublicKey);

  const selectedTokenMint    = useWalletStore((s) => s.selectedTokenMint);
  const setSelectedTokenMint = useWalletStore((s) => s.setSelectedTokenMint);

  const swap = useSwap(wallet);

  const { assets, totalUsd, loading, refreshing, refresh } =
    useWalletAssets(wallet.publicKey, wallet.connection);

  const [showInModal,    setShowInModal]    = useState(false);
  const [showOutModal,   setShowOutModal]   = useState(false);
  const [showSettings,   setShowSettings]   = useState(false);
  const [showPortfolio,  setShowPortfolio]  = useState(false);
  const [tokenInBal,     setTokenInBal]     = useState(0);
  const [tokenOutBal,    setTokenOutBal]    = useState(0);

  // ── Pre-select token from portfolio shortcut ──────────────────────────────
  useFocusEffect(
    useCallback(() => {
      if (selectedTokenMint) {
        const token = TOKENS.find((t) => t.mint === selectedTokenMint);
        if (token) swap.onSelectTokenIn(token);
        setSelectedTokenMint(null);
      }
    }, [selectedTokenMint])
  );

  // ── Fetch token balances ──────────────────────────────────────────────────
  React.useEffect(() => {
    if (swap.tokenIn) {
      wallet.fetchTokenBalance(swap.tokenIn.mint).then(setTokenInBal);
    }
  }, [swap.tokenIn, storeKey]);

  React.useEffect(() => {
    if (swap.tokenOut) {
      wallet.fetchTokenBalance(swap.tokenOut.mint).then(setTokenOutBal);
    }
  }, [swap.tokenOut, storeKey]);

  const slippageOptions = [
    { label: "0.1%", bps: 10  },
    { label: "0.5%", bps: 50  },
    { label: "1.0%", bps: 100 },
  ];

  const isQuoting  = swap.status === "quoting";
  const isSwapping = swap.status === "swapping";
  const isSuccess  = swap.status === "success";
  const isError    = swap.status === "error";
  const canSwap    = swap.status === "ready" && !!swap.amountIn && !!swap.amountOut;

  const handleMaxIn = () => {
    const max = swap.tokenIn?.symbol === "SOL"
      ? Math.max(0, tokenInBal - 0.01).toFixed(4)
      : tokenInBal.toFixed(4);
    swap.onAmountInChange(max);
  };

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <StatusBar style="light" />

      {!storeKey ? (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <ConnectScreen
            onConnect={wallet.connect}
            connecting={wallet.connecting}
            error={wallet.error}
          />
        </ScrollView>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Header ─────────────────────────────────────────────────────── */}
          <View style={styles.header}>
            <View>
              <Text style={styles.pageTitle}>Swap</Text>
              <Text style={styles.pageSub}>Powered by Jupiter</Text>
            </View>
            <View style={styles.headerRight}>
              <TouchableOpacity
                style={styles.settingsBtn}
                onPress={() => setShowSettings((v) => !v)}
              >
                <Ionicons name="options-outline" size={18} color={C.textSec} />
              </TouchableOpacity>

              {/* Wallet chip → opens portfolio sheet */}
              <TouchableOpacity
                style={styles.walletChip}
                onPress={() => setShowPortfolio(true)}
                activeOpacity={0.8}
              >
                <View style={styles.walletDot} />
                <Text style={styles.walletChipText}>
                  {storeKey.slice(0, 4)}...{storeKey.slice(-4)}
                </Text>
                <Ionicons name="chevron-down" size={10} color={C.accentText} />
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Slippage settings ───────────────────────────────────────────── */}
          {showSettings && (
            <View style={styles.settingsPanel}>
              <Text style={styles.settingsPanelTitle}>Slippage Tolerance</Text>
              <View style={styles.slippageRow}>
                {slippageOptions.map((opt) => (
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

          {/* ── Swap card ───────────────────────────────────────────────────── */}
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
                <TouchableOpacity onPress={handleMaxIn}>
                  <Text style={styles.maxBtn}>
                    {tokenInBal.toFixed(4)} {swap.tokenIn?.symbol} · MAX
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Flip */}
            <TouchableOpacity style={styles.flipBtn} onPress={swap.flipTokens} activeOpacity={0.7}>
              <Ionicons name="swap-vertical" size={18} color={C.accent} />
            </TouchableOpacity>

            {/* You Receive */}
            <View style={[styles.swapBox, { borderBottomWidth: 0 }]}>
              <Text style={styles.swapBoxLabel}>You Receive</Text>
              <View style={styles.swapBoxRow}>
                {isQuoting ? (
                  <ActivityIndicator color={C.accent} style={{ flex: 1 }} />
                ) : (
                  <Text style={[styles.amountDisplay, { color: swap.amountOut ? C.accent : C.textMuted }]}>
                    {swap.amountOut || "0.00"}
                  </Text>
                )}
                <TokenPill token={swap.tokenOut} onPress={() => setShowOutModal(true)} />
              </View>
              <View style={styles.swapBoxFooter}>
                <Text style={styles.usdValue} />
                <Text style={styles.balText}>
                  {tokenOutBal.toFixed(4)} {swap.tokenOut?.symbol}
                </Text>
              </View>
            </View>
          </View>

          {/* ── Route info ──────────────────────────────────────────────────── */}
          {swap.quote && !isQuoting && (
            <View style={styles.routeCard}>
              <View style={styles.routeRow}>
                <Text style={styles.routeLabel}>Rate</Text>
                <Text style={styles.routeValue}>
                  1 {swap.tokenIn?.symbol} ≈ {(parseFloat(swap.amountOut) / parseFloat(swap.amountIn)).toFixed(4)} {swap.tokenOut?.symbol}
                </Text>
              </View>
              <View style={styles.routeRow}>
                <Text style={styles.routeLabel}>Price Impact</Text>
                <Text style={[styles.routeValue, { color: parseFloat(swap.priceImpact ?? "0") > 1 ? C.danger : C.accentText }]}>
                  {swap.priceImpact}%
                </Text>
              </View>
              <View style={styles.routeRow}>
                <Text style={styles.routeLabel}>Min. Received</Text>
                <Text style={styles.routeValue}>
                  {(Number(swap.quote.otherAmountThreshold) / Math.pow(10, swap.tokenOut?.decimals ?? 6)).toFixed(4)} {swap.tokenOut?.symbol}
                </Text>
              </View>
              <View style={[styles.routeRow, { borderBottomWidth: 0 }]}>
                <Text style={styles.routeLabel}>Route</Text>
                <Text style={styles.routeValue} numberOfLines={1}>
                  {swap.quote.routePlan.map((r) => r.swapInfo.label).join(" → ")}
                </Text>
              </View>
            </View>
          )}

          {/* ── Error ───────────────────────────────────────────────────────── */}
          {isError && swap.error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{swap.error}</Text>
            </View>
          )}

          {/* ── Success ─────────────────────────────────────────────────────── */}
          {isSuccess && swap.signature && (
            <TouchableOpacity
              style={styles.successBox}
              onPress={() => Linking.openURL(`https://solscan.io/tx/${swap.signature}`)}
            >
              <Text style={styles.successText}>✓ Swap confirmed</Text>
              <Text style={styles.successLink}>View on Solscan →</Text>
            </TouchableOpacity>
          )}

          {/* ── Swap button ─────────────────────────────────────────────────── */}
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
                {!swap.tokenIn || !swap.tokenOut ? "Select tokens"
                  : !swap.amountIn ? "Enter an amount"
                  : isQuoting     ? "Fetching best route…"
                  : isError       ? "Retry"
                  : "Swap"}
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.jupiterBadge}>
            <Text style={styles.jupiterBadgeText}>Best route via </Text>
            <Text style={[styles.jupiterBadgeText, { color: C.jupiter, fontWeight: "700" }]}>Jupiter</Text>
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>
      )}

      {/* ── Token modals ──────────────────────────────────────────────────────── */}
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

      {/* ── Portfolio sheet ───────────────────────────────────────────────────── */}
      <PortfolioSheet
        visible={showPortfolio}
        onClose={() => setShowPortfolio(false)}
        assets={assets}
        totalUsd={totalUsd}
        loading={loading}
        onRefresh={refresh}
      />
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root:    { flex: 1, backgroundColor: C.bg },
  scroll:  { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 8 },

  header:      { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  pageTitle:   { fontSize: 24, fontWeight: "800", color: C.textPrimary, letterSpacing: -0.3 },
  pageSub:     { fontSize: 11, color: C.textSec, marginTop: 2 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },

  settingsBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.border,
    alignItems: "center", justifyContent: "center",
  },
  walletChip: {
    flexDirection: "row", alignItems: "center", gap: 5,
    backgroundColor: C.accentDim, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 7,
    borderWidth: 1, borderColor: C.accent + "33",
  },
  walletDot:      { width: 6, height: 6, borderRadius: 3, backgroundColor: C.accent },
  walletChipText: { fontSize: 11, color: C.accentText, fontWeight: "600" },

  settingsPanel: {
    backgroundColor: C.surface, borderRadius: 14,
    borderWidth: 1, borderColor: C.border,
    padding: 14, marginBottom: 12,
  },
  settingsPanelTitle: { fontSize: 12, color: C.textSec, marginBottom: 10, fontWeight: "600" },
  slippageRow:        { flexDirection: "row", gap: 8 },
  slippageChip: {
    flex: 1, paddingVertical: 9, borderRadius: 8,
    borderWidth: 1, borderColor: C.border,
    backgroundColor: C.surfaceHigh, alignItems: "center",
  },
  slippageChipActive:     { borderColor: C.accent, backgroundColor: C.accentDim },
  slippageChipText:       { fontSize: 13, color: C.textSec, fontWeight: "600" },
  slippageChipTextActive: { color: C.accent },

  swapCard: {
    backgroundColor: C.surface, borderRadius: 20,
    borderWidth: 1, borderColor: C.border,
    overflow: "visible", marginBottom: 12,
  },
  swapBox:       { padding: 16, borderBottomWidth: 1, borderBottomColor: C.border },
  swapBoxLabel:  { fontSize: 11, color: C.textSec, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 10 },
  swapBoxRow:    { flexDirection: "row", alignItems: "center", gap: 8 },
  swapBoxFooter: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  usdValue:      { fontSize: 12, color: C.textMuted },
  maxBtn:        { fontSize: 12, color: C.accentText, fontWeight: "600" },
  balText:       { fontSize: 12, color: C.textSec },

  amountInput: {
    flex: 1, fontSize: 28, fontWeight: "700", color: C.textPrimary, padding: 0,
    ...Platform.select({ android: { includeFontPadding: false } }),
  },
  amountDisplay: { flex: 1, fontSize: 28, fontWeight: "700" },

  tokenPill: {
    flexDirection: "row", alignItems: "center", gap: 6,
    backgroundColor: C.surfaceHigh, borderRadius: 24,
    borderWidth: 1, borderColor: C.border,
    paddingHorizontal: 12, paddingVertical: 8,
  },
  tokenDot:        { width: 8, height: 8, borderRadius: 4 },
  tokenPillSymbol: { fontSize: 14, fontWeight: "700", color: C.textPrimary },

  flipBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: C.surfaceHigh,
    borderWidth: 1.5, borderColor: C.border,
    alignItems: "center", justifyContent: "center",
    alignSelf: "center", marginVertical: -20, zIndex: 10,
  },

  routeCard: {
    backgroundColor: C.surface, borderRadius: 14,
    borderWidth: 1, borderColor: C.border,
    paddingHorizontal: 14, marginBottom: 12,
  },
  routeRow: {
    flexDirection: "row", justifyContent: "space-between",
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border,
  },
  routeLabel: { fontSize: 13, color: C.textSec },
  routeValue: { fontSize: 13, color: C.textPrimary, fontWeight: "600", maxWidth: "55%" },

  errorBox:   { backgroundColor: C.dangerDim, borderRadius: 12, borderWidth: 1, borderColor: C.danger + "44", padding: 12, marginBottom: 12 },
  errorText:  { color: C.danger, fontSize: 13, textAlign: "center" },
  successBox: { backgroundColor: C.accentDim, borderRadius: 12, borderWidth: 1, borderColor: C.accent + "44", padding: 12, marginBottom: 12, alignItems: "center", gap: 4 },
  successText:{ color: C.accent, fontSize: 14, fontWeight: "700" },
  successLink:{ color: C.accentText, fontSize: 12 },

  swapBtn:             { backgroundColor: C.accent, borderRadius: 16, paddingVertical: 17, alignItems: "center", marginBottom: 12 },
  swapBtnDisabled:     { backgroundColor: C.surfaceHigh },
  swapBtnText:         { fontSize: 16, fontWeight: "800", color: "#000" },
  swapBtnTextDisabled: { color: C.textMuted },

  jupiterBadge:     { flexDirection: "row", justifyContent: "center" },
  jupiterBadgeText: { fontSize: 11, color: C.textMuted },

  // connect screen
  connectContainer: { flex: 1, paddingHorizontal: 24, paddingBottom: 40 },
  heroSection:      { alignItems: "center", paddingTop: 48, paddingBottom: 32 },
  logoRing: {
    width: 88, height: 88, borderRadius: 44,
    borderWidth: 1.5, borderColor: C.accent + "44",
    alignItems: "center", justifyContent: "center", marginBottom: 20,
  },
  logoInner: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: C.accentDim, alignItems: "center", justifyContent: "center",
  },
  logoGlyph:    { fontSize: 32, color: C.accent },
  heroTitle:    { fontSize: 30, fontWeight: "800", color: C.textPrimary, letterSpacing: -0.5 },
  heroSub:      { fontSize: 14, color: C.textSec, textAlign: "center", marginTop: 8, lineHeight: 22 },
  statsRow:     { flexDirection: "row", gap: 10, marginBottom: 32 },
  statBox:      { flex: 1, backgroundColor: C.surface, borderRadius: 12, borderWidth: 1, borderColor: C.border, paddingVertical: 14, alignItems: "center" },
  statValue:    { fontSize: 16, fontWeight: "700", color: C.accent },
  statLabel:    { fontSize: 11, color: C.textSec, marginTop: 2 },
  connectBtn:   { backgroundColor: C.accent, borderRadius: 16, paddingVertical: 17, alignItems: "center", marginBottom: 10 },
  connectBtnText: { fontSize: 16, fontWeight: "800", color: "#000" },
  connectHint:  { textAlign: "center", color: C.textMuted, fontSize: 11 },

  // token modal
  modalOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "#000000CC", justifyContent: "flex-end", zIndex: 100 },
  modalSheet:   { backgroundColor: C.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, borderColor: C.border, maxHeight: "70%", paddingBottom: 32 },
  modalHeader:  { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 18, borderBottomWidth: 1, borderBottomColor: C.border },
  modalTitle:   { fontSize: 16, fontWeight: "700", color: C.textPrimary },
  tokenRow:     { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border },
  tokenRowDot:  { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  tokenRowDotText: { fontSize: 14, fontWeight: "800", color: "#fff" },
  tokenRowSymbol:  { fontSize: 15, fontWeight: "700", color: C.textPrimary },
  tokenRowName:    { fontSize: 12, color: C.textSec, marginTop: 1 },

  dangerDim: C.dangerDim,
});
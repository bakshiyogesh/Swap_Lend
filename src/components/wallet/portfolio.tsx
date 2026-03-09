import React from "react";
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Platform,
} from "react-native";
import Animated, {
  useSharedValue, useAnimatedStyle,
  withTiming, withSpring, Easing, interpolate,
} from "react-native-reanimated";
import { Ionicons }        from "@expo/vector-icons";
import { router }          from "expo-router";
import { useWalletStore }  from "@/services/wallet-store";
import type { TokenAsset } from "@/hooks/useWalletAssests";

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
  lend:        "#7C6AF5",
  lendDim:     "#7C6AF518",
};

function fmtUsd(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
}
function fmtBal(n: number, decimals: number) {
  if (n === 0) return "0";
  if (n < 0.0001) return n.toExponential(2);
  return n.toFixed(Math.min(decimals, 4));
}

// ── Token row ─────────────────────────────────────────────────────────────────
function TokenRow({
  asset,
  onSwap,
  onLend,
}: {
  asset:  TokenAsset;
  onSwap: (mint: string) => void;
  onLend: (mint: string) => void;
}) {
  return (
    <View style={[rowStyles.row, asset.balance === 0 && rowStyles.dim]}>
      <View style={[rowStyles.logo, { backgroundColor: asset.logoColor }]}>
        <Text style={rowStyles.logoText}>{asset.symbol[0]}</Text>
      </View>
      <View style={rowStyles.info}>
        <Text style={rowStyles.symbol}>{asset.symbol}</Text>
        <Text style={rowStyles.balance}>
          {fmtBal(asset.balance, asset.decimals)} · {asset.usdValue > 0 ? fmtUsd(asset.usdValue) : "—"}
        </Text>
      </View>
      <View style={rowStyles.actions}>
        <TouchableOpacity
          style={rowStyles.actionBtn}
          onPress={() => onSwap(asset.mint)}
          activeOpacity={0.7}
        >
          <Ionicons name="swap-horizontal" size={12} color={C.accent} />
          <Text style={rowStyles.actionBtnText}>Swap</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[rowStyles.actionBtn, rowStyles.actionBtnLend]}
          onPress={() => onLend(asset.mint)}
          activeOpacity={0.7}
        >
          <Ionicons name="trending-up" size={12} color={C.lend} />
          <Text style={[rowStyles.actionBtnText, { color: C.lend }]}>Lend</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row:     { flexDirection: "row", alignItems: "center", paddingVertical: 10, gap: 10 },
  dim:     { opacity: 0.35 },
  logo:    { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  logoText:{ fontSize: 14, fontWeight: "800", color: "#fff" },
  info:    { flex: 1 },
  symbol:  { fontSize: 14, fontWeight: "700", color: C.textPrimary },
  balance: { fontSize: 11, color: C.textSec, marginTop: 2 },
  actions: { flexDirection: "row", gap: 6 },
  actionBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    backgroundColor: C.accentDim,
    borderRadius: 8, borderWidth: 1, borderColor: C.accent + "33",
    paddingHorizontal: 8, paddingVertical: 5,
  },
  actionBtnLend: {
    backgroundColor: C.lendDim,
    borderColor: C.lend + "33",
  },
  actionBtnText: { fontSize: 11, fontWeight: "700", color: C.accentText },
});

// ── Portfolio sheet ───────────────────────────────────────────────────────────
interface Props {
  visible:  boolean;
  onClose:  () => void;
  assets:   TokenAsset[];
  totalUsd: number;
  loading:  boolean;
  onRefresh: () => void;
}

export function PortfolioSheet({
  visible, onClose, assets, totalUsd, loading, onRefresh,
}: Props) {
  const setSelectedTokenMint = useWalletStore((s) => s.setSelectedTokenMint);
  const setSelectedBankMint  = useWalletStore((s) => s.setSelectedBankMint);
  const storeKey             = useWalletStore((s) => s.walletPublicKey);

  const progress   = useSharedValue(0);
  const translateY = useSharedValue(800);

  React.useEffect(() => {
    if (visible) {
      progress.value   = withTiming(1, { duration: 220 });
      translateY.value = withSpring(0, { damping: 22, stiffness: 220 });
    } else {
      progress.value   = withTiming(0, { duration: 200 });
      translateY.value = withTiming(800, { duration: 240, easing: Easing.in(Easing.ease) });
    }
  }, [visible]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0, 1]),
  }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handleSwap = (mint: string) => {
    setSelectedTokenMint(mint);
    onClose();
    router.navigate("/(tabs)/");
  };

  const handleLend = (mint: string) => {
    setSelectedBankMint(mint);
    onClose();
    router.navigate("/(tabs)/lend");
  };

  const shortKey = storeKey
    ? `${storeKey.slice(0, 4)}...${storeKey.slice(-4)}`
    : null;

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Backdrop */}
      <Animated.View style={[styles.backdrop, overlayStyle]}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />
      </Animated.View>

      {/* Sheet */}
      <Animated.View style={[styles.sheet, sheetStyle]}>
        {/* Handle */}
        <View style={styles.handle} />

        {/* Header */}
        <View style={styles.sheetHeader}>
          <View>
            <Text style={styles.sheetTitle}>Portfolio</Text>
            {shortKey && (
              <Text style={styles.sheetAddress}>{shortKey}</Text>
            )}
          </View>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="close" size={22} color={C.textSec} />
          </TouchableOpacity>
        </View>

        {/* Total balance */}
        <View style={styles.totalRow}>
          <View>
            <Text style={styles.totalLabel}>Total Value</Text>
            {loading
              ? <ActivityIndicator color={C.accent} style={{ marginTop: 4 }} />
              : <Text style={styles.totalAmount}>{fmtUsd(totalUsd)}</Text>
            }
          </View>
          <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh}>
            <Ionicons name="refresh-outline" size={16} color={C.textSec} />
            <Text style={styles.refreshText}>Refresh</Text>
          </TouchableOpacity>
        </View>

        {/* Token list */}
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {loading ? (
            <ActivityIndicator color={C.accent} style={{ padding: 24 }} />
          ) : assets.length === 0 ? (
            <Text style={styles.emptyText}>No tokens found</Text>
          ) : (
            assets.map((asset, i) => (
              <React.Fragment key={asset.mint}>
                <TokenRow
                  asset={asset}
                  onSwap={handleSwap}
                  onLend={handleLend}
                />
                {i < assets.length - 1 && <View style={styles.divider} />}
              </React.Fragment>
            ))
          )}
          <View style={{ height: 24 }} />
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "#000000BB" },
  sheet: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    backgroundColor: C.surface,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    borderWidth: 1, borderColor: C.border,
    maxHeight: "80%",
    paddingBottom: Platform.OS === "ios" ? 40 : 24,
  },
  handle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: C.border,
    alignSelf: "center", marginTop: 12, marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  sheetTitle:   { fontSize: 17, fontWeight: "800", color: C.textPrimary },
  sheetAddress: {
    fontSize: 11, color: C.textSec, marginTop: 2,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }),
  },

  totalRow: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  totalLabel:  { fontSize: 11, color: C.textSec, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.8 },
  totalAmount: { fontSize: 28, fontWeight: "800", color: C.textPrimary, letterSpacing: -0.5, marginTop: 2 },
  refreshBtn:  { flexDirection: "row", alignItems: "center", gap: 4 },
  refreshText: { fontSize: 12, color: C.textSec },

  list:        { flex: 1 },
  listContent: { paddingHorizontal: 20, paddingTop: 4 },
  divider:     { height: 1, backgroundColor: C.border },
  emptyText:   { textAlign: "center", color: C.textMuted, fontSize: 13, paddingVertical: 32 },
});
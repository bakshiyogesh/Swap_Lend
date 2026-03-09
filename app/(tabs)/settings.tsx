import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  interpolate,
  Easing,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useWalletStore } from "@/services/wallet-store";
import { useWallet } from "@/hooks/useWallet";
import Constants from "expo-constants";
import { Ionicons } from "@expo/vector-icons";
import { shortenAddress } from "@/utils";

// ── Theme ─────────────────────────────────────────────────────────────────────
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
};

// ── Accordion ─────────────────────────────────────────────────────────────────
function Accordion({
  title,
  icon,
  children,
  defaultOpen = false,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const progress = useSharedValue(defaultOpen ? 1 : 0);

  const toggle = useCallback(() => {
    const next = !open;
    setOpen(next);
    progress.value = withTiming(next ? 1 : 0, {
      duration: 300,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    });
  }, [open]);

  const bodyStyle = useAnimatedStyle(() => ({
    opacity:   interpolate(progress.value, [0, 0.6, 1], [0, 0, 1]),
    maxHeight: interpolate(progress.value, [0, 1], [0, 500]),
    overflow:  "hidden",
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{
      rotate: `${interpolate(progress.value, [0, 1], [0, 180])}deg`,
    }],
  }));

  return (
    <View style={styles.accordion}>
      <TouchableOpacity
        style={styles.accordionHeader}
        onPress={toggle}
        activeOpacity={0.7}
      >
        <View style={styles.accordionLeft}>
          <View style={styles.accordionIconBox}>
            <Text style={styles.accordionIcon}>{icon}</Text>
          </View>
          <Text style={styles.accordionTitle}>{title}</Text>
        </View>
        <Animated.Text style={[styles.chevron, chevronStyle]}>⌄</Animated.Text>
      </TouchableOpacity>

      <Animated.View style={bodyStyle}>
        <View style={styles.accordionBody}>{children}</View>
      </Animated.View>
    </View>
  );
}

// ── Radio option ──────────────────────────────────────────────────────────────
function RadioOption({
  label,
  sublabel,
  selected,
  onPress,
  danger = false,
}: {
  label: string;
  sublabel?: string;
  selected: boolean;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.radioRow} onPress={onPress} activeOpacity={0.7}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.radioLabel, danger && { color: C.danger }]}>{label}</Text>
        {sublabel && <Text style={styles.radioSublabel}>{sublabel}</Text>}
      </View>
      <View style={[styles.radioCircle, selected && styles.radioCircleOn]}>
        {selected && <View style={styles.radioInner} />}
      </View>
    </TouchableOpacity>
  );
}

// ── Chip selector ─────────────────────────────────────────────────────────────
function ChipRow({
  options,
  selected,
  onSelect,
}: {
  options: { label: string; value: string }[];
  selected: string;
  onSelect: (v: string) => void;
}) {
  return (
    <View style={styles.chipRow}>
      {options.map((opt) => (
        <TouchableOpacity
          key={opt.value}
          style={[styles.chip, selected === opt.value && styles.chipOn]}
          onPress={() => onSelect(opt.value)}
          activeOpacity={0.7}
        >
          <Text style={[styles.chipText, selected === opt.value && styles.chipTextOn]}>
            {opt.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function SettingsScreen() {
  const { disconnect }   = useWallet();
  const publicKey        = useWalletStore((s) => s.walletPublicKey);
  const isDevnet         = useWalletStore((s) => s.isDevnet);
  const setIsDevnet      = useWalletStore((s) => s.toggleNetwork);

  const [slippage,    setSlippage]    = useState("0.5");
  const [priorityFee, setPriorityFee] = useState("normal");

  const shortKey = publicKey ? shortenAddress(publicKey) : null;

  const appVersion = Constants.expoConfig?.version ?? "1.0.0";

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <StatusBar style="light" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Settings</Text>

        {/* ── Wallet card ─────────────────────────────────────────────────── */}
        <View style={styles.walletCard}>
          <View style={styles.walletCardRow}>
            <View style={styles.walletAvatar}>
              <Text style={styles.walletAvatarGlyph}>◎</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.walletLabel}>Connected Wallet</Text>
              <Text style={[
                styles.walletAddress,
                !shortKey && { color: C.textMuted },
              ]}>
                {shortKey ?? "Not connected"}
              </Text>
            </View>
            <View style={[
              styles.statusDot,
              { backgroundColor: publicKey ? C.accent : C.textMuted },
            ]} />
          </View>

          {publicKey && (
            <>
              <Divider />
              <TouchableOpacity
                style={styles.disconnectBtn}
                onPress={disconnect}
                activeOpacity={0.8}
              >
                <Ionicons name="log-out" size={20} color={C.textPrimary} style={styles.disconnectIcon} />
                <Text style={styles.disconnectText}>Disconnect Wallet</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* ── Network accordion ───────────────────────────────────────────── */}
        <Accordion title="Network" icon="⬡" defaultOpen>
          <RadioOption
            label="Mainnet Beta"
            sublabel="Real funds · Production environment"
            selected={!isDevnet}
            onPress={() => setIsDevnet()}
          />
          <Divider />
          <RadioOption
            label="Devnet"
            sublabel="Test funds · Development only"
            selected={isDevnet}
            onPress={() => setIsDevnet()}
            danger
          />
          {isDevnet && (
            <View style={styles.devnetBanner}>
              <Text style={styles.devnetBannerText}>
                ⚠  You are on Devnet. Tokens have no real value.
              </Text>
            </View>
          )}
        </Accordion>

        {/* ── Trading accordion ───────────────────────────────────────────── */}
        <Accordion title="Trading" icon="↔">
          <Text style={styles.subLabel}>Slippage Tolerance</Text>
          <ChipRow
            options={[
              { label: "0.1%", value: "0.1" },
              { label: "0.5%", value: "0.5" },
              { label: "1.0%", value: "1.0" },
            ]}
            selected={slippage}
            onSelect={setSlippage}
          />

          <Divider />

          <Text style={styles.subLabel}>Transaction Priority</Text>
          <RadioOption
            label="Normal"
            sublabel="~0.000005 SOL · Standard speed"
            selected={priorityFee === "normal"}
            onPress={() => setPriorityFee("normal")}
          />
          <Divider />
          <RadioOption
            label="Fast"
            sublabel="~0.00005 SOL · Faster confirmation"
            selected={priorityFee === "fast"}
            onPress={() => setPriorityFee("fast")}
          />
          <Divider />
          <RadioOption
            label="Turbo"
            sublabel="~0.0005 SOL · Priority during congestion"
            selected={priorityFee === "turbo"}
            onPress={() => setPriorityFee("turbo")}
          />
        </Accordion>

        {/* ── App accordion ────────────────────────────────────────────────── */}
        <Accordion title="App" icon="◈">
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Version</Text>
            <Text style={styles.infoValue}>{appVersion}</Text>
          </View>
          <Divider />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Network</Text>
            <View style={[
              styles.networkBadge,
              isDevnet && styles.networkBadgeDanger,
            ]}>
              <Text style={[
                styles.networkBadgeText,
                isDevnet && { color: C.danger },
              ]}>
                {isDevnet ? "Devnet" : "Mainnet"}
              </Text>
            </View>
          </View>
          <Divider />
          <TouchableOpacity
            style={styles.clearBtn}
            activeOpacity={0.7}
            onPress={() => { /* clear AsyncStorage */ }}
          >
            <Text style={styles.clearBtnText}>Clear Cache</Text>
          </TouchableOpacity>
        </Accordion>

        <Text style={styles.footer}>SwapLend · Built on Solana</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root:    { flex: 1, backgroundColor: C.bg },
  scroll:  { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 48, paddingTop: 8 },

  pageTitle: {
    fontSize: 24, fontWeight: "800",
    color: C.textPrimary, letterSpacing: -0.3,
    marginBottom: 20,
  },

  // wallet
  walletCard: {
    backgroundColor: C.surface, borderRadius: 16,
    borderWidth: 1, borderColor: C.border,
    marginBottom: 12, overflow: "hidden",
  },
  walletCardRow: {
    flexDirection: "row", alignItems: "center",
    gap: 12, padding: 16,
  },
  walletAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: C.accentDim,
    alignItems: "center", justifyContent: "center",
  },
  walletAvatarGlyph: { fontSize: 20, color: C.accent },
  walletLabel:       { fontSize: 11, color: C.textSec, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.8 },
  walletAddress: {
    fontSize: 15, color: C.textPrimary, fontWeight: "600", marginTop: 2,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }),
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },

  disconnectBtn: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: 8,
    paddingVertical: 14, backgroundColor: C.dangerDim,
  },
  disconnectIcon: { fontSize: 15, color: C.danger },
  disconnectText: { fontSize: 14, fontWeight: "700", color: C.danger },

  // accordion
  accordion: {
    backgroundColor: C.surface, borderRadius: 16,
    borderWidth: 1, borderColor: C.border,
    marginBottom: 12, overflow: "hidden",
  },
  accordionHeader: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16, paddingVertical: 15,
  },
  accordionLeft:   { flexDirection: "row", alignItems: "center", gap: 10 },
  accordionIconBox:{
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: C.accentDim,
    alignItems: "center", justifyContent: "center",
  },
  accordionIcon:  { fontSize: 14, color: C.accent },
  accordionTitle: { fontSize: 15, fontWeight: "700", color: C.textPrimary },
  chevron:        { fontSize: 18, color: C.textSec },
  accordionBody:  { paddingHorizontal: 16, paddingBottom: 12 },
  subLabel: {
    fontSize: 11, color: C.textSec, fontWeight: "600",
    textTransform: "uppercase", letterSpacing: 0.8,
    marginTop: 10, marginBottom: 10,
  },

  // radio
  radioRow:        { flexDirection: "row", alignItems: "center", paddingVertical: 12, gap: 12 },
  radioLabel:      { fontSize: 14, fontWeight: "600", color: C.textPrimary },
  radioSublabel:   { fontSize: 12, color: C.textSec, marginTop: 2 },
  radioCircle: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: C.border,
    alignItems: "center", justifyContent: "center",
  },
  radioCircleOn:   { borderColor: C.accent },
  radioInner:      { width: 10, height: 10, borderRadius: 5, backgroundColor: C.accent },

  // chips
  chipRow: { flexDirection: "row", gap: 8, marginBottom: 4 },
  chip: {
    flex: 1, paddingVertical: 9, borderRadius: 10,
    borderWidth: 1, borderColor: C.border,
    backgroundColor: C.surfaceHigh, alignItems: "center",
  },
  chipOn:      { borderColor: C.accent, backgroundColor: C.accentDim },
  chipText:    { fontSize: 13, fontWeight: "600", color: C.textSec },
  chipTextOn:  { color: C.accent },

  // info
  infoRow:    { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12 },
  infoLabel:  { fontSize: 14, color: C.textSec },
  infoValue:  { fontSize: 14, fontWeight: "600", color: C.textPrimary },
  networkBadge: {
    backgroundColor: C.accentDim, borderRadius: 6,
    paddingHorizontal: 10, paddingVertical: 3,
  },
  networkBadgeDanger: { backgroundColor: C.dangerDim },
  networkBadgeText:   { fontSize: 12, fontWeight: "700", color: C.accentText },

  clearBtn:     { paddingVertical: 12, alignItems: "center" },
  clearBtnText: { fontSize: 14, fontWeight: "600", color: C.textSec },

  // devnet
  devnetBanner: {
    backgroundColor: C.dangerDim, borderRadius: 8,
    borderWidth: 1, borderColor: C.danger + "33",
    padding: 10, marginTop: 8,
  },
  devnetBannerText: { fontSize: 12, color: C.danger, lineHeight: 18 },

  divider: { height: 1, backgroundColor: C.border },
  footer:  { textAlign: "center", color: C.textMuted, fontSize: 11, marginTop: 24 },
});
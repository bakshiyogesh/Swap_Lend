import { C } from "@/constants";
import { Dimensions, Platform, StyleSheet } from "react-native";


const { width } = Dimensions.get('window');

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },

  // connect
  connectContainer: { flex: 1, paddingHorizontal: 24, paddingBottom: 40 },
  heroSection:      { alignItems: 'center', paddingTop: 48, paddingBottom: 32 },
  logoRing: {
    width: 88, height: 88, borderRadius: 44,
    borderWidth: 1.5, borderColor: C.accent + '44',
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  logoInner: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: C.accentDim, alignItems: 'center', justifyContent: 'center',
  },
  logoGlyph:    { fontSize: 32, color: C.accent },
  heroTitle:    { fontSize: 30, fontWeight: '800', color: C.textPrimary, letterSpacing: -0.5 },
  heroSub:      { fontSize: 14, color: C.textSec, textAlign: 'center', marginTop: 8, lineHeight: 22 },
  statsRow:     { flexDirection: 'row', gap: 10, marginBottom: 32 },
  statBox: {
    flex: 1, backgroundColor: C.surface, borderRadius: 12,
    borderWidth: 1, borderColor: C.border,
    paddingVertical: 14, alignItems: 'center',
  },
  statValue:    { fontSize: 16, fontWeight: '700', color: C.accent },
  statLabel:    { fontSize: 11, color: C.textSec, marginTop: 2 },
  connectBtn: {
    backgroundColor: C.accent, borderRadius: 16,
    paddingVertical: 17, alignItems: 'center', marginBottom: 16,
  },
  connectBtnDisabled: { opacity: 0.6 },
  connectBtnText:     { fontSize: 16, fontWeight: '800', color: '#000' },
  disclaimer:         { textAlign: 'center', color: C.textMuted, fontSize: 11, lineHeight: 18 },

  // swap
  swapScroll:  { flex: 1 },
  swapContent: { paddingHorizontal: 16, paddingBottom: 40, paddingTop: 8 },
  swapHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  swapTitle:   { fontSize: 24, fontWeight: '800', color: C.textPrimary, letterSpacing: -0.3 },
  swapSub:     { fontSize: 11, color: C.textSec, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  settingsBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center',
  },
  settingsIcon: { fontSize: 16, color: C.textSec },
  walletChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: C.accentDim, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: C.accent + '33',
  },
  walletDot:      { width: 6, height: 6, borderRadius: 3, backgroundColor: C.accent },
  walletChipText: { fontSize: 11, color: C.accentText, fontWeight: '600' },

  settingsPanel: {
    backgroundColor: C.surface, borderRadius: 14,
    borderWidth: 1, borderColor: C.border,
    padding: 14, marginBottom: 12,
  },
  settingsPanelTitle: { fontSize: 12, color: C.textSec, marginBottom: 10, fontWeight: '600' },
  slippageRow:        { flexDirection: 'row', gap: 8 },
  slippageChip: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 8, borderWidth: 1, borderColor: C.border, backgroundColor: C.surfaceHigh,
  },
  slippageChipActive:      { borderColor: C.accent, backgroundColor: C.accentDim },
  slippageChipText:        { fontSize: 13, color: C.textSec, fontWeight: '600' },
  slippageChipTextActive:  { color: C.accent },

  swapCard: {
    backgroundColor: C.surface, borderRadius: 20,
    borderWidth: 1, borderColor: C.border,
    overflow: 'visible', marginBottom: 12,
  },
  swapBox:       { padding: 16, borderBottomWidth: 1, borderBottomColor: C.border },
  swapBoxBottom: { borderBottomWidth: 0 },
  swapBoxLabel:  { fontSize: 11, color: C.textSec, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 },
  swapBoxRow:    { flexDirection: 'row', alignItems: 'center', gap: 8 },
  swapBoxFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  usdValue:      { fontSize: 12, color: C.textMuted },
  balanceText:   { fontSize: 12, color: C.textSec },
  maxBtn:        {},
  maxBtnText:    { fontSize: 12, color: C.accentText, fontWeight: '600' },

  amountInput: {
    flex: 1, fontSize: 28, fontWeight: '700',
    color: C.textPrimary, padding: 0,
    ...Platform.select({ android: { includeFontPadding: false } }),
  },
  amountDisplay: {
    flex: 1, fontSize: 28, fontWeight: '700',
  },

  tokenPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: C.surfaceHigh, borderRadius: 24,
    borderWidth: 1, borderColor: C.border,
    paddingHorizontal: 12, paddingVertical: 8,
  },
  tokenDot:         { width: 8, height: 8, borderRadius: 4 },
  tokenPillSymbol:  { fontSize: 14, fontWeight: '700', color: C.textPrimary },
  tokenPillChevron: { fontSize: 12, color: C.textSec },

  flipBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: C.surfaceHigh,
    borderWidth: 1.5, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center',
    alignSelf: 'center', marginVertical: -20, zIndex: 10,
    ...Platform.select({
      ios: { shadowColor: C.bg, shadowOpacity: 1, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } },
    }),
  },
  flipIcon: { fontSize: 18, color: C.accent, fontWeight: '700' },

  routeCard: {
    backgroundColor: C.surface, borderRadius: 14,
    borderWidth: 1, borderColor: C.border,
    paddingHorizontal: 14, marginBottom: 14,
  },
  routeRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border,
  },
  routeLabel: { fontSize: 13, color: C.textSec },
  routeValue: { fontSize: 13, color: C.textPrimary, fontWeight: '600', maxWidth: width * 0.5 },

  errorBox: {
    backgroundColor: C.dangerDim, borderRadius: 12,
    borderWidth: 1, borderColor: C.danger + '44',
    padding: 12, marginBottom: 12,
  },
  errorText: { color: C.danger, fontSize: 13, textAlign: 'center' },

  successBox: {
    backgroundColor: C.accentDim, borderRadius: 12,
    borderWidth: 1, borderColor: C.accent + '44',
    padding: 12, marginBottom: 12, alignItems: 'center', gap: 4,
  },
  successText: { color: C.accent, fontSize: 14, fontWeight: '700' },
  successLink: { color: C.accentText, fontSize: 12 },

  swapBtn: {
    backgroundColor: C.accent, borderRadius: 16,
    paddingVertical: 17, alignItems: 'center', marginBottom: 12,
  },
  swapBtnDisabled:     { backgroundColor: C.surfaceHigh },
  swapBtnText:         { fontSize: 16, fontWeight: '800', color: '#000', letterSpacing: 0.2 },
  swapBtnTextDisabled: { color: C.textMuted },

  jupiterBadge:     { flexDirection: 'row', justifyContent: 'center' },
  jupiterBadgeText: { fontSize: 11, color: C.textMuted },

  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000CC',
    justifyContent: 'flex-end', zIndex: 100,
  },
  modalSheet: {
    backgroundColor: C.surface,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    borderWidth: 1, borderColor: C.border,
    maxHeight: '70%', paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 18, borderBottomWidth: 1, borderBottomColor: C.border,
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: C.textPrimary },
  modalClose: { fontSize: 18, color: C.textSec, paddingHorizontal: 4 },
  tokenRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 18, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  tokenRowDot:    { width: 36, height: 36, borderRadius: 18 },
  tokenRowSymbol: { fontSize: 15, fontWeight: '700', color: C.textPrimary },
  tokenRowName:   { fontSize: 12, color: C.textSec, marginTop: 1 },
});
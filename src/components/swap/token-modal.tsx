import { Token, TOKENS } from "@/constants";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { styles } from "./styles";

export function TokenModal({
  visible, onSelect, onClose, exclude,
}: {
  visible: boolean;
  onSelect: (t: Token) => void;
  onClose: () => void;
  exclude?: string;
}) {
  if (!visible) return null;
  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modalSheet}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Select Token</Text>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Text style={styles.modalClose}>✕</Text>
          </TouchableOpacity>
        </View>
        <ScrollView>
          {TOKENS.filter(t => t.symbol !== exclude).map(token => (
            <TouchableOpacity
              key={token.mint}
              style={styles.tokenRow}
              onPress={() => { onSelect(token); onClose(); }}
              activeOpacity={0.7}
            >
              <View style={[styles.tokenRowDot, { backgroundColor: token.logoColor }]} />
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
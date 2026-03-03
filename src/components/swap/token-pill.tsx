import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "./styles";
import { C, Token } from "@/constants";




export function TokenPill({ token, onPress }: { token: Token | null; onPress: () => void }) {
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
      <Text style={styles.tokenPillChevron}>⌄</Text>
    </TouchableOpacity>
  );
}
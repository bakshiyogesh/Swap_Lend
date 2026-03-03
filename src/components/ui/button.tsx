import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { Text, TouchableOpacity } from 'react-native'

type Props = {
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    text: string;
    className?: string;
}

const Button = (props: Props) => {
    const { icon, onPress, text, className="flex-row items-center p-4 bg-white/10 rounded-2xl" } = props;
  return (
   <TouchableOpacity
      onPress={onPress}
      className={className}
    >
      <Ionicons name={icon} size={18} color="#fff" />
      <Text className="text-4xl font-black text-white mb-2">{text}</Text>
      {/* <Text className="text-white font-semibold text-base ml-2">Connect Wallet</Text> */}
    </TouchableOpacity>
  )
}

export default Button
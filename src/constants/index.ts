import { AppIdentity } from '@solana-mobile/mobile-wallet-adapter-protocol';

export const APP_IDENTITY: AppIdentity = {
  name: 'SwapLend',
  uri:  'https://swaplend.app',
  icon: 'favicon.ico',
};

export const TOKENS = [
  {
    symbol:     'SOL',
    name:       'Solana',
    mint:       'So11111111111111111111111111111111111111112',
    decimals:   9,
    logoColor:  '#9945FF',
  },
  {
    symbol:     'USDC',
    name:       'USD Coin',
    mint:       'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    decimals:   6,
    logoColor:  '#2775CA',
  },
  {
    symbol:     'USDT',
    name:       'Tether USD',
    mint:       'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
    decimals:   6,
    logoColor:  '#26A17B',
  },
  {
    symbol:     'JUP',
    name:       'Jupiter',
    mint:       'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
    decimals:   6,
    logoColor:  '#E84142',
  },
  {
    symbol:     'BONK',
    name:       'Bonk',
    mint:       'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
    decimals:   5,
    logoColor:  '#F5A623',
  },
] as const;


export const C = {
  bg:          '#0A0C10',
  surface:     '#111318',
  surfaceHigh: '#181C24',
  border:      '#1E2330',
  accent:      '#00FFA3',
  accentDim:   '#00FFA322',
  accentText:  '#00E691',
  textPrimary: '#F0F2F5',
  textSec:     '#6B7280',
  textMuted:   '#3D4452',
  danger:      '#FF4D6A',
  dangerDim:   '#FF4D6A22',
  warning:     '#F5A623',
  success:     '#00FFA3',
  jupiter:     '#E84142',
} as const;
export type Token = (typeof TOKENS)[number];
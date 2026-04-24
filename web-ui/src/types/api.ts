export interface Article {
  articleId: string
  source: string
  canonicalUrl: string
  url: string
  title: string
  summary: string
  content: string
  authors: string[]
  categories: string[]
  tags: string[]
  tickers: string[]
  images: string[]
  publishedAt: number
  fetchedAt: number
  contentHash: string
  metadata: Record<string, string>
}

export interface Sentiment {
  overallSentiment: number
  sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'
  confidence: number
  keyPhrases: string[]
  reasoning: string
  method: string
}

export interface CryptoEntity {
  entities: unknown[]
  method: string
  reasoning: string
  totalMentions: number
  avgConfidence: number
}

export interface Signal {
  signals: unknown[]
  totalSignals: number
  avgConfidence: number
}

export interface Risk {
  riskScore: number
  urgencyLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  features: Record<string, number>
  confidence: number
}

export interface MarketSignalDetailed {
  type: PriceSignal
  value: string
  confidence: number
  position: number
}

export interface SignalDetailed {
  signals: MarketSignalDetailed[]
  totalSignals: number
  avgConfidence: number
}

export interface Analysis {
  analysisId: string
  articleId: string
  sentiment: Sentiment
  cryptos: CryptoEntity
  signals: SignalDetailed
  risk: Risk
  timestamp: number
}

export interface PageInfo {
  size: number
  totalElements: number
  totalPages: number
  number: number
}

export interface ArticlesResponse {
  _embedded: {
    articleBoList: Article[]
  }
  _links: {
    first?: { href: string }
    self: { href: string }
    next?: { href: string }
    last?: { href: string }
  }
  page: PageInfo
}

export interface AnalysisResponse {
  _embedded: {
    analysisBoList: Analysis[]
  }
  _links: {
    first?: { href: string }
    self: { href: string }
    next?: { href: string }
    last?: { href: string }
  }
  page: PageInfo
}

export interface Metrics {
  totalArticles: number
  articlesLastHour: number
  nbOfArticlesAnalysed: number
  nbOfArticlesAnalysedLastHour: number
  totalPositiveArticles: number
  totalNegativeArticles: number
  totalNeutralArticles: number
  totalHighUrgencyArticles: number
  totalMediumUrgencyArticles: number
  totalLowUrgencyArticles: number
  avgRiskScore: number
  totalCryptos: number
  topCryptos: string[]
  polarityNegativeScore: number
  polarityPositiveScore: number
}

export interface AlertBo {
  sourceAnalysisId: string
  sourceArticleId: string
  cryptos: string[]
  message: string
  sentiment: string
  timestamp: number
}

export interface MetricsBo {
  totalArticles: number
  articlesLastHour: number
  nbOfArticlesAnalysed: number
  nbOfArticlesAnalysedLastHour: number
  totalPositiveArticles: number
  totalNegativeArticles: number
  totalNeutralArticles: number
  totalHighUrgencyArticles: number
  totalMediumUrgencyArticles: number
  totalLowUrgencyArticles: number
  avgRiskScore: number
  totalCryptos: number
  topCryptos: string[]
  polarityNegativeScore: number
  polarityPositiveScore: number
}

export type PriceSignal =
  | 'PRICE_TARGET'
  | 'PERCENTAGE_MOVE'
  | 'VOLUME_SPIKE'
  | 'ABSOLUTE'

export interface MarketSignal {
  type: PriceSignal
  value: string
  confidence: number
  position: number
}

export interface MarketSignalResult {
  signals: MarketSignal[]
  totalSignals: number
  avgConfidence: number
}

export interface HourlyPrice {
  timestamp: number
  price: number
  marketCap: number
  volume: number
}

export interface MarketDataResponse {
  id?: string;
  symbol?: string;
  interval?: string;
  openPrice?: number;
  highPrice?: number;
  lowPrice?: number;
  closePrice?: number;
  volume?: number;
  quoteVolume?: number;
  timestamp?: Date | string;
  closeTime?: Date | string;
  createdAt?: Date | string;
  isClosed?: boolean;
  priceChangePercent?: number;
}

export interface MarketDataWithAnalysesResponse {
  marketData: MarketDataResponse[];
  analyses: AnalysisWithArticleInfo[];
}

export interface AnalysisWithArticleInfo {
  analysisId: string;
  articleId: string;
  timestamp: number;
  sentiment: Sentiment;
}

export type MarketDataInterval =
  | 'MINUTE'
  | 'FIVE_MINUTES'
  | 'FIFTEEN_MINUTES'
  | 'HOUR'
  | 'DAY';


export interface CryptoEntityResult {
  entities: string[]
  method: string
  reasoning: string
  totalMentions: number
  avgConfidence: number
  currentPrice?: PriceData
  crypto?: string
  startOfDay?: number
  endOfDay?: number
  hourlyPrices?: HourlyPrice[]
  analyses?: unknown[]
  dayChangePercent?: number
}

export interface PriceData {
  usd: number
  usd_24h_change: number
  usd_market_cap: number
}

export interface CryptoBo {
  cryptos: CryptoEntityResult
  signals: MarketSignalResult
}

export interface AnalysisCryptoInfo{
  analysisId: string
  article: Article
  timestamp: number
  sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL'
  sentimentScore: number
  confidence: number
}


export interface CryptoDayInfo {
  crypto: string
  startOfDay: number
  endOfDay: number
  currentPrice: number
  hourlyPrices: HourlyPrice[]
  analyses: AnalysisCryptoInfo[]
  dayChangePercent: number
}

export interface ArticleBo {
  articleId: string
  source: string
  canonicalUrl: string
  url: string
  title: string
  summary: string
  content: string
  authors: string[]
  categories: string[]
  tags: string[]
  tickers: string[]
  images: string[]
  publishedAt: number
  fetchedAt: number
  contentHash: string
  metadata: Record<string, string>
}

export const Role = {
  USER: 'USER',
  ADMIN: 'ADMIN',
} as const

export type Role = (typeof Role)[keyof typeof Role]

export interface User {
  id: string
  pseudonym: string
  email: string
  role: Role
  active: boolean
  createdAt: Date
}
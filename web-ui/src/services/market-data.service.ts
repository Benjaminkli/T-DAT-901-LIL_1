import { instance } from '@/axios/instance'
import type { MarketDataInterval, MarketDataWithAnalysesResponse } from '@/types/api'

export const marketDataService = {

    async getMarketData(symbol: string, days: number, interval: MarketDataInterval): Promise<MarketDataWithAnalysesResponse> {
        const response = await instance.get<MarketDataWithAnalysesResponse>(
            `/market-data/${encodeURIComponent(symbol)}?days=${encodeURIComponent(days.toString())}&interval=${encodeURIComponent(interval)}`
        )
        return response.data
    }
}

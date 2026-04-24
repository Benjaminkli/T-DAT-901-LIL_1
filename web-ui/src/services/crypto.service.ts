import { instance } from '@/axios/instance'
import type { CryptoBo } from '@/types/api'

export const cryptoService = {
  /**
   * Get crypto information by symbol
   */
  async getCryptoInfo(symbol: string): Promise<CryptoBo> {
    const response = await instance.get<CryptoBo>(
      `/crypto/latest-info?symbol=${encodeURIComponent(symbol)}`
    )
    return response.data
  },

  /**
   * Get all crypto symbols
   */
  async getAllCryptos(): Promise<string[]> {
    const response = await instance.get<string[]>('/crypto/all-symbols')
    return response.data
  }
}

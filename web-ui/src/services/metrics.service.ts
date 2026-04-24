import { instance } from '@/axios/instance'
import type { Metrics } from '@/types/api'

export const metricsService = {
  /**
   * Get current metrics
   */
  async getMetrics(): Promise<Metrics> {
    const response = await instance.get<Metrics>('/metrics')
    return response.data
  }
}

import { instance } from '@/axios/instance'
import type { AlertBo } from '@/types/api'

export const alertsService = {
  /**
   * Get latest alerts (authenticated users)
   */
  async getLatestAlerts(limit = 3): Promise<AlertBo[]> {
    try {
      const params = new URLSearchParams({
        page: '0',
        size: String(limit),
        sort: 'timestamp,desc'
      })

      const response = await instance.get<{ _embedded: { alertBoList: AlertBo[] } }>(
        `/alerts?${params}`
      )
      return response.data._embedded.alertBoList
    } catch {
      return []
    }
  },

  /**
   * Get preview alerts for an article (unauthenticated users - last 3)
   */
  async getPreviewAlerts(articleId: string): Promise<AlertBo[]> {
    const response = await instance.get<AlertBo[]>(`/preview/${articleId}/alerts`)
    return response.data
  }
}

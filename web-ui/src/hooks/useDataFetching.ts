import { useAuthContext } from '@/contexts/AuthContext'
import {
  articlesService,
  analysisService,
  alertsService,
} from '@/services'

/**
 * Hook to manage data fetching based on authentication status
 * Returns preview data for unauthenticated users and full data for authenticated users
 */
export function useDataFetching() {
  const { isAuthenticated } = useAuthContext()

  /**
   * Get articles - preview (3 latest) or paginated
   */
  const getArticles = async (
    page = 0,
    size = 20,
    sort: string[] = ['publishedAt,desc'],
    source?: string,
    search?: string
  ) => {
    if (isAuthenticated) {
      return await articlesService.getArticles(page, size, sort, source, search)
    } else {
      const articles = await articlesService.getPreviewArticles()
      return {
        _embedded: { articleBoList: articles },
        page: { totalPages: 1, number: 0, size: articles.length, totalElements: articles.length },
        _links: { self: { href: '' } }
      }
    }
  }

  /**
   * Get analysis for an article - preview (3 latest) or paginated
   */
  const getAnalysis = async (
    articleId: string,
    page = 0,
    size = 20,
    sort: string[] = ['timestamp,desc']
  ) => {
    if (isAuthenticated) {
      return await analysisService.getAnalysisByArticleId(articleId, page, size, sort)
    } else {
      const analysis = await analysisService.getPreviewAnalysis(articleId)
      return {
        _embedded: { analysisBoList: analysis },
        page: { totalPages: 1, number: 0, size: analysis.length, totalElements: analysis.length },
        _links: { self: { href: '' } }
      }
    }
  }

  /**
   * Get alerts - preview (3 latest for an article) or full alerts
   */
  const getAlerts = async (articleId?: string, limit = 3) => {
    if (isAuthenticated) {
      return await alertsService.getLatestAlerts(limit)
    } else {
      if (!articleId) return []
      return await alertsService.getPreviewAlerts(articleId)
    }
  }

  return {
    isAuthenticated,
    getArticles,
    getAnalysis,
    getAlerts,
  }
}

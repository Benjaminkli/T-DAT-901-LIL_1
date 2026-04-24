import type { TooltipProps } from 'recharts'
import type { ValueType, NameType } from 'recharts/types/component/DefaultTooltipContent'
import type { AnalysisWithArticleInfo, Sentiment } from '@/types/api'
import { articlesService } from '@/services'

const CustomTooltip = ({
  active,
  payload,
  label,
}: TooltipProps<ValueType, NameType>) => {
  if (!active || !payload?.length) return null

  const price = payload[0].value as number
  const analyses = (payload[0].payload as { analyses?: AnalysisWithArticleInfo[] })?.analyses || []

  const getSentimentColor = (sentiment?: Sentiment) => {
    if (!sentiment?.sentiment) return 'text-gray-500 dark:text-gray-400'
    switch (sentiment.sentiment) {
      case 'POSITIVE':
        return 'text-green-600 dark:text-green-400'
      case 'NEGATIVE':
        return 'text-red-600 dark:text-red-400'
      default:
        return 'text-yellow-600 dark:text-yellow-400'
    }
  }

  const getSentimentLabel = (sentiment?: Sentiment) => {
    if (!sentiment?.sentiment) return 'N/A'
    const label = sentiment.sentiment
    return label.charAt(0).toUpperCase() + label.slice(1).toLowerCase()
  }

  // Trouver l'analyse avec le sentiment le plus fréquent
  const getMostFrequentSentimentAnalysis = () => {
    if (analyses.length === 0) return null
    if (analyses.length === 1) return analyses[0]

    const sentimentCounts = new Map<string, number>()
    analyses.forEach(analysis => {
      const sentiment = analysis.sentiment?.sentiment || 'NEUTRAL'
      sentimentCounts.set(sentiment, (sentimentCounts.get(sentiment) || 0) + 1)
    })

    let maxCount = 0
    let mostFrequentSentiment = ''
    sentimentCounts.forEach((count, sentiment) => {
      if (count > maxCount) {
        maxCount = count
        mostFrequentSentiment = sentiment
      }
    })

    return analyses.find(a => a.sentiment?.sentiment === mostFrequentSentiment) || analyses[0]
  }

  const representativeAnalysis = getMostFrequentSentimentAnalysis()

  const handleArticleClick = async (e: React.MouseEvent) => {
    e.preventDefault()
    if (!representativeAnalysis?.articleId) return

    try {
      const article = await articlesService.getArticleById(representativeAnalysis.articleId)
      if (article.canonicalUrl) {
        window.open(article.canonicalUrl, '_blank', 'noopener,noreferrer')
      } else if (article.url) {
        window.open(article.url, '_blank', 'noopener,noreferrer')
      }
    } catch (error) {
      console.error('Error fetching article:', error)
    }
  }

  return (
    <div 
      className="rounded-md border border-gray-200 dark:border-gray-700
                    bg-white dark:bg-gray-800
                    px-3 py-2 shadow-lg max-w-xs"
    >
      <p className="text-xs text-gray-500 dark:text-gray-400">
        {new Date(label as string).toLocaleString()}
      </p>

      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
        ${price}
      </p>

      {representativeAnalysis && (
        <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
          <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            {analyses.length > 1 ? `Analysis (${analyses.length} total):` : 'Analysis:'}
          </p>
          <div className="text-xs mt-1">
            <span className={getSentimentColor(representativeAnalysis.sentiment)}>
              {getSentimentLabel(representativeAnalysis.sentiment)}
            </span>
            {representativeAnalysis.sentiment?.confidence && (
              <span className="ml-1 text-gray-500 dark:text-gray-400">
                (confidence: {(representativeAnalysis.sentiment.confidence * 100).toFixed(0)}%)
              </span>
            )}
            {representativeAnalysis.sentiment?.overallSentiment !== undefined && (
              <span className="ml-1 text-gray-500 dark:text-gray-400">
                · score: {representativeAnalysis.sentiment.overallSentiment.toFixed(2)}
              </span>
            )}
          </div>
          {representativeAnalysis.articleId && (
            <div className="mt-2 pt-1 border-t border-gray-200 dark:border-gray-700">
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Article:
              </p>
              <button
                onClick={handleArticleClick}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline break-all text-left"
              >
                View article
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export { CustomTooltip }
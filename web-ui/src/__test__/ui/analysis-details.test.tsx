import { render, screen } from '@testing-library/react'

import { AnalysisDetails } from '@/components/analysis-details'
import type { Analysis, Article } from '@/types/api'

// Mock du composant SignalsChart
jest.mock('@/components/signals-chart', () => ({
  SignalsChart: ({ signals }: { signals: any[] }) => (
    <div data-testid='signals-chart'>
      Signals Chart - {signals.length} signals
    </div>
  )
}))

// Mock de date-fns
jest.mock('date-fns', () => ({
  format: jest.fn(() => '01 Jan 2024 12:00:00')
}))

describe('AnalysisDetails Component', () => {
  const mockArticle: Article = {
    articleId: 'article-1',
    source: 'CoinDesk',
    canonicalUrl: 'https://example.com/article',
    url: 'https://example.com/article',
    title: 'Bitcoin Reaches New Heights',
    summary: 'Bitcoin has reached an all-time high.',
    content: 'Full article content...',
    authors: ['John Doe'],
    categories: ['Cryptocurrency'],
    tags: ['bitcoin', 'crypto'],
    tickers: ['BTC'],
    images: [],
    publishedAt: 1704110400,
    fetchedAt: 1704110400,
    contentHash: 'hash123',
    metadata: {}
  }

  const mockAnalysis: Analysis = {
    analysisId: 'analysis-1',
    articleId: 'article-1',
    timestamp: 1704110400, // 2024-01-01 12:00:00
    sentiment: {
      sentiment: 'POSITIVE',
      overallSentiment: 0.85,
      confidence: 0.92,
      keyPhrases: ['bullish trend', 'strong growth', 'market optimism'],
      method: 'NLP + Sentiment Analysis',
      reasoning: 'Overall positive sentiment detected with high confidence'
    },
    risk: {
      urgencyLevel: 'HIGH',
      riskScore: 0.75,
      confidence: 0.88,
      features: {
        volatility: 0.65,
        'market-impact': 0.8,
        'time-sensitivity': 0.9
      }
    },
    cryptos: {
      entities: ['BTC', 'ETH'],
      method: 'Named Entity Recognition',
      reasoning: 'Multiple cryptocurrency mentions detected',
      totalMentions: 15,
      avgConfidence: 0.94
    },
    signals: {
      signals: [
        {
          type: 'PRICE_TARGET',
          value: '$50000',
          confidence: 0.85,
          position: 100
        },
        {
          type: 'PERCENTAGE_MOVE',
          value: '+15%',
          confidence: 0.78,
          position: 250
        }
      ],
      totalSignals: 2,
      avgConfidence: 0.815
    }
  }

  const mockAnalysisNoSignals: Analysis = {
    ...mockAnalysis,
    signals: {
      signals: [],
      totalSignals: 0,
      avgConfidence: 0
    }
  }

  describe('Header Section', () => {
    it('should render analysis overview title', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('Analysis Overview')).toBeInTheDocument()
    })

    it('should display formatted timestamp', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(
        screen.getByText(/Analysis performed at 01 Jan 2024 12:00:00/)
      ).toBeInTheDocument()
    })
  })

  describe('Sentiment Analysis Section', () => {
    it('should render sentiment analysis title', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('Sentiment Analysis')).toBeInTheDocument()
    })

    it('should display sentiment badge', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText(/POSITIVE/)).toBeInTheDocument()
    })

    it('should display sentiment score', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('85.00%')).toBeInTheDocument()
    })

    it('should display sentiment confidence', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('92.00%')).toBeInTheDocument()
    })

    it('should display all key phrases', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('bullish trend')).toBeInTheDocument()
      expect(screen.getByText('strong growth')).toBeInTheDocument()
      expect(screen.getByText('market optimism')).toBeInTheDocument()
    })

    it('should display sentiment method', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('NLP + Sentiment Analysis')).toBeInTheDocument()
    })

    it('should display sentiment reasoning', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(
        screen.getByText(
          'Overall positive sentiment detected with high confidence'
        )
      ).toBeInTheDocument()
    })
  })

  describe('Sentiment Colors', () => {
    it('should apply green color for positive sentiment', () => {
      const { container } = render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      const badges = container.querySelectorAll('[data-slot="badge"]')
      const sentimentBadge = Array.from(badges).find(badge =>
        badge.textContent?.includes('POSITIVE')
      )

      expect(sentimentBadge).toHaveClass('bg-green-100', 'text-green-800')
    })

    it('should apply red color for negative sentiment', () => {
      const negativeAnalysis: Analysis = {
        ...mockAnalysis,
        sentiment: {
          ...mockAnalysis.sentiment,
          sentiment: 'NEGATIVE',
          overallSentiment: -0.65
        }
      }

      const { container } = render(
        <AnalysisDetails analysis={negativeAnalysis} article={mockArticle} />
      )

      const badges = container.querySelectorAll('[data-slot="badge"]')
      const sentimentBadge = Array.from(badges).find(badge =>
        badge.textContent?.includes('NEGATIVE')
      )

      expect(sentimentBadge).toHaveClass('bg-red-100', 'text-red-800')
    })

    it('should apply gray color for neutral sentiment', () => {
      const neutralAnalysis: Analysis = {
        ...mockAnalysis,
        sentiment: {
          ...mockAnalysis.sentiment,
          sentiment: 'NEUTRAL',
          overallSentiment: 0
        }
      }

      const { container } = render(
        <AnalysisDetails analysis={neutralAnalysis} article={mockArticle} />
      )

      const badges = container.querySelectorAll('[data-slot="badge"]')
      const sentimentBadge = Array.from(badges).find(badge =>
        badge.textContent?.includes('NEUTRAL')
      )

      expect(sentimentBadge).toHaveClass('bg-gray-100', 'text-gray-800')
    })
  })

  describe('Risk Analysis Section', () => {
    it('should render risk analysis title', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('Risk Analysis')).toBeInTheDocument()
    })

    it('should display urgency level badge', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText(/HIGH/)).toBeInTheDocument()
    })

    it('should display risk score', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('75.00%')).toBeInTheDocument()
    })

    it('should display risk confidence', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('88.00%')).toBeInTheDocument()
    })

    it('should display risk features table', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('Risk Features')).toBeInTheDocument()
      expect(screen.getByText('volatility')).toBeInTheDocument()
      expect(screen.getByText('market-impact')).toBeInTheDocument()
      expect(screen.getByText('time-sensitivity')).toBeInTheDocument()
      expect(screen.getByText('65.00%')).toBeInTheDocument()
      expect(screen.getByText('80.00%')).toBeInTheDocument()
      expect(screen.getByText('90.00%')).toBeInTheDocument()
    })

    it('should not render risk features table when empty', () => {
      const analysisNoFeatures: Analysis = {
        ...mockAnalysis,
        risk: {
          ...mockAnalysis.risk,
          features: {}
        }
      }

      render(<AnalysisDetails analysis={analysisNoFeatures} article={mockArticle} />)

      expect(screen.queryByText('Risk Features')).not.toBeInTheDocument()
    })
  })

  describe('Risk Colors', () => {
    it('should apply red color for CRITICAL risk', () => {
      const criticalAnalysis: Analysis = {
        ...mockAnalysis,
        risk: {
          ...mockAnalysis.risk,
          urgencyLevel: 'CRITICAL'
        }
      }

      const { container } = render(
        <AnalysisDetails analysis={criticalAnalysis} article={mockArticle} />
      )

      const badges = container.querySelectorAll('[data-slot="badge"]')
      const riskBadge = Array.from(badges).find(badge =>
        badge.textContent?.includes('CRITICAL')
      )

      expect(riskBadge).toHaveClass('bg-red-200', 'text-red-900')
    })

    it('should apply orange color for HIGH risk', () => {
      const { container } = render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      const badges = container.querySelectorAll('[data-slot="badge"]')
      const riskBadge = Array.from(badges).find(badge =>
        badge.textContent?.includes('HIGH')
      )

      expect(riskBadge).toHaveClass('bg-orange-200', 'text-orange-900')
    })

    it('should apply yellow color for MEDIUM risk', () => {
      const mediumAnalysis: Analysis = {
        ...mockAnalysis,
        risk: {
          ...mockAnalysis.risk,
          urgencyLevel: 'MEDIUM'
        }
      }

      const { container } = render(
        <AnalysisDetails analysis={mediumAnalysis} article={mockArticle} />
      )

      const badges = container.querySelectorAll('[data-slot="badge"]')
      const riskBadge = Array.from(badges).find(badge =>
        badge.textContent?.includes('MEDIUM')
      )

      expect(riskBadge).toHaveClass('bg-yellow-200', 'text-yellow-900')
    })

    it('should apply green color for LOW risk', () => {
      const lowAnalysis: Analysis = {
        ...mockAnalysis,
        risk: {
          ...mockAnalysis.risk,
          urgencyLevel: 'LOW'
        }
      }

      const { container } = render(<AnalysisDetails analysis={lowAnalysis} article={mockArticle} />)

      const badges = container.querySelectorAll('[data-slot="badge"]')
      const riskBadge = Array.from(badges).find(badge =>
        badge.textContent?.includes('LOW')
      )

      expect(riskBadge).toHaveClass('bg-green-200', 'text-green-900')
    })
  })

  describe('Cryptocurrency Mentions Section', () => {
    it('should render cryptocurrency mentions title', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('Cryptocurrency Mentions')).toBeInTheDocument()
    })

    it('should display total mentions', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('15')).toBeInTheDocument()
    })

    it('should display average confidence', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('94.00%')).toBeInTheDocument()
    })

    it('should display cryptos method', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('Named Entity Recognition')).toBeInTheDocument()
    })

    it('should display cryptos reasoning', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(
        screen.getByText('Multiple cryptocurrency mentions detected')
      ).toBeInTheDocument()
    })
  })

  describe('Trading Signals Section', () => {
    it('should render signals chart when signals exist', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      const chart = screen.getByTestId('signals-chart')
      expect(chart).toBeInTheDocument()
      expect(chart).toHaveTextContent('Signals Chart - 2 signals')
    })

    it('should not render signals chart when no signals', () => {
      render(<AnalysisDetails analysis={mockAnalysisNoSignals} article={mockArticle} />)

      expect(screen.queryByTestId('signals-chart')).not.toBeInTheDocument()
    })

    it('should display trading signals summary title', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('Trading Signals Summary')).toBeInTheDocument()
    })

    it('should display total signals count', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('2')).toBeInTheDocument()
    })

    it('should display signals average confidence', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('81.50%')).toBeInTheDocument()
    })

    it('should display no signals message when signals are empty', () => {
      render(<AnalysisDetails analysis={mockAnalysisNoSignals} article={mockArticle} />)

      expect(
        screen.getByText('No trading signals detected in this analysis.')
      ).toBeInTheDocument()
    })

    it('should not display no signals message when signals exist', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(
        screen.queryByText('No trading signals detected in this analysis.')
      ).not.toBeInTheDocument()
    })
  })

  describe('Layout and Structure', () => {
    it('should render all main sections', () => {
      render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(screen.getByText('Analysis Overview')).toBeInTheDocument()
      expect(screen.getByText('Sentiment Analysis')).toBeInTheDocument()
      expect(screen.getByText('Risk Analysis')).toBeInTheDocument()
      expect(screen.getByText('Cryptocurrency Mentions')).toBeInTheDocument()
      expect(screen.getByText('Trading Signals Summary')).toBeInTheDocument()
    })

    it('should use card components for sections', () => {
      const { container } = render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      const cards = container.querySelectorAll('[data-slot="card"]')
      expect(cards.length).toBeGreaterThan(0)
    })
  })

  describe('Grid Layouts', () => {
    it('should display sentiment data in grid layout', () => {
      const { container } = render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      const grids = container.querySelectorAll('.grid')
      expect(grids.length).toBeGreaterThan(0)
    })
  })

  describe('Edge Cases', () => {
    it('should handle empty key phrases array', () => {
      const analysisNoKeyPhrases: Analysis = {
        ...mockAnalysis,
        sentiment: {
          ...mockAnalysis.sentiment,
          keyPhrases: []
        }
      }

      render(<AnalysisDetails analysis={analysisNoKeyPhrases} article={mockArticle} />)

      expect(screen.getByText('Key Phrases')).toBeInTheDocument()
    })

    it('should handle zero total mentions', () => {
      const analysisZeroMentions: Analysis = {
        ...mockAnalysis,
        cryptos: {
          ...mockAnalysis.cryptos,
          totalMentions: 0
        }
      }

      render(<AnalysisDetails analysis={analysisZeroMentions} article={mockArticle} />)

      expect(screen.getByText('0')).toBeInTheDocument()
    })

    it('should handle zero confidence values', () => {
      const analysisZeroConfidence: Analysis = {
        ...mockAnalysis,
        sentiment: {
          ...mockAnalysis.sentiment,
          confidence: 0
        }
      }

      render(<AnalysisDetails analysis={analysisZeroConfidence} article={mockArticle} />)

      expect(screen.getByText('0.00%')).toBeInTheDocument()
    })

    it('should handle negative sentiment score', () => {
      const analysisNegativeScore: Analysis = {
        ...mockAnalysis,
        sentiment: {
          ...mockAnalysis.sentiment,
          overallSentiment: -0.75
        }
      }

      render(<AnalysisDetails analysis={analysisNegativeScore} article={mockArticle} />)

      expect(screen.getByText('-75.00%')).toBeInTheDocument()
    })
  })

  describe('Snapshot Testing', () => {
    it('should match snapshot with full analysis', () => {
      const { container } = render(<AnalysisDetails analysis={mockAnalysis} article={mockArticle} />)

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot with no signals', () => {
      const { container } = render(
        <AnalysisDetails analysis={mockAnalysisNoSignals} article={mockArticle} />
      )

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot with negative sentiment', () => {
      const negativeAnalysis: Analysis = {
        ...mockAnalysis,
        sentiment: {
          ...mockAnalysis.sentiment,
          sentiment: 'NEGATIVE',
          overallSentiment: -0.65
        }
      }

      const { container } = render(
        <AnalysisDetails analysis={negativeAnalysis} article={mockArticle} />
      )

      expect(container).toMatchSnapshot()
    })
  })
})

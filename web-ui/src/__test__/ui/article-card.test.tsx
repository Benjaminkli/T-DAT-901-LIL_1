import { fireEvent, render, screen } from '@testing-library/react';



import { ArticleCard } from '@/components/article-card';
import type { Analysis, Article } from '@/types/api';





jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    img: ({ children, ...props }: any) => <img {...props} alt={props.alt} />
  }
}))

// Mock date-fns to use a fixed timezone (UTC+1 to match snapshots created locally)
jest.mock('date-fns', () => {
  const actual = jest.requireActual<typeof import('date-fns')>('date-fns')
  const { formatInTimeZone } = jest.requireActual<typeof import('date-fns-tz')>('date-fns-tz')
  return {
    ...actual,
    format: (date: Date | number, formatStr: string) => {
      // Always format in Europe/Paris timezone (UTC+1) to match local snapshots
      return formatInTimeZone(date, 'Europe/Paris', formatStr)
    }
  }
})

describe('ArticleCard Component', () => {
  // Fix timezone issue: use timestamp that is consistent across timezones
  // 2024-01-01 12:00:00 UTC
  const FIXED_TIMESTAMP = 1704110400


  const mockArticle: Article = {
    articleId: '1',
    title: 'Bitcoin Reaches New Heights',
    summary: 'Bitcoin has reached an all-time high today.',
    url: 'https://example.com/article',
    canonicalUrl: 'https://example.com/article',
    source: 'CryptoNews',
    publishedAt: FIXED_TIMESTAMP,
    fetchedAt: FIXED_TIMESTAMP,
    images: ['https://example.com/image.jpg'],
    tags: ['bitcoin', 'cryptocurrency', 'market'],
    content: '',
    authors: [],
    categories: [],
    tickers: [],
    contentHash: 'hash123',
    metadata: {}
  }

  const mockAnalysis: Analysis = {
    analysisId: '1',
    articleId: '1',
    sentiment: {
      sentiment: 'POSITIVE',
      overallSentiment: 0.85,
      confidence: 0.9,
      keyPhrases: ['bullish', 'growth'],
      reasoning: 'Positive sentiment detected',
      method: 'NLP'
    },
    risk: {
      urgencyLevel: 'HIGH',
      riskScore: 0.7,
      features: {},
      confidence: 0.8
    },
    cryptos: {
      entities: [],
      method: 'NER',
      reasoning: 'Crypto entities detected',
      totalMentions: 5,
      avgConfidence: 0.85
    },
    signals: {
      signals: [],
      totalSignals: 0,
      avgConfidence: 0
    },
    timestamp: FIXED_TIMESTAMP
  }

  describe('Rendering', () => {
    it('should render article title', () => {
      render(<ArticleCard article={mockArticle} />)

      expect(
        screen.getByText('Bitcoin Reaches New Heights')
      ).toBeInTheDocument()
    })

    it('should render article summary', () => {
      render(<ArticleCard article={mockArticle} />)

      expect(
        screen.getByText('Bitcoin has reached an all-time high today.')
      ).toBeInTheDocument()
    })

    it('should render source badge', () => {
      render(<ArticleCard article={mockArticle} />)

      expect(screen.getByText('CryptoNews')).toBeInTheDocument()
    })

    it('should render formatted date', () => {
      render(<ArticleCard article={mockArticle} />)

      expect(screen.getByText(/01 Jan 2024/)).toBeInTheDocument()
    })

    it('should render article image when available', () => {
      render(<ArticleCard article={mockArticle} />)

      const image = screen.getByAltText('Bitcoin Reaches New Heights')
      expect(image).toBeInTheDocument()
      expect(image).toHaveAttribute('src', 'https://example.com/image.jpg')
    })

    it('should not render image when not available', () => {
      const articleWithoutImage = { ...mockArticle, images: [] }
      render(<ArticleCard article={articleWithoutImage} />)

      const image = screen.queryByAltText('Bitcoin Reaches New Heights')
      expect(image).not.toBeInTheDocument()
    })
  })

  describe('Tags', () => {
    it('should render article tags', () => {
      render(<ArticleCard article={mockArticle} />)

      expect(screen.getByText('bitcoin')).toBeInTheDocument()
      expect(screen.getByText('cryptocurrency')).toBeInTheDocument()
      expect(screen.getByText('market')).toBeInTheDocument()
    })

    it('should limit tags to 5 and show more indicator', () => {
      const articleWithManyTags = {
        ...mockArticle,
        tags: ['tag1', 'tag2', 'tag3', 'tag4', 'tag5', 'tag6', 'tag7']
      }

      render(<ArticleCard article={articleWithManyTags} />)

      expect(screen.getByText('+2 more')).toBeInTheDocument()
    })

    it('should not render tags section when no tags', () => {
      const articleWithoutTags = { ...mockArticle, tags: [] }
      const { container } = render(<ArticleCard article={articleWithoutTags} />)

      const badges = container.querySelectorAll('[data-slot="badge"]')
      // Should only have the source badge
      expect(badges.length).toBeLessThanOrEqual(1)
    })
  })

  describe('External Link', () => {
    it('should render link with correct URL', () => {
      render(<ArticleCard article={mockArticle} />)

      const link = screen.getByRole('link', {
        name: /Bitcoin Reaches New Heights/i
      })
      expect(link).toHaveAttribute('href', 'https://example.com/article')
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    })
  })

  describe('Analysis Section', () => {
    it('should render analysis when provided', () => {
      render(<ArticleCard article={mockArticle} analysis={mockAnalysis} />)

      expect(screen.getByText('Sentiment:')).toBeInTheDocument()
      expect(screen.getByText('Risk:')).toBeInTheDocument()
    })

    it('should not render analysis when not provided', () => {
      render(<ArticleCard article={mockArticle} />)

      expect(screen.queryByText('Sentiment:')).not.toBeInTheDocument()
      expect(screen.queryByText('Risk:')).not.toBeInTheDocument()
    })

    it('should display positive sentiment correctly', () => {
      render(<ArticleCard article={mockArticle} analysis={mockAnalysis} />)

      expect(screen.getByText(/POSITIVE/i)).toBeInTheDocument()
      expect(screen.getByText(/85\.0%/)).toBeInTheDocument()
    })

    it('should display negative sentiment correctly', () => {
      const negativeAnalysis: Analysis = {
        ...mockAnalysis,
        sentiment: {
          sentiment: 'NEGATIVE',
          overallSentiment: -0.65,
          confidence: 0.9,
          keyPhrases: ['bearish'],
          reasoning: 'Negative sentiment',
          method: 'NLP'
        }
      }

      render(<ArticleCard article={mockArticle} analysis={negativeAnalysis} />)

      expect(screen.getByText(/NEGATIVE/i)).toBeInTheDocument()
      expect(screen.getByText(/-65\.0%/)).toBeInTheDocument()
    })

    it('should display risk level', () => {
      render(<ArticleCard article={mockArticle} analysis={mockAnalysis} />)

      expect(screen.getByText('HIGH')).toBeInTheDocument()
    })

    it('should render View Analysis button when analysis provided', () => {
      render(<ArticleCard article={mockArticle} analysis={mockAnalysis} />)

      expect(screen.getByText('View Analysis')).toBeInTheDocument()
    })

    it('should call onViewAnalysis when button clicked', () => {
      const handleViewAnalysis = jest.fn()
      render(
        <ArticleCard
          article={mockArticle}
          analysis={mockAnalysis}
          onViewAnalysis={handleViewAnalysis}
        />
      )

      const button = screen.getByText('View Analysis')
      fireEvent.click(button)

      expect(handleViewAnalysis).toHaveBeenCalledTimes(1)
    })
  })

  describe('Sentiment Colors', () => {
    it('should apply green color for positive sentiment', () => {
      const { container } = render(
        <ArticleCard article={mockArticle} analysis={mockAnalysis} />
      )

      // Trouve le badge qui contient "POSITIVE" via regex
      const badges = container.querySelectorAll('[data-slot="badge"]')
      const sentimentBadge = Array.from(badges).find(badge =>
        badge.textContent?.includes('POSITIVE')
      )

      expect(sentimentBadge).toHaveClass('text-green-600')
    })

    it('should apply red color for negative sentiment', () => {
      const negativeAnalysis: Analysis = {
        ...mockAnalysis,
        sentiment: {
          sentiment: 'NEGATIVE',
          overallSentiment: -0.5,
          confidence: 0.9,
          keyPhrases: [],
          reasoning: '',
          method: 'NLP'
        }
      }

      const { container } = render(
        <ArticleCard article={mockArticle} analysis={negativeAnalysis} />
      )

      const badges = container.querySelectorAll('[data-slot="badge"]')
      const sentimentBadge = Array.from(badges).find(badge =>
        badge.textContent?.includes('NEGATIVE')
      )

      expect(sentimentBadge).toHaveClass('text-red-600')
    })

    it('should apply gray color for neutral sentiment', () => {
      const neutralAnalysis: Analysis = {
        ...mockAnalysis,
        sentiment: {
          sentiment: 'NEUTRAL',
          overallSentiment: 0,
          confidence: 0.9,
          keyPhrases: [],
          reasoning: '',
          method: 'NLP'
        }
      }

      const { container } = render(
        <ArticleCard article={mockArticle} analysis={neutralAnalysis} />
      )

      const badges = container.querySelectorAll('[data-slot="badge"]')
      const sentimentBadge = Array.from(badges).find(badge =>
        badge.textContent?.includes('NEUTRAL')
      )

      expect(sentimentBadge).toHaveClass('text-gray-600')
    })
  })

  describe('Risk Colors', () => {
    it('should apply correct color for CRITICAL risk', () => {
      const criticalAnalysis: Analysis = {
        ...mockAnalysis,
        risk: {
          urgencyLevel: 'CRITICAL',
          riskScore: 0.9,
          features: {},
          confidence: 0.9
        }
      }

      render(<ArticleCard article={mockArticle} analysis={criticalAnalysis} />)

      const badge = screen.getByText('CRITICAL').closest('[data-slot="badge"]')
      expect(badge).toHaveClass('text-red-700')
    })

    it('should apply correct color for HIGH risk', () => {
      render(<ArticleCard article={mockArticle} analysis={mockAnalysis} />)

      const badge = screen.getByText('HIGH').closest('[data-slot="badge"]')
      expect(badge).toHaveClass('text-orange-700')
    })

    it('should apply correct color for MEDIUM risk', () => {
      const mediumAnalysis: Analysis = {
        ...mockAnalysis,
        risk: {
          urgencyLevel: 'MEDIUM',
          riskScore: 0.5,
          features: {},
          confidence: 0.8
        }
      }

      render(<ArticleCard article={mockArticle} analysis={mediumAnalysis} />)

      const badge = screen.getByText('MEDIUM').closest('[data-slot="badge"]')
      expect(badge).toHaveClass('text-yellow-700')
    })

    it('should apply correct color for LOW risk', () => {
      const lowAnalysis: Analysis = {
        ...mockAnalysis,
        risk: {
          urgencyLevel: 'LOW',
          riskScore: 0.2,
          features: {},
          confidence: 0.7
        }
      }

      render(<ArticleCard article={mockArticle} analysis={lowAnalysis} />)

      const badge = screen.getByText('LOW').closest('[data-slot="badge"]')
      expect(badge).toHaveClass('text-green-700')
    })
  })

  describe('Snapshot Testing', () => {
    it('should match snapshot without analysis', () => {
      const { container } = render(<ArticleCard article={mockArticle} />)

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot with analysis', () => {
      const { container } = render(
        <ArticleCard article={mockArticle} analysis={mockAnalysis} />
      )

      expect(container).toMatchSnapshot()
    })
  })
})

import { render, screen, waitFor } from '@testing-library/react'

import { LatestArticles } from '@/components/latest-articles'
import { useWebsocket } from '@/hooks/websocket'
import type { Article } from '@/types/api'

// Mock date-fns-tz
jest.mock('date-fns-tz', () => ({
  formatInTimeZone: jest.fn(() => '01/01 12:00')
}))

// Mock WebSocket hook
jest.mock('@/hooks/websocket', () => ({
  useWebsocket: jest.fn()
}))

// Mock API
const mockGetLatestArticles = jest.fn()
jest.mock('@/services/api', () => ({
  api: {
    getLatestArticles: (...args: any[]) => mockGetLatestArticles(...args)
  }
}))

describe('LatestArticles Component', () => {
  const mockArticles: Article[] = [
    {
      articleId: 'article-1',
      title: 'Bitcoin Reaches New All-Time High',
      summary: 'Bitcoin has reached a new all-time high of $50,000.',
      url: 'https://example.com/article-1',
      canonicalUrl: 'https://example.com/article-1',
      source: 'CryptoNews',
      content: 'Full content here',
      authors: ['Author 1'],
      categories: ['Crypto'],
      tags: ['bitcoin'],
      tickers: ['BTC', 'ETH', 'SOL', 'ADA', 'DOT'],
      images: [],
      publishedAt: 1704110400,
      fetchedAt: 1704110400,
      contentHash: 'hash1',
      metadata: {}
    },
    {
      articleId: 'article-2',
      title: 'Ethereum 2.0 Update Coming Soon',
      summary: 'The Ethereum 2.0 update is expected to launch next month.',
      url: 'https://example.com/article-2',
      canonicalUrl: 'https://example.com/article-2',
      source: 'TechCrypto',
      content: 'Full content here',
      authors: ['Author 2'],
      categories: ['Crypto'],
      tags: ['ethereum'],
      tickers: ['ETH'],
      images: [],
      publishedAt: 1704110300,
      fetchedAt: 1704110300,
      contentHash: 'hash2',
      metadata: {}
    },
    {
      articleId: 'article-3',
      title: 'Crypto Market Analysis',
      summary: 'A comprehensive analysis of the crypto market trends.',
      url: 'https://example.com/article-3',
      canonicalUrl: 'https://example.com/article-3',
      source: 'MarketWatch',
      content: 'Full content here',
      authors: ['Author 3'],
      categories: ['Market'],
      tags: ['analysis'],
      tickers: ['BTC', 'ETH'],
      images: [],
      publishedAt: 1704110200,
      fetchedAt: 1704110200,
      contentHash: 'hash3',
      metadata: {}
    }
  ]

  const mockSubscribe = jest.fn()
  const mockUnsubscribe = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(useWebsocket as jest.Mock).mockReturnValue({
      isConnected: false,
      subscribe: mockSubscribe
    })
    mockGetLatestArticles.mockResolvedValue(mockArticles)
  })

  describe('Initial Render', () => {
    it('should render title with icon', async () => {
      render(<LatestArticles />)

      await waitFor(() => {
        expect(screen.getByText('Latest Articles')).toBeInTheDocument()
      })
    })

    it('should show loading skeletons initially', () => {
      render(<LatestArticles />)

      const skeletons = document.querySelectorAll('[data-slot="skeleton"]')
      expect(skeletons.length).toBeGreaterThan(0)
    })

    it('should call API to fetch initial articles', async () => {
      render(<LatestArticles />)

      await waitFor(() => {
        expect(mockGetLatestArticles).toHaveBeenCalledWith(3)
      })
    })

    it('should display articles after loading', async () => {
      render(<LatestArticles />)

      await waitFor(() => {
        expect(
          screen.getByText('Bitcoin Reaches New All-Time High')
        ).toBeInTheDocument()
        expect(
          screen.getByText('Ethereum 2.0 Update Coming Soon')
        ).toBeInTheDocument()
        expect(screen.getByText('Crypto Market Analysis')).toBeInTheDocument()
      })
    })
  })

  describe('WebSocket Connection', () => {
    it('should show Live badge when connected', async () => {
      ;(useWebsocket as jest.Mock).mockReturnValue({
        isConnected: true,
        subscribe: mockSubscribe
      })

      render(<LatestArticles />)

      await waitFor(() => {
        expect(screen.getByText('Live')).toBeInTheDocument()
      })
    })

    it('should not show Live badge when disconnected', async () => {
      ;(useWebsocket as jest.Mock).mockReturnValue({
        isConnected: false,
        subscribe: mockSubscribe
      })

      render(<LatestArticles />)

      await waitFor(() => {
        expect(screen.queryByText('Live')).not.toBeInTheDocument()
      })
    })

    it('should subscribe to new articles when connected', async () => {
      mockSubscribe.mockReturnValue({ unsubscribe: mockUnsubscribe })
      ;(useWebsocket as jest.Mock).mockReturnValue({
        isConnected: true,
        subscribe: mockSubscribe
      })

      render(<LatestArticles />)

      await waitFor(() => {
        expect(mockSubscribe).toHaveBeenCalledWith(
          '/topic/new-article',
          expect.any(Function)
        )
      })
    })

    it('should unsubscribe on unmount', async () => {
      mockSubscribe.mockReturnValue({ unsubscribe: mockUnsubscribe })
      ;(useWebsocket as jest.Mock).mockReturnValue({
        isConnected: true,
        subscribe: mockSubscribe
      })

      const { unmount } = render(<LatestArticles />)

      await waitFor(() => {
        expect(mockSubscribe).toHaveBeenCalled()
      })

      unmount()

      expect(mockUnsubscribe).toHaveBeenCalled()
    })
  })

  describe('Article Display', () => {
    it('should display article titles', async () => {
      render(<LatestArticles />)

      await waitFor(() => {
        expect(
          screen.getByText('Bitcoin Reaches New All-Time High')
        ).toBeInTheDocument()
        expect(
          screen.getByText('Ethereum 2.0 Update Coming Soon')
        ).toBeInTheDocument()
      })
    })

    it('should display article summaries', async () => {
      render(<LatestArticles />)

      await waitFor(() => {
        expect(
          screen.getByText(/Bitcoin has reached a new all-time high/i)
        ).toBeInTheDocument()
        expect(
          screen.getByText(/Ethereum 2.0 update is expected/i)
        ).toBeInTheDocument()
      })
    })

    it('should display article tickers', async () => {
      render(<LatestArticles />)

      await waitFor(() => {
        expect(screen.getAllByText('BTC').length).toBeGreaterThan(0)
        expect(screen.getAllByText('ETH').length).toBeGreaterThan(0)
      })
    })

    it('should limit visible tickers to 3 and show remaining count', async () => {
      render(<LatestArticles />)

      await waitFor(() => {
        const btcBadges = screen.getAllByText('BTC')
        expect(btcBadges.length).toBeGreaterThan(0)

        const remainingBadge = screen.queryByText('+2')
        expect(remainingBadge).toBeInTheDocument()
      })
    })

    it('should display formatted timestamps', async () => {
      render(<LatestArticles />)

      await waitFor(() => {
        const timestamps = screen.getAllByText('01/01 12:00')
        expect(timestamps.length).toBeGreaterThan(0)
      })
    })

    it('should render external link for each article', async () => {
      render(<LatestArticles />)

      await waitFor(() => {
        const links = screen.getAllByLabelText('Open article in new tab')
        expect(links.length).toBe(3)
        expect(links[0]).toHaveAttribute(
          'href',
          'https://example.com/article-1'
        )
        expect(links[0]).toHaveAttribute('target', '_blank')
        expect(links[0]).toHaveAttribute('rel', 'noopener noreferrer')
      })
    })
  })

  describe('Empty State', () => {
    it('should display empty state when no articles', async () => {
      mockGetLatestArticles.mockResolvedValue([])

      render(<LatestArticles />)

      await waitFor(() => {
        expect(screen.getByText('No articles available')).toBeInTheDocument()
      })
    })

    it('should not display scroll area when no articles', async () => {
      mockGetLatestArticles.mockResolvedValue([])

      render(<LatestArticles />)

      await waitFor(() => {
        expect(screen.queryByRole('region')).not.toBeInTheDocument()
      })
    })
  })

  describe('Error Handling', () => {
    it('should handle API error gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation()
      mockGetLatestArticles.mockRejectedValue(new Error('API Error'))

      render(<LatestArticles />)

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          'Failed to load initial articles:',
          expect.any(Error)
        )
      })

      await waitFor(() => {
        expect(screen.getByText('No articles available')).toBeInTheDocument()
      })

      consoleErrorSpy.mockRestore()
    })

    it('should handle invalid WebSocket message gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation()
      mockSubscribe.mockImplementation((_topic, callback) => {
        callback('invalid json')
        return { unsubscribe: mockUnsubscribe }
      })
      ;(useWebsocket as jest.Mock).mockReturnValue({
        isConnected: true,
        subscribe: mockSubscribe
      })

      render(<LatestArticles />)

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          'Error parsing article:',
          expect.any(Error)
        )
      })

      consoleErrorSpy.mockRestore()
    })
  })

  describe('Real-time Updates', () => {
    it('should add new article from WebSocket to the top', async () => {
      let messageCallback: (message: string) => void = () => {}

      mockSubscribe.mockImplementation((_topic, callback) => {
        messageCallback = callback
        return { unsubscribe: mockUnsubscribe }
      })
      ;(useWebsocket as jest.Mock).mockReturnValue({
        isConnected: true,
        subscribe: mockSubscribe
      })

      render(<LatestArticles />)

      await waitFor(() => {
        expect(
          screen.getByText('Bitcoin Reaches New All-Time High')
        ).toBeInTheDocument()
      })

      const newArticle = {
        articleId: 'article-new',
        title: 'Breaking: New Crypto Regulation',
        summary: 'New regulations announced for crypto markets.',
        url: 'https://example.com/article-new',
        canonicalUrl: 'https://example.com/article-new',
        source: 'NewsSource',
        content: 'Full content',
        authors: ['Author'],
        categories: ['News'],
        tags: ['regulation'],
        tickers: ['BTC'],
        images: [],
        publishedAt: 1704110500,
        fetchedAt: 1704110500,
        contentHash: 'hash-new',
        metadata: {}
      }

      messageCallback(JSON.stringify(newArticle))

      await waitFor(() => {
        expect(
          screen.getByText('Breaking: New Crypto Regulation')
        ).toBeInTheDocument()
      })
    })

    it('should maintain maximum of 3 articles after new article arrives', async () => {
      let messageCallback: (message: string) => void = () => {}

      mockSubscribe.mockImplementation((_topic, callback) => {
        messageCallback = callback
        return { unsubscribe: mockUnsubscribe }
      })
      ;(useWebsocket as jest.Mock).mockReturnValue({
        isConnected: true,
        subscribe: mockSubscribe
      })

      render(<LatestArticles />)

      await waitFor(() => {
        expect(screen.getByText('Crypto Market Analysis')).toBeInTheDocument()
      })

      const newArticle = {
        articleId: 'article-new',
        title: 'Breaking News',
        summary: 'New summary',
        url: 'https://example.com/article-new',
        canonicalUrl: 'https://example.com/article-new',
        source: 'Source',
        content: 'Content',
        authors: [],
        categories: [],
        tags: [],
        tickers: ['BTC'],
        images: [],
        publishedAt: 1704110500,
        fetchedAt: 1704110500,
        contentHash: 'hash',
        metadata: {}
      }

      messageCallback(JSON.stringify(newArticle))

      await waitFor(() => {
        expect(screen.getByText('Breaking News')).toBeInTheDocument()
      })

      const allTitles = screen.queryAllByRole('heading', { level: 4 })
      expect(allTitles.length).toBeLessThanOrEqual(3)
    })
  })

  describe('Sorting', () => {
    it('should sort articles by publishedAt in descending order', async () => {
      const unsortedArticles = [
        { ...mockArticles[2], publishedAt: 1704110200 },
        { ...mockArticles[0], publishedAt: 1704110400 },
        { ...mockArticles[1], publishedAt: 1704110300 }
      ]

      mockGetLatestArticles.mockResolvedValue(unsortedArticles)

      render(<LatestArticles />)

      await waitFor(() => {
        const titles = screen.getAllByRole('heading', { level: 4 })
        expect(titles[0]).toHaveTextContent('Bitcoin Reaches New All-Time High')
        expect(titles[1]).toHaveTextContent('Ethereum 2.0 Update Coming Soon')
        expect(titles[2]).toHaveTextContent('Crypto Market Analysis')
      })
    })
  })

  describe('Custom className', () => {
    it('should apply custom className to component', () => {
      const { container } = render(<LatestArticles className='custom-class' />)

      const card = container.querySelector('.custom-class')
      expect(card).toBeInTheDocument()
    })
  })

  describe('Snapshot Tests', () => {
    it('should match snapshot with articles', async () => {
      const { container } = render(<LatestArticles />)

      await waitFor(() => {
        expect(
          screen.getByText('Bitcoin Reaches New All-Time High')
        ).toBeInTheDocument()
      })

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot with empty state', async () => {
      mockGetLatestArticles.mockResolvedValue([])

      const { container } = render(<LatestArticles />)

      await waitFor(() => {
        expect(screen.getByText('No articles available')).toBeInTheDocument()
      })

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot with Live badge', async () => {
      ;(useWebsocket as jest.Mock).mockReturnValue({
        isConnected: true,
        subscribe: mockSubscribe
      })

      const { container } = render(<LatestArticles />)

      await waitFor(() => {
        expect(screen.getByText('Live')).toBeInTheDocument()
      })

      expect(container).toMatchSnapshot()
    })
  })
})

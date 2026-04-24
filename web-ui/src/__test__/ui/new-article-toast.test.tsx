import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { NewArticleToast } from '@/components/new-article-toast'
import type { Article } from '@/types/api'

// Mock framer-motion
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>
  },
  AnimatePresence: ({ children }: any) => <>{children}</>
}))

describe('NewArticleToast Component', () => {
  const mockArticle: Article = {
    articleId: 'article-1',
    title: 'Bitcoin Reaches New All-Time High',
    summary: 'Bitcoin has reached a new all-time high of $50,000.',
    url: 'https://example.com/article-1',
    canonicalUrl: 'https://example.com/article-1',
    source: 'CryptoNews',
    content: 'Full article content here',
    authors: ['John Doe'],
    categories: ['Crypto'],
    tags: ['bitcoin', 'cryptocurrency'],
    tickers: ['BTC', 'ETH'],
    images: [],
    publishedAt: 1704110400,
    fetchedAt: 1704110400,
    contentHash: 'abc123',
    metadata: {}
  }

  const mockOnDismiss = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.runOnlyPendingTimers()
    jest.useRealTimers()
  })

  describe('Visibility', () => {
    it('should not render when article is null', () => {
      render(<NewArticleToast article={null} onDismiss={mockOnDismiss} />)

      expect(
        screen.queryByText('New Article Published!')
      ).not.toBeInTheDocument()
    })

    it('should render when article is provided', () => {
      render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      expect(screen.getByText('New Article Published!')).toBeInTheDocument()
    })

    it('should auto-dismiss after 5 seconds', () => {
      render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      expect(screen.getByText('New Article Published!')).toBeInTheDocument()

      jest.advanceTimersByTime(5000)
      jest.advanceTimersByTime(300)

      expect(mockOnDismiss).toHaveBeenCalled()
    })

    it('should call onDismiss after animation delay', () => {
      render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      jest.advanceTimersByTime(5000)
      jest.advanceTimersByTime(300)

      expect(mockOnDismiss).toHaveBeenCalledTimes(1)
    })
  })

  describe('Content Display', () => {
    it('should display notification title', () => {
      render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      expect(screen.getByText('New Article Published!')).toBeInTheDocument()
    })

    it('should display "Just now" timestamp', () => {
      render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      expect(screen.getByText('Just now')).toBeInTheDocument()
    })

    it('should display article title', () => {
      render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      expect(
        screen.getByText('Bitcoin Reaches New All-Time High')
      ).toBeInTheDocument()
    })

    it('should display article source', () => {
      render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      expect(screen.getByText('CryptoNews')).toBeInTheDocument()
    })

    it('should display first ticker when available', () => {
      render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      expect(screen.getByText('BTC')).toBeInTheDocument()
    })

    it('should not display ticker badge when no tickers', () => {
      const articleNoTickers = {
        ...mockArticle,
        tickers: []
      }

      render(
        <NewArticleToast article={articleNoTickers} onDismiss={mockOnDismiss} />
      )

      expect(screen.queryByText('BTC')).not.toBeInTheDocument()
    })

    it('should display only first ticker even when multiple exist', () => {
      render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      expect(screen.getByText('BTC')).toBeInTheDocument()
      expect(screen.queryByText('ETH')).not.toBeInTheDocument()
    })
  })

  describe('Icons', () => {
    it('should render newspaper icon', () => {
      const { container } = render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      const icon = container.querySelector('.lucide-newspaper')
      expect(icon).toBeInTheDocument()
    })

    it('should render close icon', () => {
      const { container } = render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      const closeIcon = container.querySelector('.lucide-x')
      expect(closeIcon).toBeInTheDocument()
    })
  })

  describe('Manual Dismissal', () => {
    it('should render close button', () => {
      render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      const closeButton = screen.getByRole('button')
      expect(closeButton).toBeInTheDocument()
    })

    it('should call onDismiss when close button is clicked', async () => {
      const user = userEvent.setup({ delay: null })
      render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      const closeButton = screen.getByRole('button')
      await user.click(closeButton)

      jest.runAllTimers()

      expect(mockOnDismiss).toHaveBeenCalled()
    })
  })

  describe('Article Updates', () => {
    it('should reset timer when article changes', () => {
      const { rerender } = render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      const newArticle = {
        ...mockArticle,
        articleId: 'article-2',
        title: 'New Title'
      }

      rerender(
        <NewArticleToast article={newArticle} onDismiss={mockOnDismiss} />
      )

      expect(screen.getByText('New Title')).toBeInTheDocument()
    })

    it('should handle transition from null to article', () => {
      const { rerender } = render(
        <NewArticleToast article={null} onDismiss={mockOnDismiss} />
      )

      expect(
        screen.queryByText('New Article Published!')
      ).not.toBeInTheDocument()

      rerender(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      expect(screen.getByText('New Article Published!')).toBeInTheDocument()
    })

    it('should handle transition from article to null', () => {
      const { rerender } = render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      expect(screen.getByText('New Article Published!')).toBeInTheDocument()

      rerender(<NewArticleToast article={null} onDismiss={mockOnDismiss} />)

      expect(
        screen.queryByText('New Article Published!')
      ).not.toBeInTheDocument()
    })
  })

  describe('Layout and Styling', () => {
    it('should have gradient border styling', () => {
      const { container } = render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      const gradientBorder = container.querySelector(
        '.bg-gradient-to-r.from-blue-500.to-purple-500'
      )
      expect(gradientBorder).toBeInTheDocument()
    })

    it('should be positioned fixed at top-right', () => {
      const { container } = render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      const toast = container.querySelector('.fixed.top-4.right-4')
      expect(toast).toBeInTheDocument()
    })

    it('should have z-50 for proper stacking', () => {
      const { container } = render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      const toast = container.querySelector('.z-50')
      expect(toast).toBeInTheDocument()
    })
  })

  describe('Title Truncation', () => {
    it('should apply line-clamp-2 to long titles', () => {
      const longTitleArticle = {
        ...mockArticle,
        title:
          'This is a very long article title that should be truncated after two lines to maintain consistent layout'
      }

      const { container } = render(
        <NewArticleToast article={longTitleArticle} onDismiss={mockOnDismiss} />
      )

      const titleElement = container.querySelector('.line-clamp-2')
      expect(titleElement).toBeInTheDocument()
    })
  })

  describe('Snapshot Tests', () => {
    it('should match snapshot when visible', () => {
      const { container } = render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot when hidden', () => {
      const { container } = render(
        <NewArticleToast article={null} onDismiss={mockOnDismiss} />
      )

      expect(container).toMatchSnapshot()
    })

    it('should match snapshot with no tickers', () => {
      const articleNoTickers = {
        ...mockArticle,
        tickers: []
      }

      const { container } = render(
        <NewArticleToast article={articleNoTickers} onDismiss={mockOnDismiss} />
      )

      expect(container).toMatchSnapshot()
    })
  })

  describe('Edge Cases', () => {
    it('should handle rapid article changes', () => {
      const { rerender } = render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      const article2 = {
        ...mockArticle,
        articleId: 'article-2',
        title: 'Article 2'
      }
      const article3 = {
        ...mockArticle,
        articleId: 'article-3',
        title: 'Article 3'
      }

      rerender(<NewArticleToast article={article2} onDismiss={mockOnDismiss} />)
      rerender(<NewArticleToast article={article3} onDismiss={mockOnDismiss} />)

      expect(screen.getByText('Article 3')).toBeInTheDocument()
      expect(screen.queryByText('Article 2')).not.toBeInTheDocument()
    })

    it('should handle empty article title', () => {
      const emptyTitleArticle = {
        ...mockArticle,
        title: ''
      }

      render(
        <NewArticleToast
          article={emptyTitleArticle}
          onDismiss={mockOnDismiss}
        />
      )

      expect(screen.getByText('New Article Published!')).toBeInTheDocument()
    })

    it('should cleanup timers on unmount', () => {
      const { unmount } = render(
        <NewArticleToast article={mockArticle} onDismiss={mockOnDismiss} />
      )

      unmount()

      jest.advanceTimersByTime(5000)

      expect(mockOnDismiss).not.toHaveBeenCalled()
    })
  })
})

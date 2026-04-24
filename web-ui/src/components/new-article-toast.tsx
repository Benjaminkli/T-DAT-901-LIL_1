import { AnimatePresence, motion } from 'framer-motion'
import { Newspaper, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Article } from '@/types/api'

interface NewArticleToastProps {
  article: Article | null
  onDismiss: () => void
}

export function NewArticleToast({ article, onDismiss }: NewArticleToastProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (article) {
      setIsVisible(true)

      const timer = setTimeout(() => {
        setIsVisible(false)
        setTimeout(onDismiss, 300)
      }, 5000)

      return () => {
        clearTimeout(timer)
      }
    }
  }, [article, onDismiss])

  const handleDismiss = () => {
    setIsVisible(false)
    setTimeout(onDismiss, 300)
  }

  return (
    <AnimatePresence>
      {isVisible && article && (
        <motion.div
          initial={{ opacity: 0, y: -100, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -100, scale: 0.9 }}
          transition={{ type: 'spring', damping: 20 }}
          className='fixed top-4 right-4 z-50 max-w-md'
        >
          <div className='bg-gradient-to-r from-blue-500 to-purple-500 p-[2px] rounded-lg shadow-2xl'>
            <div className='bg-background rounded-lg p-4 space-y-2'>
              <div className='flex items-start justify-between gap-2'>
                <div className='flex items-center gap-2'>
                  <div className='p-2 bg-blue-500/20 rounded-full'>
                    <Newspaper className='w-5 h-5 text-blue-500' />
                  </div>
                  <div>
                    <p className='font-semibold text-sm'>
                      New Article Published!
                    </p>
                    <p className='text-xs text-muted-foreground'>Just now</p>
                  </div>
                </div>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={handleDismiss}
                  className='h-6 w-6 p-0'
                >
                  <X className='w-4 h-4' />
                </Button>
              </div>

              <div className='space-y-1'>
                <p className='text-sm font-medium line-clamp-2'>
                  {article.title}
                </p>
                <div className='flex items-center gap-2'>
                  <Badge variant='outline' className='text-xs'>
                    {article.source}
                  </Badge>
                  {article.tickers.length > 0 && (
                    <Badge variant='secondary' className='text-xs'>
                      {article.tickers[0]}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

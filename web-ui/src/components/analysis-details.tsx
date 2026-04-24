import { format } from 'date-fns'
import { ExternalLink } from 'lucide-react'

import { SignalsChart } from '@/components/signals-chart'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import type { Analysis, Article } from '@/types/api'

interface AnalysisDetailsProps {
  readonly analysis: Analysis
  readonly article: Article
}

export function AnalysisDetails({ analysis, article }: AnalysisDetailsProps) {
  const timestamp = format(
    new Date(analysis.timestamp * 1000),
    'dd MMM yyyy HH:mm:ss'
  )

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'POSITIVE':
        return 'bg-green-100 text-green-800'
      case 'NEGATIVE':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getRiskColor = (urgency: string) => {
    switch (urgency) {
      case 'CRITICAL':
        return 'bg-red-200 text-red-900'
      case 'HIGH':
        return 'bg-orange-200 text-orange-900'
      case 'MEDIUM':
        return 'bg-yellow-200 text-yellow-900'
      case 'LOW':
        return 'bg-green-200 text-green-900'
      default:
        return 'bg-gray-200 text-gray-900'
    }
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle>Analysis Overview</CardTitle>
          <CardDescription>Analysis performed at {timestamp}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant='outline'
            className='w-full sm:w-auto'
            onClick={() => window.open(article.url, '_blank')}
          >
            <ExternalLink className='w-4 h-4 mr-2' />
            View Original Article
          </Button>
        </CardContent>
      </Card>

      {/* Sentiment Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Sentiment Analysis</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div className='space-y-2'>
              <span className='text-sm font-medium text-muted-foreground'>
                Sentiment
              </span>
              <div>
                <Badge
                  className={getSentimentColor(analysis.sentiment.sentiment)}
                >
                  {analysis.sentiment.sentiment}
                </Badge>
              </div>
            </div>
            <div className='space-y-2'>
              <span className='text-sm font-medium text-muted-foreground'>
                Score
              </span>
              <div className='text-2xl font-bold'>
                {(analysis.sentiment.overallSentiment * 100).toFixed(2)}%
              </div>
            </div>
            <div className='space-y-2'>
              <span className='text-sm font-medium text-muted-foreground'>
                Confidence
              </span>
              <div className='text-2xl font-bold'>
                {(analysis.sentiment.confidence * 100).toFixed(2)}%
              </div>
            </div>
          </div>

          <div className='space-y-2'>
            <span className='text-sm font-medium'>Key Phrases</span>
            <div className='space-y-2'>
              {analysis.sentiment.keyPhrases.map(phrase => (
                <div
                  key={`phrase-${phrase.substring(0, 20)}`}
                  className='text-sm p-3 bg-muted rounded-md border'
                >
                  {phrase}
                </div>
              ))}
            </div>
          </div>

          <div className='space-y-2'>
            <span className='text-sm font-medium'>Method</span>
            <p className='text-sm text-muted-foreground'>
              {analysis.sentiment.method}
            </p>
          </div>

          <div className='space-y-2'>
            <span className='text-sm font-medium'>Reasoning</span>
            <p className='text-sm text-muted-foreground'>
              {analysis.sentiment.reasoning}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Risk Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Risk Analysis</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div className='space-y-2'>
              <span className='text-sm font-medium text-muted-foreground'>
                Urgency Level
              </span>
              <div>
                <Badge className={getRiskColor(analysis.risk.urgencyLevel)}>
                  {analysis.risk.urgencyLevel}
                </Badge>
              </div>
            </div>
            <div className='space-y-2'>
              <span className='text-sm font-medium text-muted-foreground'>
                Risk Score
              </span>
              <div className='text-2xl font-bold'>
                {(analysis.risk.riskScore * 100).toFixed(2)}%
              </div>
            </div>
            <div className='space-y-2'>
              <span className='text-sm font-medium text-muted-foreground'>
                Confidence
              </span>
              <div className='text-2xl font-bold'>
                {(analysis.risk.confidence * 100).toFixed(2)}%
              </div>
            </div>
          </div>

          {Object.keys(analysis.risk.features).length > 0 && (
            <div className='space-y-2'>
              <span className='text-sm font-medium'>Risk Features</span>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Feature</TableHead>
                    <TableHead className='text-right'>Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(analysis.risk.features).map(
                    ([feature, score]) => (
                      <TableRow key={feature}>
                        <TableCell className='font-medium'>{feature}</TableCell>
                        <TableCell className='text-right'>
                          {(score * 100).toFixed(2)}%
                        </TableCell>
                      </TableRow>
                    )
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Crypto Entities */}
      <Card>
        <CardHeader>
          <CardTitle>Cryptocurrency Mentions</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div className='space-y-2'>
              <span className='text-sm font-medium text-muted-foreground'>
                Total Mentions
              </span>
              <div className='text-2xl font-bold'>
                {analysis.cryptos.totalMentions}
              </div>
            </div>
            <div className='space-y-2'>
              <span className='text-sm font-medium text-muted-foreground'>
                Average Confidence
              </span>
              <div className='text-2xl font-bold'>
                {(analysis.cryptos.avgConfidence * 100).toFixed(2)}%
              </div>
            </div>
          </div>

          <div className='space-y-2'>
            <span className='text-sm font-medium'>Method</span>
            <p className='text-sm text-muted-foreground'>
              {analysis.cryptos.method}
            </p>
          </div>

          <div className='space-y-2'>
            <span className='text-sm font-medium'>Reasoning</span>
            <p className='text-sm text-muted-foreground'>
              {analysis.cryptos.reasoning}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Signals */}
      {analysis.signals.signals.length > 0 && (
        <SignalsChart signals={analysis.signals.signals} />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Trading Signals Summary</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div className='space-y-2'>
              <span className='text-sm font-medium text-muted-foreground'>
                Total Signals
              </span>
              <div className='text-2xl font-bold'>
                {analysis.signals.totalSignals}
              </div>
            </div>
            <div className='space-y-2'>
              <span className='text-sm font-medium text-muted-foreground'>
                Average Confidence
              </span>
              <div className='text-2xl font-bold'>
                {(analysis.signals.avgConfidence * 100).toFixed(2)}%
              </div>
            </div>
          </div>

          {analysis.signals.totalSignals === 0 && (
            <p className='text-sm text-muted-foreground italic'>
              No trading signals detected in this analysis.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

import { TrendingDown, TrendingUp } from 'lucide-react'

import { AnimatedNumber } from '@/components/animated-number'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card'

interface StatsCardProps {
  title: string
  count: number
  percentage: number
  description?: string
}

export function StatsCard({
  title,
  count,
  percentage,
  description
}: StatsCardProps) {
  const formatedPercentage = `${percentage > 0 ? '+' : ''}${percentage.toFixed(2)}%`

  return (
    <Card className='@container/card'>
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className='text-2xl font-semibold tabular-nums @[250px]/card:text-3xl'>
          <AnimatedNumber value={count} />
        </CardTitle>
        <CardAction>
          <Badge variant='outline'>
            {percentage > 0 ? <TrendingUp /> : <TrendingDown />}
            {formatedPercentage}
          </Badge>
        </CardAction>
      </CardHeader>
      {description ? (
        <CardFooter className='flex-col items-start gap-1.5 text-sm'>
          <div className='line-clamp-1 flex gap-2 font-medium text-muted-foreground'>
            {description}
          </div>
        </CardFooter>
      ) : undefined}
    </Card>
  )
}

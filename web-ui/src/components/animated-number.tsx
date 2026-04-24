import CountUp from 'react-countup'

interface AnimatedNumberProps {
  value: number
  decimals?: number
  suffix?: string
  prefix?: string
  duration?: number
  className?: string
}

export function AnimatedNumber({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  duration = 1,
  className = ''
}: AnimatedNumberProps) {
  return (
    <CountUp
      end={value}
      decimals={decimals}
      suffix={suffix}
      prefix={prefix}
      duration={duration}
      separator=','
      className={className}
      preserveValue
      useEasing
    />
  )
}

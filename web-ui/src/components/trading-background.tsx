export function TradingBackground() {
  return (
    <div className='fixed inset-0 -z-10 overflow-hidden pointer-events-none'>
      <div
        className='absolute inset-0 opacity-[0.02] dark:opacity-[0.05]'
        style={{
          backgroundImage: `
            linear-gradient(to right, currentColor 1px, transparent 1px),
            linear-gradient(to bottom, currentColor 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      />

      <div className='absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-3xl animate-pulse' />
      <div className='absolute bottom-0 right-1/4 w-96 h-96 bg-green-500/10 dark:bg-green-500/5 rounded-full blur-3xl animate-pulse delay-700' />
      <div className='absolute top-1/2 left-1/2 w-96 h-96 bg-purple-500/10 dark:bg-purple-500/5 rounded-full blur-3xl animate-pulse delay-1000' />

      <svg
        className='absolute inset-0 w-full h-full opacity-[0.03] dark:opacity-[0.08]'
        xmlns='http://www.w3.org/2000/svg'
      >
        <defs>
          <linearGradient id='grad1' x1='0%' y1='0%' x2='100%' y2='100%'>
            <stop
              offset='0%'
              style={{ stopColor: 'rgb(59, 130, 246)', stopOpacity: 0.5 }}
            />
            <stop
              offset='100%'
              style={{ stopColor: 'rgb(16, 185, 129)', stopOpacity: 0.5 }}
            />
          </linearGradient>
        </defs>
        <path
          d='M0,200 Q250,50 500,150 T1000,200 L1000,0 L0,0 Z'
          fill='url(#grad1)'
          className='animate-pulse'
        />
        <path
          d='M0,400 Q300,250 600,350 T1200,400 L1200,600 L0,600 Z'
          fill='url(#grad1)'
          className='animate-pulse delay-500'
        />
      </svg>
    </div>
  )
}

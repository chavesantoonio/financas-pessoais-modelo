function BlocoPulsante({ className = '' }) {
  return (
    <div className={`animate-pulse rounded bg-ink/10 border-[3px] border-ink/20 ${className}`} />
  )
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-cream max-w-md mx-auto px-4 pb-10 pt-6 flex flex-col gap-8">
      <div className="flex flex-col gap-4 pt-2">
        <BlocoPulsante className="h-7 w-40" />
        <BlocoPulsante className="h-14 w-full" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <BlocoPulsante className="h-24" />
        <BlocoPulsante className="h-24" />
        <BlocoPulsante className="col-span-2 h-32" />
      </div>

      <BlocoPulsante className="h-16 w-full" />
      <BlocoPulsante className="h-64 w-full" />
      <BlocoPulsante className="h-56 w-full" />
      <BlocoPulsante className="h-48 w-full" />
      <BlocoPulsante className="h-48 w-full" />
    </div>
  )
}

export default DashboardSkeleton

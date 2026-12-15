import { ShieldAlert } from 'lucide-react'
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/components/ui/empty'

const AccessDenied = ({
  title = 'Access Denied',
  description = 'You do not have the required permissions to view this resource. If you believe this is an error, please reach out to your system administrator.',
}) => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-12 min-h-[400px]">
      <Empty className="max-w-md border border-dashed p-10 bg-card">
        <EmptyHeader>
          <div className="p-4 bg-error-bg text-error-content rounded-full mb-2 border border-error-header/10 dark:bg-destructive/20 dark:text-destructive dark:border-destructive/30">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <EmptyTitle className="text-h3 text-neutral-text font-bold">
            {title}
          </EmptyTitle>
          <EmptyDescription className="text-paragraph text-neutral-sub-content">
            {description}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  )
}

export default AccessDenied

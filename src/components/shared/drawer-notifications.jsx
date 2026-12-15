import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerClose } from '@/components/ui/drawer'
import { BellIcon, XIcon } from 'lucide-react'

const DrawerNotifications = () => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen} direction='right'>
      <DrawerTrigger asChild>
        <Button variant='outline' size='icon-sm' className='relative h-8 w-8 rounded-lg border-border hover:bg-muted/50 transition-colors cursor-pointer'>
          <BellIcon className="size-4 text-foreground" />
          <span className='sr-only'>Notifications</span>
        </Button>
      </DrawerTrigger>
      <DrawerContent className="h-full max-h-screen w-[420px] max-w-[90vw] flex flex-col bg-background border-l border-border shadow-2xl">
        <DrawerHeader className="flex flex-row items-center justify-between px-6 py-4 border-b border-border bg-muted/20 shrink-0">
          <DrawerTitle className="text-lg font-bold text-foreground">Notifications</DrawerTitle>
          <DrawerClose asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-muted/80 cursor-pointer">
              <XIcon className="size-4" />
            </Button>
          </DrawerClose>
        </DrawerHeader>
        <div className='flex-1 flex items-center justify-center text-sm text-muted-foreground'>
          No notifications
        </div>
      </DrawerContent>
    </Drawer>
  )
}

export default DrawerNotifications

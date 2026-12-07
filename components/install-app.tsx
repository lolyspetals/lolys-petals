'use client'

import { Download, Laptop, Smartphone } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useLang } from '@/lib/i18n'
import { consumePrompt, getInstallState, getServerInstallState, subscribeInstall } from '@/lib/install-prompt'
import { cn } from '@/lib/utils'

export function InstallAppButton({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { t } = useLang()
  const { promptEvent, installed } = useSyncExternalStore(subscribeInstall, getInstallState, getServerInstallState)
  const [open, setOpen] = useState(false)

  if (installed) return null

  async function handleClick() {
    if (promptEvent) {
      await promptEvent.prompt()
      await promptEvent.userChoice.catch(() => undefined)
      consumePrompt()
      return
    }
    setOpen(true)
  }

  const groups = [
    { icon: Smartphone, title: t.installIosTitle, steps: t.installIos },
    { icon: Smartphone, title: t.installAndroidTitle, steps: t.installAndroid },
    { icon: Laptop, title: t.installDesktopTitle, steps: t.installDesktop },
  ]

  return (
    <>
      <Button
        variant="outline"
        onClick={handleClick}
        className={cn('h-10 gap-2 rounded-full bg-card px-4', className)}
        aria-label={t.installApp}
      >
        <Download className="size-4" aria-hidden="true" />
        <span className={cn(compact && 'sr-only sm:not-sr-only')}>{t.installApp}</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl">{t.installTitle}</DialogTitle>
            <DialogDescription className="leading-relaxed">{t.installText}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            {groups.map((group) => (
              <section key={group.title} className="flex flex-col gap-2 rounded-xl bg-muted p-4">
                <h3 className="flex items-center gap-2 font-semibold">
                  <group.icon className="size-4 text-primary" aria-hidden="true" />
                  {group.title}
                </h3>
                <ol className="flex list-decimal flex-col gap-1 ps-5 text-sm leading-relaxed text-muted-foreground">
                  {group.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

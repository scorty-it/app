import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Drawer, DrawerClose, DrawerContent } from '@/components/ui/drawer'
import { useSchermoLargo } from './schermo.ts'

// Scheda, legenda e «Dove sei?»: sul telefono salgono dal basso; sul computer sono un pannello nella colonna di
// sinistra, staccato dai bordi come la ricerca, e la mappa accanto resta usabile (niente velo). Senza velo un clic
// fuori non chiude, quindi sul computer c'è la X.
export function Pannello({ aperto, onChiudi, chiudi, children }: { aperto: boolean; onChiudi: () => void; chiudi: string; children: ReactNode }) {
  const largo = useSchermoLargo()
  return (
    <Drawer
      open={aperto}
      onOpenChange={(a) => !a && onChiudi()}
      showSwipeHandle={!largo}
      swipeDirection={largo ? 'left' : 'down'}
      modal={!largo}
    >
      <DrawerContent
        // Staccato dai bordi: niente fascia di colore verso il bordo dello schermo (after), che serve solo ai pannelli attaccati.
        className={largo ? 'shadow-float [--drawer-inset:1rem] after:hidden data-[swipe-axis=x]:sm:[--drawer-content-width:440px] data-[swipe-direction=left]:rounded-3xl data-[swipe-direction=left]:border' : undefined}
      >
        {largo && (
          <div className="flex justify-end px-3 pt-3">
            <DrawerClose aria-label={chiudi} className="flex size-9 items-center justify-center rounded-full bg-muted transition-colors hover:bg-muted/70">
              <X className="size-4" />
            </DrawerClose>
          </div>
        )}
        {children}
      </DrawerContent>
    </Drawer>
  )
}

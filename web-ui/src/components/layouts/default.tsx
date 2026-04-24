import { AlertBanner } from "../alert-banner";

export function DefaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
        <AlertBanner />
        {children}
    </>
  )
}
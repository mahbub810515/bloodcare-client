import { Banner } from "@/components/banner"
import { Navbar } from "@/components/navbar"

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <Banner />
      </main>
    </div>
  )
}

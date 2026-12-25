import { Navbar } from "@/components/navbar"

export default function Page() {
  return (
    <div className="min-h-svh bg-background">
      <Navbar />
      <main className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl p-6 sm:min-h-[calc(100svh-5rem)]">
        <div className="flex max-w-md min-w-0 flex-col gap-4 text-sm leading-loose">
          <div>
            <h1 className="font-medium">Project ready!</h1>
          </div>
        </div>
      </main>
    </div>
  )
}

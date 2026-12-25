import { Banner } from "@/components/banner"
import { ContactSection } from "@/components/contact-section"
import { FeaturedSection } from "@/components/featured-section"
import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <Banner />
        <FeaturedSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  )
}

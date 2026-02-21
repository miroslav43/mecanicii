'use client'

import Link from 'next/link'
import { Car, Video, Shield, Phone, Zap, Users, TrendingUp, ArrowRight } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function HomePage() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen bg-premium noise-texture overflow-x-hidden">
      {/* Navbar */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-dark-900/95 backdrop-blur-sm border-b border-white/5' : 'bg-transparent'
      }`}>
        <nav className="container mx-auto px-4 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 animate-slide-up">
              <Car className="w-10 h-10 text-primary" />
              <span className="text-3xl font-bold text-white tracking-tight">Mecanicii</span>
            </div>
            <Link
              href="/admin/login"
              className="btn-primary"
            >
              Admin Login
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section - Left Aligned, Asymmetric */}
      <main className="relative pt-32 pb-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-5 gap-12 items-center">
            {/* Left side - Text content (3/5) */}
            <div className="lg:col-span-3 text-left">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 animate-slide-up leading-[1.1] tracking-tight">
                Filmați.
                <br />
                Trimiteți.
                <br />
                <span className="text-primary">Gata.</span>
              </h1>

              <p className="text-lg md:text-xl text-white/70 mb-10 max-w-xl animate-slide-up-delayed leading-relaxed">
                Rapoarte video profesionale cu verificarea vehiculului,
                trimise direct pe telefonul clientului prin SMS și WhatsApp.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 animate-slide-up-delayed-2">
                <button className="btn-accent">
                  Începe Acum
                  <ArrowRight className="w-5 h-5 ml-2" />
                </button>
                <Link href="#how-it-works" className="btn-outline">
                  Vezi Cum Funcționează
                </Link>
              </div>
            </div>

            {/* Right side - Visual element (2/5) */}
            <div className="lg:col-span-2 animate-fade-in">
              <div className="card-premium p-6">
                <div className="aspect-[4/3] bg-dark-900 rounded-lg border border-white/5 flex items-center justify-center">
                  <div className="text-center p-8">
                    <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Video className="w-8 h-8 text-primary" />
                    </div>
                    <p className="text-white/40 font-mono text-sm">Video Demo</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-3 text-white/50 text-sm">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="font-mono">500MB max • MP4 format</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Section - 2-Column Asymmetric */}
      <section className="relative py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl">
            <div className="text-left mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                De Ce Mecanicii?
              </h2>
              <p className="text-lg text-white/60 max-w-xl">
                Soluția completă pentru comunicarea modernă cu clienții dumneavoastră
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <FeatureCard
                icon={<Video className="w-6 h-6" />}
                title="Video HD"
                description="Încărcați video-uri de până la 500MB în format MP4. Calitate cristalină garantată."
              />
              <FeatureCard
                icon={<Phone className="w-6 h-6" />}
                title="Livrare Instantanee"
                description="Link-ul ajunge instant pe telefonul clientului prin SMS și WhatsApp."
              />
              <FeatureCard
                icon={<Shield className="w-6 h-6" />}
                title="Securitate"
                description="Fiecare video are un link unic și imposibil de ghicit. Criptare end-to-end."
              />
              <FeatureCard
                icon={<Zap className="w-6 h-6" />}
                title="Simplu de Folosit"
                description="Fără instalare, fără configurări complicate. Funcționează din browser."
              />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="relative py-20 border-y border-white/5">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl">
            <div className="text-left mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Cum Funcționează
              </h2>
              <p className="text-lg text-white/60">
                Trei pași simpli. Fără complicații.
              </p>
            </div>

            {/* Horizontal steps on desktop */}
            <div className="grid md:grid-cols-3 gap-6">
              <StepCard
                number="01"
                title="Încarcă Video"
                description="Filmați verificarea vehiculului și încărcați video-ul din browser."
              />
              <StepCard
                number="02"
                title="Adaugă Detalii"
                description="Introduceți numărul de telefon al clientului și observații."
              />
              <StepCard
                number="03"
                title="Trimite Automat"
                description="Sistemul trimite automat SMS și WhatsApp cu link-ul securizat."
              />
            </div>

            {/* Connecting line */}
            <div className="hidden md:block h-px bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20 -mt-20 mb-20 mx-16"></div>
          </div>
        </div>
      </section>

      {/* Benefits Section - Left aligned cards */}
      <section className="relative py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl">
            <div className="text-left mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Beneficii
              </h2>
            </div>

            <div className="space-y-3">
              <BenefitCard
                icon={<TrendingUp className="w-5 h-5" />}
                title="Creștere încredere clienți"
                description="Transparență totală prin video. Clienții văd exact ce se lucrează la mașina lor."
              />
              <BenefitCard
                icon={<Users className="w-5 h-5" />}
                title="Reducere reclamații"
                description="Dovezi video clare elimină neînțelegerile și disputele cu clienții."
              />
              <BenefitCard
                icon={<Zap className="w-5 h-5" />}
                title="Profesionalism sporit"
                description="Impresionați-vă clienții cu tehnologie modernă și comunicare eficientă."
              />
              <BenefitCard
                icon={<Shield className="w-5 h-5" />}
                title="Protecție juridică"
                description="Înregistrări video datate care servesc ca dovadă în caz de litigii."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="relative py-24 border-t border-white/5">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <div className="card-premium p-10 md:p-14">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 text-left">
                Gata să începeți?
              </h2>
              <p className="text-lg text-white/60 mb-8 max-w-xl text-left">
                Alăturați-vă service-urilor auto care au ales să investească în transparență.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button className="btn-accent">
                  Începe Acum
                  <ArrowRight className="w-5 h-5 ml-2" />
                </button>
                <Link href="/admin/login" className="btn-outline">
                  Admin Login
                </Link>
              </div>
              <p className="text-sm text-white/40 mt-6 font-mono text-left">
                Nu este necesar card • Setup rapid • Suport în română
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-white/5 bg-dark-900/50">
        <div className="container mx-auto px-4 py-12">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Car className="w-8 h-8 text-primary" />
                <span className="text-xl font-bold text-white">Mecanicii</span>
              </div>
              <p className="text-white/50 text-sm">
                Video verificare pentru service-uri auto din România.
              </p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Produs</h3>
              <ul className="space-y-2 text-white/50 text-sm">
                <li><Link href="#" className="hover:text-primary transition-colors">Funcționalități</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Prețuri</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Demo</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Companie</h3>
              <ul className="space-y-2 text-white/50 text-sm">
                <li><Link href="#" className="hover:text-primary transition-colors">Despre Noi</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Contact</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Blog</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-white/50 text-sm">
                <li><Link href="#" className="hover:text-primary transition-colors">Termeni & Condiții</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Confidențialitate</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">GDPR</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-white/40 text-sm">
              © {new Date().getFullYear()} Mecanicii. Toate drepturile rezervate.
            </p>
            <p className="text-white/40 text-xs font-mono">
              Made with precision in Romania
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

// Feature Card Component - Left aligned, horizontal layout
function FeatureCard({
  icon,
  title,
  description
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="flex gap-4 p-5 card-premium-hover">
      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary flex-shrink-0">
        {icon}
      </div>
      <div className="text-left">
        <h3 className="text-base font-semibold text-white mb-1">{title}</h3>
        <p className="text-white/50 text-sm leading-relaxed">{description}</p>
      </div>
    </div>
  )
}

// Step Card Component - Clean numbers, no floating elements
function StepCard({
  number,
  title,
  description
}: {
  number: string
  title: string
  description: string
}) {
  return (
    <div className="card-premium p-6 text-left relative">
      <div className="font-mono text-primary text-sm font-bold mb-3 tracking-wider">
        {number}
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-white/50 text-sm leading-relaxed">{description}</p>
    </div>
  )
}

// Benefit Card Component - Horizontal, left aligned
function BenefitCard({
  icon,
  title,
  description
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="flex gap-4 p-4 border-l-2 border-primary/20 hover:border-primary/50 transition-colors bg-white/[0.02] hover:bg-white/[0.04]">
      <div className="w-9 h-9 bg-primary/10 rounded flex items-center justify-center text-primary flex-shrink-0">
        {icon}
      </div>
      <div className="text-left">
        <h3 className="text-base font-semibold text-white mb-1">{title}</h3>
        <p className="text-white/50 text-sm leading-relaxed">{description}</p>
      </div>
    </div>
  )
}

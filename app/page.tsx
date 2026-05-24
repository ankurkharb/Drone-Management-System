import Link from 'next/link';
import BrutalButton from '@/components/brutal/BrutalButton';
import BrutalCard from '@/components/brutal/BrutalCard';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-brutal-white">
      {/* Hero Section */}
      <section className="border-b-brutal border-brutal-black bg-gradient-to-br from-brutal-blue to-brutal-purple px-6 py-20 text-brutal-white">
        <div className="mx-auto max-w-6xl">
          <h1 className="mb-6 text-6xl font-black uppercase leading-tight text-shadow-brutal">
            Drone Survey
            <br />
            Management System
          </h1>
          <p className="mb-8 max-w-2xl text-xl font-medium">
            Enterprise-grade platform for autonomous drone fleet operations, mission planning, and real-time monitoring across global sites.
          </p>
          <div className="flex gap-4">
            <Link href="/dashboard">
              <BrutalButton variant="secondary" size="lg">
                Launch Dashboard
              </BrutalButton>
            </Link>
            <Link href="/missions">
              <BrutalButton variant="default" size="lg" className="bg-brutal-white text-brutal-black">
                Plan Mission
              </BrutalButton>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-12 text-4xl font-black uppercase">Core Capabilities</h2>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <BrutalCard variant="accent">
              <div className="mb-4 text-4xl">🗺️</div>
              <h3 className="mb-2 text-xl font-bold uppercase">Mission Planning</h3>
              <p className="font-medium">
                Draw survey areas, auto-generate flight paths with grid, crosshatch, or perimeter patterns.
              </p>
            </BrutalCard>

            <BrutalCard className="bg-brutal-blue text-brutal-white">
              <div className="mb-4 text-4xl">🚁</div>
              <h3 className="mb-2 text-xl font-bold uppercase">Fleet Management</h3>
              <p className="font-medium">
                Monitor drone inventory, battery levels, health metrics, and real-time locations.
              </p>
            </BrutalCard>

            <BrutalCard className="bg-brutal-green text-brutal-black">
              <div className="mb-4 text-4xl">📡</div>
              <h3 className="mb-2 text-xl font-bold uppercase">Live Monitoring</h3>
              <p className="font-medium">
                Track active missions in real-time with live telemetry, progress tracking, and mission controls.
              </p>
            </BrutalCard>

            <BrutalCard className="bg-brutal-pink text-brutal-white">
              <div className="mb-4 text-4xl">📊</div>
              <h3 className="mb-2 text-xl font-bold uppercase">Analytics & Reports</h3>
              <p className="font-medium">
                Comprehensive mission reports, flight analytics, and organization-wide performance dashboards.
              </p>
            </BrutalCard>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y-brutal border-brutal-black bg-brutal-black px-6 py-16 text-brutal-white">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="text-center">
              <div className="mb-2 text-5xl font-black text-brutal-yellow">100+</div>
              <div className="font-bold uppercase">Active Drones</div>
            </div>
            <div className="text-center">
              <div className="mb-2 text-5xl font-black text-brutal-green">500+</div>
              <div className="font-bold uppercase">Missions Completed</div>
            </div>
            <div className="text-center">
              <div className="mb-2 text-5xl font-black text-brutal-blue">50+</div>
              <div className="font-bold uppercase">Global Sites</div>
            </div>
            <div className="text-center">
              <div className="mb-2 text-5xl font-black text-brutal-pink">99.9%</div>
              <div className="font-bold uppercase">Uptime</div>
            </div>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-12 text-4xl font-black uppercase">Built with Enterprise Tech</h2>
          
          <div className="grid gap-6 md:grid-cols-3">
            <BrutalCard>
              <h3 className="mb-4 text-xl font-bold uppercase">Frontend</h3>
              <ul className="space-y-2 font-medium">
                <li>✓ Next.js 14 (App Router)</li>
                <li>✓ TypeScript</li>
                <li>✓ Tailwind CSS</li>
                <li>✓ Neo-brutalism UI</li>
              </ul>
            </BrutalCard>

            <BrutalCard>
              <h3 className="mb-4 text-xl font-bold uppercase">Backend</h3>
              <ul className="space-y-2 font-medium">
                <li>✓ Node.js + Express</li>
                <li>✓ Neon PostgreSQL</li>
                <li>✓ Prisma ORM</li>
                <li>✓ JWT Authentication</li>
              </ul>
            </BrutalCard>

            <BrutalCard>
              <h3 className="mb-4 text-xl font-bold uppercase">Real-time</h3>
              <ul className="space-y-2 font-medium">
                <li>✓ WebSocket/Socket.IO</li>
                <li>✓ Live Telemetry</li>
                <li>✓ Mapbox Integration</li>
                <li>✓ Mission Simulation</li>
              </ul>
            </BrutalCard>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t-brutal border-brutal-black bg-brutal-yellow px-6 py-16">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="mb-6 text-4xl font-black uppercase">Ready to Take Flight?</h2>
          <p className="mb-8 text-xl font-medium">
            Start managing your drone fleet with enterprise-grade reliability and safety.
          </p>
          <Link href="/dashboard">
            <BrutalButton variant="primary" size="lg">
              Get Started Now →
            </BrutalButton>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t-brutal border-brutal-black bg-brutal-black px-6 py-8 text-brutal-white">
        <div className="mx-auto max-w-6xl text-center">
          <p className="font-bold">
            © 2026 Drone Survey Management System | Built for FlytBase Design Challenge
          </p>
        </div>
      </footer>
    </div>
  );
}

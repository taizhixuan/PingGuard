import Link from 'next/link';
import {
  Activity,
  Shield,
  Bell,
  BarChart3,
  Zap,
  Globe,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { LandingHeader } from '@/components/landing-header';

const features = [
  {
    icon: <Activity className="h-6 w-6" />,
    title: 'Real-time Monitoring',
    description: 'Check your endpoints every minute with accurate response time tracking using performance.now().',
  },
  {
    icon: <Bell className="h-6 w-6" />,
    title: 'Instant Alerts',
    description: 'Get notified via Discord, Email, or Slack when services go down.',
  },
  {
    icon: <Shield className="h-6 w-6" />,
    title: 'SSL Monitoring',
    description: 'Track certificate expiration and get warned before they expire.',
  },
  {
    icon: <BarChart3 className="h-6 w-6" />,
    title: 'Analytics Dashboard',
    description: 'View uptime history, response time trends, and incident reports.',
  },
  {
    icon: <Zap className="h-6 w-6" />,
    title: 'API First',
    description: 'Full REST API for integration with your existing tools.',
  },
  {
    icon: <Globe className="h-6 w-6" />,
    title: 'Prometheus Ready',
    description: 'Export metrics in Prometheus format for Grafana dashboards.',
  },
];

const pricingFeatures = [
  'Unlimited endpoints',
  '1-minute check interval',
  'Discord & Slack alerts',
  'SSL certificate monitoring',
  'Uptime analytics',
  'API access',
  'Prometheus metrics',
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <LandingHeader />

      {/* Hero */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-sm text-primary mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Now monitoring 10,000+ endpoints
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Monitor Your Services
              <br />
              <span className="text-gradient">Never Miss an Outage</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Professional-grade uptime monitoring with instant alerts.
              Track response times, monitor SSL certificates, and get notified when things go down.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/auth/register"
                className="btn-primary text-lg px-8 py-3"
              >
                Start Free Trial
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/dashboard"
                className="btn-secondary text-lg px-8 py-3"
              >
                View Demo
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 mt-16 pt-16 border-t border-border">
              <div>
                <div className="text-3xl font-bold text-primary">99.9%</div>
                <div className="text-sm text-muted-foreground">Uptime SLA</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">&lt;100ms</div>
                <div className="text-sm text-muted-foreground">Alert Delivery</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">10K+</div>
                <div className="text-sm text-muted-foreground">Endpoints Monitored</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Everything You Need
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Built for developers who need reliable, fast, and actionable monitoring without the complexity.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="card p-6 hover:border-primary/50 transition-all duration-300 group"
              >
                <div className="p-3 bg-primary/10 rounded-lg w-fit mb-4 group-hover:bg-primary/20 transition-colors">
                  <div className="text-primary">{feature.icon}</div>
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 px-4 bg-card/50">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              How It Works
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Get started in minutes, not hours.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: '01', title: 'Add Your Endpoints', desc: 'Enter the URLs you want to monitor with custom settings.' },
              { step: '02', title: 'Configure Alerts', desc: 'Connect Discord, Slack, or email for instant notifications.' },
              { step: '03', title: 'Stay Informed', desc: 'Track uptime, response times, and incidents in your dashboard.' },
            ].map((item, i) => (
              <div key={i} className="text-center relative">
                {i < 2 && (
                  <div className="hidden md:block absolute top-8 left-1/2 w-full h-px bg-border" />
                )}
                <div className="relative">
                  <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                    <span className="text-2xl font-bold text-primary font-mono">{item.step}</span>
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Start free, scale as you grow.
            </p>
          </div>
          
          <div className="max-w-md mx-auto">
            <div className="card border-2 border-primary p-8 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary text-primary-foreground text-sm font-medium rounded-full">
                Free Forever
              </div>
              
              <div className="text-center mb-8">
                <div className="text-5xl font-bold mb-2">$0</div>
                <div className="text-muted-foreground">No credit card required</div>
              </div>
              
              <ul className="space-y-4 mb-8">
                {pricingFeatures.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Link href="/auth/register" className="btn-primary w-full justify-center text-lg py-3">
                Get Started Free
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of developers who trust PingGuard to keep their services running.
          </p>
          <Link href="/auth/register" className="btn-primary text-lg px-8 py-3">
            Create Free Account
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              <span className="font-semibold">PingGuard</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Built with TypeScript, Next.js 14 & PostgreSQL
            </p>
            <p className="text-sm text-muted-foreground">
              © 2026 PingGuard. MIT License.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

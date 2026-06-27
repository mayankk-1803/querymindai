import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { 
  Database, Sparkles, Shield, Cpu, Zap, 
  Terminal, BarChart3, Lock, MessageSquare, 
  Check, ArrowRight, Menu, X, Play, HelpCircle,
  FileText
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);
  
  const landingContainerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Hero element stagger entry
      gsap.from('.gsap-hero-item', {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.15
      });

      // 2. Feature Cards fade & slide
      gsap.from('.gsap-feature-card', {
        y: 60,
        opacity: 0,
        duration: 1.2,
        ease: 'power2.out',
        stagger: 0.2,
        delay: 0.4
      });

      // 3. Ticker item fade and scale
      gsap.from('.gsap-ticker-item', {
        opacity: 0,
        scale: 0.85,
        duration: 0.8,
        stagger: 0.1,
        delay: 0.8
      });
    }, landingContainerRef);

    return () => ctx.revert();
  }, []);

  // Demo Interactive State
  const [demoPrompt, setDemoPrompt] = useState('Show monthly revenue');
  const [demoStep, setDemoStep] = useState(0); // 0: Idle, 1: Loading, 2: Done

  const runDemo = () => {
    setDemoStep(1);
    setTimeout(() => {
      setDemoStep(2);
    }, 2000);
  };

  const faqData = [
    { q: "How secure is QueryMind AI?", a: "Extremely secure. We encrypt your database credentials using AES-256 before storing them. Additionally, we use a strict AST validation pipeline that restricts queries to read-only commands (SELECT, SHOW, etc.) so your data is never altered." },
    { q: "Which databases are supported?", a: "We officially support PostgreSQL, MySQL, and SQLite. Support for Snowflake and Microsoft SQL Server is coming soon." },
    { q: "Do I need to scan my schema on every request?", a: "No. QueryMind scans and stores a snapshot of your schema metadata upon connection. This snapshot is used for prompt building. You can refresh the snapshot manually at any time." },
    { q: "Can I host this on-premise?", a: "Yes. Our Enterprise plan includes custom docker configurations, self-hosted option, and single sign-on (SSO) integrations." }
  ];

  return (
    <div ref={landingContainerRef} className="min-h-screen bg-background text-textPrimary selection:bg-primary/20 selection:text-white font-sans relative overflow-x-hidden">
      
      {/* Dynamic Glow Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[50vw] h-[50vw] bg-accent/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[20%] w-[40vw] h-[40vw] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Navigation Header */}
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="p-2 rounded-xl bg-gradient-to-tr from-primary to-accent shadow-glow flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-white animate-pulse" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-white to-textMuted bg-clip-text text-transparent">
              QueryMind <span className="text-primary font-extrabold text-sm align-super">AI</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-textMuted">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#demo" className="hover:text-white transition-colors">Interactive Demo</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <button 
              onClick={() => navigate('/auth')} 
              className="text-sm font-medium hover:text-white transition-colors px-3 py-1.5"
            >
              Sign In
            </button>
            <button 
              onClick={() => navigate('/auth')} 
              className="relative group p-[1px] rounded-xl overflow-hidden shadow-glow"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent transition-all duration-300 group-hover:opacity-90" />
              <div className="relative px-4 py-2 bg-background rounded-[11px] text-sm font-semibold transition-colors duration-300 group-hover:bg-transparent">
                Start Free
              </div>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden p-2 text-textMuted hover:text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-x-0 top-16 z-40 bg-card border-b border-white/5 px-6 py-8 flex flex-col gap-6 md:hidden glass-card"
          >
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium">Features</a>
            <a href="#demo" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium">Interactive Demo</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium">Pricing</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium">FAQ</a>
            <hr className="border-white/10" />
            <button onClick={() => { setMobileMenuOpen(false); navigate('/auth'); }} className="w-full py-3 rounded-xl border border-white/10 text-center font-medium">Sign In</button>
            <button onClick={() => { setMobileMenuOpen(false); navigate('/auth'); }} className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-center font-semibold text-white shadow-glow">Start Free</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="pt-20 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="gsap-hero-item inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold tracking-wide text-primary-light mb-6 shadow-[0_0_15px_rgba(124,58,237,0.05)]">
            <Sparkles className="h-3 w-3" />
            <span>Next-Generation AI DB Copilot</span>
          </div>

          <h1 className="gsap-hero-item font-display font-extrabold text-5xl md:text-7xl tracking-tight mb-6 max-w-4xl mx-auto leading-[1.1]">
            Talk to your Database using <span className="bg-gradient-to-r from-primary-light via-accent to-accent-light bg-clip-text text-transparent">Natural Language</span>.
          </h1>

          <p className="gsap-hero-item text-lg md:text-xl text-textMuted max-w-2xl mx-auto mb-10 leading-relaxed font-sans font-light">
            Connect your MySQL or PostgreSQL database. Query, explain, optimize, and build beautiful analytics dashboards in seconds without writing a single line of SQL.
          </p>

          <div className="gsap-hero-item flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
            <button 
              onClick={() => navigate('/auth')} 
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-primary to-accent font-semibold text-white shadow-glow hover:opacity-90 transition-all flex items-center justify-center gap-2 group"
            >
              <span>Start Free</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <a 
              href="#demo"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 font-semibold transition-all flex items-center justify-center gap-2"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Live Demo</span>
            </a>
            <a 
              href="#faq"
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-textMuted hover:text-white font-semibold transition-all flex items-center justify-center gap-2"
            >
              <FileText className="h-4 w-4" />
              <span>Documentation</span>
            </a>
          </div>
        </motion.div>

        {/* Hero Preview Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="relative max-w-5xl mx-auto rounded-2xl overflow-hidden glass-card shadow-[0_0_50px_rgba(124,58,237,0.1)] border border-white/10 p-2"
        >
          <div className="bg-surface rounded-xl overflow-hidden border border-white/5 aspect-[16/10] flex flex-col">
            {/* Mock Header */}
            <div className="h-12 border-b border-white/5 px-4 flex items-center justify-between bg-card/50">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-danger" />
                <div className="h-3 w-3 rounded-full bg-warning" />
                <div className="h-3 w-3 rounded-full bg-success" />
              </div>
              <div className="h-6 w-48 bg-background border border-white/5 rounded-md flex items-center justify-center text-xs text-textMuted gap-1.5 font-mono">
                <Lock className="h-3 w-3 text-success" />
                <span>sandbox_ecomm.db</span>
              </div>
              <div className="w-10" />
            </div>

            {/* Mock Layout */}
            <div className="flex-1 flex overflow-hidden">
              {/* Sidebar */}
              <div className="w-48 border-r border-white/5 bg-card/30 p-3 hidden sm:flex flex-col gap-2 text-left">
                <div className="h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center gap-2 px-2.5 text-xs text-primary font-medium">
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>AI Chat</span>
                </div>
                <div className="h-8 rounded-lg hover:bg-white/5 flex items-center gap-2 px-2.5 text-xs text-textMuted font-medium">
                  <Terminal className="h-3.5 w-3.5" />
                  <span>SQL Workspace</span>
                </div>
                <div className="h-8 rounded-lg hover:bg-white/5 flex items-center gap-2 px-2.5 text-xs text-textMuted font-medium">
                  <Database className="h-3.5 w-3.5" />
                  <span>Schema Explorer</span>
                </div>
                <div className="h-8 rounded-lg hover:bg-white/5 flex items-center gap-2 px-2.5 text-xs text-textMuted font-medium">
                  <BarChart3 className="h-3.5 w-3.5" />
                  <span>AI Dashboards</span>
                </div>
              </div>

              {/* Chat View */}
              <div className="flex-1 flex flex-col bg-background p-4 relative justify-between">
                <div className="flex flex-col gap-4 text-left max-w-xl">
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center font-bold text-xs text-white">JD</div>
                    <div className="flex-1 bg-card/60 border border-white/5 rounded-xl px-4 py-3 text-sm">
                      Show me our top 3 products by revenue.
                    </div>
                  </div>
                  
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-bold text-xs text-white">QM</div>
                    <div className="flex-1 bg-card/30 border border-white/5 rounded-xl px-4 py-3 text-sm flex flex-col gap-3">
                      <span>Here is the SQL query and visualization for the top 3 selling products:</span>
                      <pre className="p-2.5 bg-background border border-white/5 rounded-lg text-xs font-mono text-primary-light overflow-x-auto">
{`SELECT p.ProductName, SUM(oi.Quantity * oi.UnitPrice) as Revenue
FROM OrderItems oi
JOIN Products p ON oi.ProductID = p.ProductID
GROUP BY p.ProductName
ORDER BY Revenue DESC LIMIT 3;`}
                      </pre>
                      
                      {/* Visual Chart */}
                      <div className="h-28 bg-card border border-white/5 rounded-lg flex items-end justify-around p-3">
                        <div className="flex flex-col items-center gap-1.5 w-12">
                          <div className="w-full bg-gradient-to-t from-primary to-accent rounded-t h-16" />
                          <span className="text-[10px] text-textMuted truncate w-full text-center">Laptop Pro</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5 w-12">
                          <div className="w-full bg-gradient-to-t from-primary to-accent rounded-t h-10" />
                          <span className="text-[10px] text-textMuted truncate w-full text-center">Noise Cancelling</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5 w-12">
                          <div className="w-full bg-gradient-to-t from-primary to-accent rounded-t h-6" />
                          <span className="text-[10px] text-textMuted truncate w-full text-center">Smart TV</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="h-12 bg-card border border-white/5 rounded-xl px-3 flex items-center justify-between text-xs text-textMuted mt-4">
                  <span>Type a prompt... e.g. "Count orders today"</span>
                  <div className="h-7 px-2.5 rounded-lg bg-primary text-white font-medium flex items-center justify-center">Send</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Trusted Ticker */}
      <section className="py-12 border-y border-white/5 bg-card/20 text-center">
        <p className="text-xs font-semibold tracking-wider text-textMuted uppercase mb-6">Empowering developers and data analysts worldwide</p>
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-center gap-12 md:gap-24 opacity-40 grayscale contrast-200">
          <span className="gsap-ticker-item font-display font-extrabold text-xl tracking-wider">ACME CORP</span>
          <span className="gsap-ticker-item font-display font-extrabold text-xl tracking-wider">VERCEL</span>
          <span className="gsap-ticker-item font-display font-extrabold text-xl tracking-wider">STRIPE</span>
          <span className="gsap-ticker-item font-display font-extrabold text-xl tracking-wider">LINEAR</span>
          <span className="gsap-ticker-item font-display font-extrabold text-xl tracking-wider">SUPABASE</span>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display font-extrabold text-3xl md:text-5xl tracking-tight mb-4">Enterprise features designed for speed</h2>
          <p className="text-textMuted max-w-2xl mx-auto">QueryMind combines ease-of-use with developer-grade tools, all inside an ultra-responsive, beautiful interface.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="gsap-feature-card glass-card rounded-2xl border border-white/5 p-8 flex flex-col gap-4 glow-border">
            <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-2">
              <MessageSquare className="h-5 w-5" />
            </div>
            <h3 className="font-display font-bold text-xl">Context-Aware AI Chat</h3>
            <p className="text-sm text-textMuted leading-relaxed">Chat naturally with database memory. Our AI parses previous prompts and remembers context, letting you drill down into metrics step-by-step.</p>
          </div>

          <div className="gsap-feature-card glass-card rounded-2xl border border-white/5 p-8 flex flex-col gap-4 glow-border">
            <div className="h-10 w-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent mb-2">
              <Shield className="h-5 w-5" />
            </div>
            <h3 className="font-display font-bold text-xl">Strict AST Validation</h3>
            <p className="text-sm text-textMuted leading-relaxed">No direct executions. Every generated SQL statement passes through our robust SQL parser to restrict execution to read-only SELECT and WITH statements.</p>
          </div>

          <div className="gsap-feature-card glass-card rounded-2xl border border-white/5 p-8 flex flex-col gap-4 glow-border">
            <div className="h-10 w-10 rounded-xl bg-success/10 border border-success/20 flex items-center justify-center text-success mb-2">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h3 className="font-display font-bold text-xl">Dynamic Visual Analytics</h3>
            <p className="text-sm text-textMuted leading-relaxed">ECharts-backed visualizer auto-detects aggregate structures and generates Line, Bar, Pie, or Area charts on the fly, rendering instantly.</p>
          </div>
        </div>
      </section>

      {/* Interactive AI Demo */}
      <section id="demo" className="py-20 bg-card/10 border-y border-white/5 relative">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display font-extrabold text-3xl md:text-5xl tracking-tight mb-4">Try it right now</h2>
            <p className="text-textMuted">Type a simple natural language prompt to generate clean, optimized, and executable SQL.</p>
          </div>

          <div className="glass-card rounded-2xl border border-white/10 p-6 flex flex-col gap-6 max-w-3xl mx-auto">
            <div className="flex gap-2">
              <input 
                type="text" 
                value={demoPrompt} 
                onChange={(e) => setDemoPrompt(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl bg-background border border-white/10 focus:outline-none focus:border-primary text-sm font-medium text-white transition-all"
                placeholder="Ask something... e.g. Show monthly revenue"
              />
              <button 
                onClick={runDemo}
                className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover font-semibold text-white transition-all flex items-center gap-2 shrink-0 shadow-glow"
              >
                <span>Generate</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* AI Output Window */}
            <div className="bg-background rounded-xl border border-white/5 p-4 min-h-[160px] flex flex-col justify-center relative font-mono text-xs text-left">
              {demoStep === 0 && (
                <div className="text-center text-textMuted py-8">
                  Click generate above to run the AI engine simulation
                </div>
              )}
              {demoStep === 1 && (
                <div className="flex flex-col gap-2 items-center py-6 text-primary">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-solid border-current border-r-transparent mb-2" />
                  <span className="text-textMuted text-xs">Analyzing schema... generating optimized SQL...</span>
                </div>
              )}
              {demoStep === 2 && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col gap-4 font-mono text-xs w-full"
                >
                  <div className="flex justify-between items-center text-[10px] text-textMuted border-b border-white/5 pb-2">
                    <span>Generated SQL Query</span>
                    <span className="text-success font-semibold">Validation Safe</span>
                  </div>
                  <pre className="text-primary-light overflow-x-auto py-1">
{`SELECT strftime('%Y-%m', OrderDate) as month, SUM(TotalAmount) as revenue
FROM Orders
WHERE Status = 'Completed'
GROUP BY month
ORDER BY month ASC;`}
                  </pre>
                  <div className="flex gap-2 items-center border-t border-white/5 pt-3">
                    <span className="px-2 py-0.5 rounded bg-success/15 text-success text-[10px]">Bar Chart</span>
                    <span className="px-2 py-0.5 rounded bg-primary/15 text-primary text-[10px]">Completed Orders only</span>
                    <span className="text-textMuted text-[10px] ml-auto">Confidence: 98%</span>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Database Integrations */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="font-display font-extrabold text-3xl tracking-tight mb-4">Supported Databases</h2>
        <p className="text-textMuted max-w-xl mx-auto mb-12">Connect in seconds with direct connection forms. Credentials are fully encrypted.</p>
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16">
          <div className="px-6 py-4 bg-card rounded-xl border border-white/5 flex items-center gap-3 shadow-glass">
            <div className="h-8 w-8 bg-sky-500/10 text-sky-500 rounded-lg flex items-center justify-center font-bold">PG</div>
            <span className="font-semibold text-sm">PostgreSQL</span>
          </div>
          <div className="px-6 py-4 bg-card rounded-xl border border-white/5 flex items-center gap-3 shadow-glass">
            <div className="h-8 w-8 bg-orange-500/10 text-orange-500 rounded-lg flex items-center justify-center font-bold">MY</div>
            <span className="font-semibold text-sm">MySQL</span>
          </div>
          <div className="px-6 py-4 bg-card rounded-xl border border-white/5 flex items-center gap-3 shadow-glass">
            <div className="h-8 w-8 bg-blue-500/10 text-blue-500 rounded-lg flex items-center justify-center font-bold">SQ</div>
            <span className="font-semibold text-sm">SQLite</span>
          </div>
          <div className="px-6 py-4 bg-card rounded-xl border border-white/5 flex items-center gap-3 shadow-glass">
            <div className="h-8 w-8 bg-emerald-500/10 text-emerald-500 rounded-lg flex items-center justify-center font-bold">N</div>
            <span className="font-semibold text-sm">Neon Serverless</span>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-card/10 border-t border-white/5">
        <div className="text-center mb-16">
          <h2 className="font-display font-extrabold text-3xl md:text-5xl tracking-tight mb-4">Simple, transparent pricing</h2>
          <p className="text-textMuted max-w-2xl mx-auto">Get started for free or scale to support your entire organization's analytical needs.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Free Tier */}
          <div className="glass-card rounded-2xl border border-white/5 p-8 flex flex-col justify-between">
            <div>
              <h3 className="font-display font-bold text-lg mb-2">Free Sandbox</h3>
              <p className="text-textMuted text-sm mb-6">Perfect for trying QueryMind AI on simulated datasets.</p>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-4xl font-extrabold font-display">$0</span>
                <span className="text-textMuted text-sm">/ forever</span>
              </div>
              <ul className="space-y-3.5 text-sm text-textMuted mb-8">
                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-primary" /> Full Sandbox Database access</li>
                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-primary" /> SQL Generator (English {"->"} SQL)</li>
                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-primary" /> Core ECharts visualizations</li>
                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-primary" /> Limit: 30 queries/day</li>
              </ul>
            </div>
            <button onClick={() => navigate('/auth')} className="w-full py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 font-semibold transition-all">Get Started</button>
          </div>

          {/* Pro Tier */}
          <div className="glass-card rounded-2xl border-2 border-primary p-8 flex flex-col justify-between relative">
            <div className="absolute top-0 right-8 -translate-y-1/2 px-3 py-1 rounded-full bg-primary text-white text-[10px] font-bold uppercase tracking-wider">Most Popular</div>
            <div>
              <h3 className="font-display font-bold text-lg mb-2">Pro Developer</h3>
              <p className="text-textMuted text-sm mb-6">For engineers and analysts connecting external databases.</p>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-4xl font-extrabold font-display">$29</span>
                <span className="text-textMuted text-sm">/ month</span>
              </div>
              <ul className="space-y-3.5 text-sm text-textMuted mb-8">
                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-primary" /> Unlimited Database Connections</li>
                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-primary" /> Safe Execution AST Pipeline</li>
                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-primary" /> Saved folders, tags, histories</li>
                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-primary" /> Unlimited AI Queries</li>
                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-primary" /> CSV, JSON, PDF Export</li>
              </ul>
            </div>
            <button onClick={() => navigate('/auth')} className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-accent font-semibold text-white shadow-glow hover:opacity-95 transition-all">Start Free Trial</button>
          </div>

          {/* Enterprise Tier */}
          <div className="glass-card rounded-2xl border border-white/5 p-8 flex flex-col justify-between">
            <div>
              <h3 className="font-display font-bold text-lg mb-2">Enterprise</h3>
              <p className="text-textMuted text-sm mb-6">For high security teams and self-hosted environments.</p>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-4xl font-extrabold font-display">Custom</span>
              </div>
              <ul className="space-y-3.5 text-sm text-textMuted mb-8">
                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-primary" /> Self-Hosted Docker Options</li>
                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-primary" /> Single Sign-On (SAML/SSO)</li>
                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-primary" /> Dedicated Groq API support</li>
                <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-primary" /> Custom SLA and priority support</li>
              </ul>
            </div>
            <button onClick={() => navigate('/auth')} className="w-full py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 font-semibold transition-all">Contact Sales</button>
          </div>
        </div>
      </section>

      {/* Accordion FAQ */}
      <section id="faq" className="py-24 max-w-4xl mx-auto px-4">
        <h2 className="font-display font-extrabold text-3xl text-center tracking-tight mb-12">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqData.map((item, idx) => (
            <div key={idx} className="glass-card rounded-xl border border-white/5 overflow-hidden">
              <button 
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full px-6 py-5 flex items-center justify-between text-left font-medium text-sm md:text-base"
              >
                <span>{item.q}</span>
                <HelpCircle className={`h-5 w-5 text-primary-light transition-transform duration-300 ${activeFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              
              <AnimatePresence initial={false}>
                {activeFaq === idx && (
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <p className="px-6 pb-5 pt-1 text-sm text-textMuted leading-relaxed border-t border-white/5 bg-background/20">
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 bg-card/10 text-center text-xs text-textMuted">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="font-display font-bold text-sm tracking-tight text-white">QueryMind AI</span>
          </div>
          <p>© 2026 QueryMind AI Inc. All rights reserved. Talk to your Database in Natural Language.</p>
          <div className="flex gap-4">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

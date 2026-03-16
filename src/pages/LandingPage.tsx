import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const [isAnnual, setIsAnnual] = useState(false);

  const pricing = {
    starter: isAnnual ? { monthly: 800, total: 9600 } : { monthly: 999 },
    pro: isAnnual ? { monthly: 2000, total: 24000 } : { monthly: 2499 },
    enterprise: isAnnual ? { monthly: 4000, total: 48000 } : { monthly: 4999 }
  };

  return (
    <div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 font-display selection:bg-primary/30 min-h-screen">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="bg-primary rounded-lg p-1">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M13 10V3L4 14h7v7l9-11h-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">SoluGrow</span>
                <span className="text-xl font-black tracking-tight text-primary">LexPilot</span>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-600 dark:text-slate-400">
              <a className="hover:text-primary transition-colors" href="#features">Features</a>
              <a className="hover:text-primary transition-colors" href="#pricing">Pricing</a>
              <a className="hover:text-primary transition-colors" href="#">Docs</a>
              <a className="hover:text-primary transition-colors" href="#">Support</a>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hidden sm:block text-sm font-black text-slate-700 dark:text-slate-300 hover:text-primary transition-colors uppercase tracking-widest">Log in</Link>
            <Button asChild className="bg-primary text-white px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all active:scale-95 h-10 border-none">
              <Link to="/signup">Get Started</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 px-6 overflow-hidden bg-[radial-gradient(circle_at_50%_0%,rgba(19,127,236,0.08)_0%,transparent_50%)]">
        <div className="max-w-5xl mx-auto text-center">
          <div className="flex flex-col items-center gap-4 mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.2em]">
              <span className="material-symbols-outlined text-xs">verified</span>
              Built for Indian CA & Legal Firms
            </div>
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 dark:text-white tracking-tighter leading-[1] mb-8">
            All-in-One Legal & Accounting <br /><span className="text-primary italic">Automation for Indian Firms</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed font-medium">
            Manage clients, cases, documents, and Tally accounting in one platform. High accuracy OCR for Indian invoices and seamless TallyPrime export.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
            <Button asChild className="w-full sm:w-auto px-10 py-7 bg-primary text-white rounded-2xl font-black text-lg shadow-2xl shadow-primary/25 hover:translate-y-[-4px] transition-all border-none">
              <Link to="/signup">Start Free Trial</Link>
            </Button>
            <Button variant="outline" asChild className="w-full sm:w-auto px-10 py-7 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border-2 border-slate-100 dark:border-slate-700 rounded-2xl font-black text-lg hover:bg-slate-50 transition-all h-auto">
              <a href="#pricing">View Pricing</a>
            </Button>
          </div>
          <div className="mt-8 flex items-center justify-center gap-6 text-[11px] font-black uppercase tracking-widest text-slate-400">
            <span className="flex items-center gap-1.5"><span className="material-symbols-outlined text-emerald-500 text-base">check_circle</span> 3-Day Free Trial</span>
            <span className="flex items-center gap-1.5"><span className="material-symbols-outlined text-emerald-500 text-base">check_circle</span> No credit card required</span>
          </div>
        </div>

        {/* Dashboard Preview */}
        <div className="max-w-7xl mx-auto mt-24 px-4 overflow-hidden">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 to-blue-600/30 rounded-3xl blur-2xl opacity-20 group-hover:opacity-40 transition duration-1000"></div>
            <div className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden aspect-[16/9] animate-in slide-in-from-bottom-10 h-auto">
              <div className="flex h-full">
                {/* Mockup remains same */}
                <div className="w-16 lg:w-60 border-r border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 p-6 hidden md:flex flex-col gap-6">
                  <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-full"></div>
                  <div className="space-y-4 mt-8">
                    <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-md w-3/4"></div>
                    <div className="h-10 bg-primary/20 rounded-xl w-full border border-primary/10"></div>
                    <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-md w-5/6"></div>
                    <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-md w-2/3"></div>
                  </div>
                </div>
                <div className="flex-1 p-10 space-y-8">
                  <div className="flex justify-between items-center">
                    <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-64"></div>
                    <div className="h-12 bg-primary/10 rounded-xl w-40"></div>
                  </div>
                  <div className="grid grid-cols-3 gap-6">
                    <div className="h-36 bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm"></div>
                    <div className="h-36 bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm"></div>
                    <div className="h-36 bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm"></div>
                  </div>
                  <div className="h-80 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl p-6">
                    <div className="h-full border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-center">
                      <span className="material-symbols-outlined text-slate-300 dark:text-slate-600 text-7xl">sync</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-32 px-6 bg-slate-50 dark:bg-slate-900/20" id="pricing">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tight leading-[0.9] text-slate-900 dark:text-white">Simple, Transparent Pricing</h2>
          <p className="text-slate-500 mb-12 font-medium text-lg">Choose the plan that fits your firm's size and needs.</p>
          
          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4 mb-20">
            <span className={`text-xs font-black uppercase tracking-widest ${!isAnnual ? 'text-primary' : 'text-slate-400'}`}>Monthly</span>
            <button 
              onClick={() => setIsAnnual(!isAnnual)}
              className="w-14 h-7 bg-slate-200 dark:bg-slate-800 rounded-full relative transition-all"
            >
              <div className={`absolute top-1 w-5 h-5 bg-primary rounded-full transition-all ${isAnnual ? 'left-8' : 'left-1'}`}></div>
            </button>
            <span className={`text-xs font-black uppercase tracking-widest ${isAnnual ? 'text-primary' : 'text-slate-400'}`}>
              Annual <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded ml-1">Save 20%</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-6xl mx-auto">
            {/* Starter */}
            <div className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-primary/5 flex flex-col items-start text-left shadow-2xl transition-all duration-500 hover:-translate-y-4">
              <h3 className="text-[12px] font-black uppercase tracking-[0.3em] text-slate-400 mb-4">Starter</h3>
              <p className="text-xs font-bold text-slate-500 mb-6 uppercase tracking-wider">Best for solo CA or lawyer</p>
              <div className="flex items-baseline gap-1 mb-10">
                <span className="text-5xl font-black tracking-tighter text-foreground">₹{pricing.starter.monthly}</span>
                <span className="text-[14px] font-bold text-slate-400 uppercase tracking-widest">/mo</span>
              </div>
              {isAnnual && <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-6 italic">₹{pricing.starter.total} billed annually</p>}
              <ul className="space-y-5 mb-12 flex-1 w-full">
                {["Client Management", "Case Tracking", "Document Storage", "Basic Support"].map((f, j) => (
                  <li key={j} className="flex items-center gap-4 text-sm font-bold text-slate-600 dark:text-slate-300">
                    <span className="material-symbols-outlined text-primary text-xl">check_circle</span> {f}
                  </li>
                ))}
              </ul>
              <Button asChild className="w-full py-8 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary hover:text-white border-none shadow-none h-auto">
                <Link to="/signup?plan=starter">Choose Starter</Link>
              </Button>
            </div>

            {/* Professional */}
            <div className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border-4 border-primary scale-110 relative z-10 shadow-2xl shadow-primary/20 flex flex-col items-start text-left transition-all duration-500 hover:-translate-y-4">
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-black uppercase px-6 py-2 rounded-full tracking-[0.3em]">Most Popular</div>
              <h3 className="text-[12px] font-black uppercase tracking-[0.3em] text-primary mb-4">Professional</h3>
              <p className="text-xs font-bold text-slate-500 mb-6 uppercase tracking-wider">Best for growing firms</p>
              <div className="flex items-baseline gap-1 mb-10">
                <span className="text-5xl font-black tracking-tighter text-foreground">₹{pricing.pro.monthly}</span>
                <span className="text-[14px] font-bold text-slate-400 uppercase tracking-widest">/mo</span>
              </div>
              {isAnnual && <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-6 italic">₹{pricing.pro.total} billed annually</p>}
              <ul className="space-y-5 mb-12 flex-1 w-full">
                {["Accounting Automation", "PDF to Tally Export", "Client Portal", "Priority Support"].map((f, j) => (
                  <li key={j} className="flex items-center gap-4 text-sm font-bold text-slate-600 dark:text-slate-300">
                    <span className="material-symbols-outlined text-primary text-xl">check_circle</span> {f}
                  </li>
                ))}
              </ul>
              <Button asChild className="w-full py-8 bg-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/30 hover:bg-primary/90 transition-all active:scale-95 h-auto border-none">
                <Link to="/signup?plan=pro">Start Free Trial</Link>
              </Button>
            </div>

            {/* Enterprise */}
            <div className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-primary/5 flex flex-col items-start text-left shadow-2xl transition-all duration-500 hover:-translate-y-4">
              <h3 className="text-[12px] font-black uppercase tracking-[0.3em] text-slate-400 mb-4">Enterprise</h3>
              <p className="text-xs font-bold text-slate-500 mb-6 uppercase tracking-wider">Best for large firms</p>
              <div className="flex items-baseline gap-1 mb-10">
                <span className="text-5xl font-black tracking-tighter text-foreground">₹{pricing.enterprise.monthly}</span>
                <span className="text-[14px] font-bold text-slate-400 uppercase tracking-widest">/mo</span>
              </div>
              {isAnnual && <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-6 italic">₹{pricing.enterprise.total} billed annually</p>}
              <ul className="space-y-5 mb-12 flex-1 w-full">
                {["Unlimited Users", "Deep Analytics", "AI Legal Assistant", "Dedicated Support"].map((f, j) => (
                  <li key={j} className="flex items-center gap-4 text-sm font-bold text-slate-600 dark:text-slate-300">
                    <span className="material-symbols-outlined text-primary text-xl">check_circle</span> {f}
                  </li>
                ))}
              </ul>
              <Button asChild className="w-full py-8 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary hover:text-white border-none shadow-none h-auto">
                <Link to="/signup?plan=enterprise">Contact Sales</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Section & Features Grid - Same as before but consistent routing */}
      <section className="py-24 px-6 bg-white dark:bg-slate-950" id="features">
        <div className="max-w-7xl mx-auto">
          {/* ... existing workflow and features grid code ... */}
          {/* Navigation link to features section works via ID */}
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black mb-4 tracking-tight leading-none text-foreground">Platform Capabilities</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "Legal Dashboard", desc: "Complete case lifecycle management.", icon: "dashboard" },
              { title: "Tally Sync", desc: "Automate accounting with zero manual entry.", icon: "sync" },
              { title: "Client Portal", desc: "Secure document sharing and case updates.", icon: "login" }
            ].map((feature, i) => (
              <div key={i} className="bg-slate-50 dark:bg-slate-900 p-8 rounded-3xl border border-primary/5">
                <span className="material-symbols-outlined text-primary text-3xl mb-4">{feature.icon}</span>
                <h4 className="font-black text-lg mb-2">{feature.title}</h4>
                <p className="text-sm text-slate-500 font-medium">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-24 px-6 bg-slate-100 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-primary rounded-xl p-1.5 shadow-lg shadow-primary/20">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M13 10V3L4 14h7v7l9-11h-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                  </svg>
                </div>
                <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">LexPilot</span>
              </div>
              <p className="text-slate-500 text-sm max-w-xs mb-8 font-medium">Built for Indian CA & Legal Firms. Automation at your fingertips.</p>
            </div>
            {["Product", "Company", "Support"].map((s, i) => (
              <div key={i}>
                <h6 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-8">{s}</h6>
                <ul className="space-y-4 text-sm font-bold text-slate-500">
                  <li><a href="#features">Features</a></li>
                  <li><a href="#pricing">Pricing</a></li>
                  <li><Link to="/login">Login</Link></li>
                  <li><Link to="/signup">Get Started</Link></li>
                </ul>
              </div>
            ))}
          </div>
          <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-[11px] font-black uppercase tracking-widest text-slate-400">
            <p>© 2024 Built by SoluGrow. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

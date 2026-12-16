import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Mail,
  Copy,
  Check,
  Send,
  ArrowUpRight,
  CheckCircle2,
  Layers,
  Globe
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { CREATOR_CONFIG } from '../../config/creator';
import { sounds } from '../../utils/audio';

/**
 * High-Converting Creator Showcase & "Commission Your 3D Store" Contact Modal.
 * Designed so impressed founders, e-commerce brands, and agencies can immediately
 * reach out or send a structured 3D flagship brief.
 */
export const CommissionModal: React.FC = () => {
  const { closeModal } = useStore();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [brief, setBrief] = useState({
    name: '',
    email: '',
    brand: '',
    platform: 'Shopify / Shopify Plus',
    budget: '$5k – $15k',
    notes: ''
  });

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(CREATOR_CONFIG.email);
    setCopiedEmail(true);
    sounds.playClick();
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playAddToCart();

    const summary = [
      `3D E-Commerce Flagship Inquiry`,
      `Name: ${brief.name} (${brief.email})`,
      `Brand / Store: ${brief.brand}`,
      `Platform: ${brief.platform}`,
      `Estimated Budget: ${brief.budget}`,
      `Vision: ${brief.notes}`
    ].join('\n');

    navigator.clipboard?.writeText(summary).catch(() => {});
    setSubmitted(true);
  };

  const mailtoHref = `mailto:${CREATOR_CONFIG.email}?subject=${encodeURIComponent(
    `3D Flagship Store Inquiry — ${brief.brand || 'New Brand'}`
  )}&body=${encodeURIComponent(
    `Hi ${CREATOR_CONFIG.creatorName},\n\nI just explored your AETHER 3D WebGL Flagship Store and would love to discuss building a bespoke 3D e-commerce experience for our brand.\n\nBrand: ${brief.brand}\nPlatform: ${brief.platform}\nBudget Range: ${brief.budget}\nDetails: ${brief.notes}\n`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn overflow-y-auto"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl glass-panel-strong rounded-3xl p-6 sm:p-8 border border-aether-gold/40 shadow-[0_30px_110px_rgba(0,0,0,0.9)] my-auto overflow-hidden"
      >
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-aether-gold/15 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={closeModal}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white hover:text-black text-gray-300 transition-all z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="border-b border-white/10 pb-5 mb-6 pr-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-aether-gold/15 border border-aether-gold/40 font-mono text-[10px] uppercase tracking-[0.2em] text-aether-gold-light">
            <Sparkles className="w-3 h-3 text-aether-gold" />
            <span>Bespoke WebGL2 & 3D Commerce Studio</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-semibold text-white uppercase tracking-wider mt-3">
            Want a 3D Flagship Store Like This?
          </h2>
          <p className="font-sans text-xs sm:text-sm text-gray-300 mt-1.5 max-w-2xl leading-relaxed">
            {CREATOR_CONFIG.tagline}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Creator Profile & Capabilities */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-aether-gold to-aether-bronze flex items-center justify-center font-display font-bold text-lg text-aether-obsidian">
                  {CREATOR_CONFIG.creatorName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div>
                  <div className="font-display text-base font-semibold text-white">
                    {CREATOR_CONFIG.creatorName}
                  </div>
                  <div className="font-mono text-[10px] text-aether-gold-light uppercase tracking-wider">
                    {CREATOR_CONFIG.roleTitle}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-gray-300 font-sans">
                <Globe className="w-3.5 h-3.5 text-aether-gold flex-shrink-0" />
                <span>{CREATOR_CONFIG.location}</span>
              </div>

              {/* Direct Contact Actions */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                <button
                  onClick={handleCopyEmail}
                  className="flex-1 bg-white/10 hover:bg-white/20 text-white text-xs font-mono py-2 px-3 rounded-xl border border-white/15 flex items-center justify-center gap-1.5 transition-all"
                >
                  {copiedEmail ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-aether-gold" />
                  )}
                  <span>{copiedEmail ? 'Email Copied!' : CREATOR_CONFIG.email}</span>
                </button>
                <a
                  href={mailtoHref}
                  className="bg-aether-gold hover:bg-aether-gold-light text-aether-obsidian text-xs font-display font-semibold uppercase tracking-wider py-2 px-3.5 rounded-xl flex items-center gap-1 transition-all"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email</span>
                </a>
              </div>
            </div>

            {/* Deliverables List */}
            <div className="space-y-2.5">
              {CREATOR_CONFIG.capabilities.map((cap) => (
                <div
                  key={cap.title}
                  className="bg-white/[0.03] border border-white/10 rounded-xl p-3 flex items-start gap-2.5"
                >
                  <Layers className="w-4 h-4 text-aether-gold flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-display text-xs font-semibold text-white">{cap.title}</div>
                    <div className="font-sans text-[11px] text-gray-400 leading-snug mt-0.5">
                      {cap.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Interactive Project Inquiry Form */}
          <div className="lg:col-span-7 bg-white/[0.03] border border-white/10 rounded-2xl p-5">
            {submitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-400/50 text-emerald-400 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-semibold text-white uppercase tracking-wider">
                    Project Brief Ready!
                  </h3>
                  <p className="font-sans text-xs sm:text-sm text-gray-300 mt-1 max-w-md">
                    Your inquiry summary has been copied to your clipboard. Launch your email client below to send directly to{' '}
                    <span className="text-aether-gold-light font-mono">{CREATOR_CONFIG.email}</span>.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <a
                    href={mailtoHref}
                    className="bg-aether-gold hover:bg-aether-gold-light text-aether-obsidian font-display text-xs font-semibold uppercase tracking-widest px-6 py-3 rounded-xl flex items-center gap-2"
                  >
                    <span>Open Email Draft</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="bg-white/10 hover:bg-white/20 text-white font-display text-xs uppercase tracking-wider px-5 py-3 rounded-xl"
                  >
                    Edit Brief
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-semibold uppercase tracking-widest text-white">
                    Start Your 3D Store Inquiry
                  </h3>
                  <span className="font-mono text-[10px] text-emerald-400">
                    ● {CREATOR_CONFIG.responseTime}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-gray-400 mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Sarah Jenkins"
                      value={brief.name}
                      onChange={(e) => setBrief({ ...brief, name: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-aether-gold"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-gray-400 mb-1">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="sarah@yourbrand.com"
                      value={brief.email}
                      onChange={(e) => setBrief({ ...brief, email: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-aether-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-gray-400 mb-1">
                      Brand / Store Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Maison Kova"
                      value={brief.brand}
                      onChange={(e) => setBrief({ ...brief, brand: e.target.value })}
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-aether-gold"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-gray-400 mb-1">
                      Commerce Stack
                    </label>
                    <select
                      value={brief.platform}
                      onChange={(e) => setBrief({ ...brief, platform: e.target.value })}
                      className="w-full bg-aether-surface border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-aether-gold"
                    >
                      <option>Shopify / Shopify Plus</option>
                      <option>Custom Headless / Stripe</option>
                      <option>WooCommerce / WordPress</option>
                      <option>Brand Showcase / Launch Drop</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-gray-400 mb-1">
                    Estimated Project Scope
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['$5k – $15k', '$15k – $35k', '$35k+ Enterprise'].map((tier) => (
                      <button
                        type="button"
                        key={tier}
                        onClick={() => setBrief({ ...brief, budget: tier })}
                        className={`py-2 px-2 rounded-xl border font-mono text-[11px] transition-all ${
                          brief.budget === tier
                            ? 'bg-aether-gold text-aether-obsidian border-aether-gold font-semibold'
                            : 'bg-black/30 border-white/15 text-gray-300 hover:border-white/30'
                        }`}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-gray-400 mb-1">
                    Tell Me About Your Products & Vision *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="What products do you sell, how many 3D SKUs do you want, and what launch date are you targeting?"
                    value={brief.notes}
                    onChange={(e) => setBrief({ ...brief, notes: e.target.value })}
                    className="w-full bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-aether-gold resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-white hover:bg-aether-travertine text-aether-obsidian font-display text-sm font-semibold uppercase tracking-[0.18em] py-3.5 rounded-xl shadow-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Project Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


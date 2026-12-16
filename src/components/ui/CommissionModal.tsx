import React, { useState } from 'react';
import { X, Copy, Check, ArrowUpRight, Mail } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { CREATOR_CONFIG } from '../../config/creator';
import { sounds } from '../../utils/audio';

/**
 * Grounded, human, editorial Managemyweb.co studio & pricing modal.
 * Zero AI gradients, zero sparkles, direct links to managemyweb.co/pricing & managemyweb.co.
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
    notes: ''
  });

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(CREATOR_CONFIG.email);
    setCopiedEmail(true);
    sounds.playClick();
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const mailtoHref = `mailto:${CREATOR_CONFIG.email}?subject=${encodeURIComponent(
    `3D Storefront / Web Management Inquiry — ${brief.brand || 'New Project'}`
  )}&body=${encodeURIComponent(
    `Hi Managemyweb.co team,\n\nI just explored your interactive 3D storefront demo and want to talk about building or managing a site for our brand.\n\nName: ${brief.name}\nBrand: ${brief.brand}\nPlatform: ${brief.platform}\nDetails: ${brief.notes}\n`
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playClick();
    setSubmitted(true);
    window.open(CREATOR_CONFIG.pricingUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#171614]/55 backdrop-blur-sm animate-fadeIn overflow-y-auto"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl editorial-sheet text-[#171614] rounded-sm p-6 sm:p-9 shadow-2xl my-auto"
      >
        <button
          onClick={closeModal}
          className="absolute top-5 right-5 p-2 rounded-sm hover:bg-black/5 text-[#6B645B] hover:text-[#171614]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="border-b border-[#DED7CB] pb-5 mb-6 pr-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B645B]">
            {CREATOR_CONFIG.brandName}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#171614] mt-1">
            Want a storefront like this for your brand?
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#4A453E] mt-2 max-w-2xl leading-relaxed">
            {CREATOR_CONFIG.tagline}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Left: Direct Pricing & Capabilities */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white/80 border border-[#DED7CB] rounded-sm p-4 space-y-2.5">
              <a
                href={CREATOR_CONFIG.pricingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#171614] hover:bg-[#2C2A27] text-[#F7F4EE] text-xs font-medium uppercase tracking-[0.16em] py-3 px-4 rounded-sm flex items-center justify-center gap-2 transition-colors"
              >
                <span>See Pricing & Buy</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={CREATOR_CONFIG.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-[#DED7CB] hover:border-[#171614] bg-white text-[#171614] text-xs py-2 px-3 rounded-sm flex items-center justify-center gap-1 transition-colors"
                >
                  <span>managemyweb.co</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <button
                  onClick={handleCopyEmail}
                  className="border border-[#DED7CB] hover:border-[#171614] bg-white text-[#171614] text-xs font-mono py-2 px-3 rounded-sm flex items-center justify-center gap-1.5 transition-colors"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedEmail ? 'Copied' : 'Copy Email'}</span>
                </button>
              </div>
              <p className="font-mono text-[10px] text-[#6B645B] text-center pt-1">
                {CREATOR_CONFIG.email} · {CREATOR_CONFIG.responseTime}
              </p>
            </div>

            <div className="divide-y divide-[#E4DDD1] border-t border-[#E4DDD1]">
              {CREATOR_CONFIG.capabilities.map((cap) => (
                <div key={cap.title} className="py-3">
                  <div className="font-sans text-xs font-medium text-[#171614]">{cap.title}</div>
                  <div className="font-sans text-[11px] text-[#6B645B] leading-relaxed mt-0.5">
                    {cap.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Direct Note Form */}
          <div className="lg:col-span-7 bg-[#F2EDE4] border border-[#DED7CB] rounded-sm p-5 sm:p-6">
            {submitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-4">
                <h3 className="font-serif text-3xl text-[#171614]">Pricing page opened.</h3>
                <p className="text-xs sm:text-sm text-[#4A453E] max-w-md">
                  You can review plans on <span className="underline">managemyweb.co/pricing</span> or send your note straight to <span className="font-mono">{CREATOR_CONFIG.email}</span>.
                </p>
                <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                  <a
                    href={CREATOR_CONFIG.pricingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#171614] text-[#F7F4EE] text-xs uppercase tracking-widest px-5 py-3 rounded-sm inline-flex items-center gap-1.5"
                  >
                    <span>Open Pricing</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={mailtoHref}
                    className="border border-[#DED7CB] bg-white text-[#171614] text-xs uppercase tracking-wider px-5 py-3 rounded-sm inline-flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email Draft</span>
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <h3 className="font-serif text-2xl text-[#171614]">Send a quick note</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6B645B] mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      value={brief.name}
                      onChange={(e) => setBrief({ ...brief, name: e.target.value })}
                      className="w-full bg-white border border-[#DED7CB] rounded-sm px-3 py-2.5 text-xs text-[#171614] focus:outline-none focus:border-[#171614]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6B645B] mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@company.com"
                      value={brief.email}
                      onChange={(e) => setBrief({ ...brief, email: e.target.value })}
                      className="w-full bg-white border border-[#DED7CB] rounded-sm px-3 py-2.5 text-xs text-[#171614] focus:outline-none focus:border-[#171614]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6B645B] mb-1">
                      Brand / Website
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="yourbrand.com"
                      value={brief.brand}
                      onChange={(e) => setBrief({ ...brief, brand: e.target.value })}
                      className="w-full bg-white border border-[#DED7CB] rounded-sm px-3 py-2.5 text-xs text-[#171614] focus:outline-none focus:border-[#171614]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6B645B] mb-1">
                      Current Platform
                    </label>
                    <select
                      value={brief.platform}
                      onChange={(e) => setBrief({ ...brief, platform: e.target.value })}
                      className="w-full bg-white border border-[#DED7CB] rounded-sm px-3 py-2.5 text-xs text-[#171614] focus:outline-none focus:border-[#171614]"
                    >
                      <option>Shopify / Shopify Plus</option>
                      <option>WooCommerce / WordPress</option>
                      <option>Custom / Headless Store</option>
                      <option>Launching a New Brand</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6B645B] mb-1">
                    What do you need help with?
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Tell us what you sell, what you'd like built or managed, and your timeline..."
                    value={brief.notes}
                    onChange={(e) => setBrief({ ...brief, notes: e.target.value })}
                    className="w-full bg-white border border-[#DED7CB] rounded-sm px-3 py-2.5 text-xs text-[#171614] focus:outline-none focus:border-[#171614] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#171614] hover:bg-[#2C2A27] text-[#F7F4EE] text-xs font-medium uppercase tracking-[0.16em] py-3.5 rounded-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Continue to Pricing</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

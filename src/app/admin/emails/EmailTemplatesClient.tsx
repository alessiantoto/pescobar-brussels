'use client';

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  ExternalLink,
  Mail,
  Monitor,
  PenLine,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  Sparkles,
  Star,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminSaveSettingsSection } from '@/app/actions/admin-settings';
import {
  adminRunReviewFollowupNow,
  adminSendTestTemplateEmail,
} from '@/app/actions/admin-email-templates';
import { LOCALES, type Locale } from '@/config/site';
import { renderEmailTemplatePreview } from '@/lib/email-renderer';
import {
  DEFAULT_EMAIL_TEMPLATES,
  EMAIL_TEMPLATE_METAS,
  type EmailTemplateKey,
  type EmailTemplatesBundle,
  type LocalizedEmailTemplateFields,
} from '@/lib/email-templates-contract';

const LOCALE_LABELS: Record<Locale, string> = {
  fr: 'FR · Français',
  nl: 'NL · Nederlands',
  en: 'EN · English',
  ro: 'RO · Română',
};

export default function EmailTemplatesClient({
  initialBundle,
  initialPendingReviews,
  initialSentReviews,
}: {
  initialBundle: EmailTemplatesBundle;
  initialPendingReviews: number;
  initialSentReviews: number;
}) {
  const [bundle, setBundle] = useState<EmailTemplatesBundle>(initialBundle);
  const [activeKey, setActiveKey] = useState<EmailTemplateKey>('reservation_customer');
  const [activeLocale, setActiveLocale] = useState<Locale>('fr');
  const [deviceMode, setDeviceMode] = useState<'mobile' | 'desktop'>('mobile');
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');

  const [saving, setSaving] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [sendingTest, setSendingTest] = useState(false);
  const [runningCron, setRunningCron] = useState(false);
  const [pendingReviews, setPendingReviews] = useState(initialPendingReviews);
  const [sentReviews, setSentReviews] = useState(initialSentReviews);

  const meta =
    EMAIL_TEMPLATE_METAS.find((m) => m.key === activeKey) ??
    EMAIL_TEMPLATE_METAS[0];

  const currentFields: LocalizedEmailTemplateFields =
    bundle.templates[activeKey]?.[activeLocale] ??
    DEFAULT_EMAIL_TEMPLATES.templates[activeKey][activeLocale];

  const updateField = (
    field: keyof LocalizedEmailTemplateFields,
    value: string
  ) => {
    setBundle((prev) => ({
      ...prev,
      templates: {
        ...prev.templates,
        [activeKey]: {
          ...prev.templates[activeKey],
          [activeLocale]: {
            ...currentFields,
            [field]: value,
          },
        },
      },
    }));
  };

  const insertToken = (
    field: 'subject' | 'headline' | 'intro' | 'body',
    token: string
  ) => {
    const existing = currentFields[field] || '';
    const separator =
      existing.length > 0 && !existing.endsWith(' ') && !existing.endsWith('\n')
        ? ' '
        : '';
    updateField(field, `${existing}${separator}${token}`);
    toast.success(`Variabila ${token} adăugată`);
  };

  const livePreview = useMemo(() => {
    return renderEmailTemplatePreview(activeKey, activeLocale, bundle, {
      firstName: 'Victor',
      lastName: 'Jigău',
      date: '2026-12-05',
      time: '19:30',
      partySize: 4,
      zone: 'Salon Principal',
      phone: '+32 467 86 04 21',
      email: 'victor.client@exemple.be',
      occasion: 'Cină aniversară',
      notes: 'Masă lângă fereastră, fără alergii',
      subject: 'Eveniment Privat / Bar Mobil',
    });
  }, [activeKey, activeLocale, bundle]);

  const handleSave = async () => {
    setSaving(true);
    const res = await adminSaveSettingsSection('email_templates', bundle);
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success('Template-urile și setările au fost salvate!');
  };

  const handleResetLocale = () => {
    setBundle((prev) => ({
      ...prev,
      templates: {
        ...prev.templates,
        [activeKey]: {
          ...prev.templates[activeKey],
          [activeLocale]: {
            ...DEFAULT_EMAIL_TEMPLATES.templates[activeKey][activeLocale],
          },
        },
      },
    }));
    toast.success('Template resetat la textul implicit (apăsați Salvează pentru a confirma).');
  };

  const handleSendTest = async () => {
    if (!testEmail.trim() || !testEmail.includes('@')) {
      toast.error('Introduceți o adresă de email validă pentru test.');
      return;
    }
    setSendingTest(true);
    const res = await adminSendTestTemplateEmail({
      toEmail: testEmail.trim(),
      templateKey: activeKey,
      locale: activeLocale,
      bundle,
    });
    setSendingTest(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(`Email de test trimis către ${testEmail.trim()}!`);
  };

  const handleRunReviewCron = async () => {
    setRunningCron(true);
    const res = await adminRunReviewFollowupNow();
    setRunningCron(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    if (res.data.sent > 0) {
      toast.success(`Au fost trimise ${res.data.sent} invitații de recenzie Google!`);
      setPendingReviews((p) => Math.max(0, p - res.data.sent));
      setSentReviews((s) => s + res.data.sent);
    } else {
      toast.success('Nicio rezervare eligibilă de acum 7+ zile în așteptare.');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Compact Automation Bar for 7-Day Google Review */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#DFC286]/20 border border-[#DFC286]/40 flex items-center justify-center shrink-0">
              <Star className="w-5 h-5 text-[#9B7B3E]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm font-bold text-slate-900">
                  Email Automat Recenzie Google (după {bundle.reviewAutomation.delayDays} zile)
                </h2>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                    bundle.reviewAutomation.enabled
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}
                >
                  {bundle.reviewAutomation.enabled ? 'Activ zilnic' : 'Oprit'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                După {bundle.reviewAutomation.delayDays} zile de la vizită, clienții primesc automat emailul elegant cu link direct spre recenziile Google.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center divide-x divide-slate-200 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
              <span className="pr-2.5 text-slate-600">
                În așteptare: <strong className="text-slate-900">{pendingReviews}</strong>
              </span>
              <span className="pl-2.5 text-slate-600">
                Trimise: <strong className="text-emerald-700">{sentReviews}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={handleRunReviewCron}
              disabled={runningCron}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-semibold transition disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#9B7B3E]" />
              {runningCron ? 'Se trimite...' : 'Trimite restante acum'}
            </button>

            <button
              type="button"
              onClick={() =>
                setBundle((prev) => ({
                  ...prev,
                  reviewAutomation: {
                    ...prev.reviewAutomation,
                    enabled: !prev.reviewAutomation.enabled,
                  },
                }))
              }
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                bundle.reviewAutomation.enabled
                  ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
              }`}
            >
              {bundle.reviewAutomation.enabled ? 'Automatizare ON' : 'Automatizare OFF'}
            </button>
          </div>
        </div>

        {/* Google Review URL & Delay Config */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-slate-100">
          <div className="sm:col-span-9">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Link Direct Recenzie Google (Google Maps / g.page/r/...)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={bundle.reviewAutomation.googleReviewUrl}
                onChange={(e) =>
                  setBundle((prev) => ({
                    ...prev,
                    reviewAutomation: {
                      ...prev.reviewAutomation,
                      googleReviewUrl: e.target.value,
                    },
                  }))
                }
                placeholder="https://g.page/r/.../review"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs sm:text-sm"
              />
              <a
                href={bundle.reviewAutomation.googleReviewUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 shrink-0"
                title="Testează link-ul"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Zile după rezervare
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={bundle.reviewAutomation.delayDays}
              onChange={(e) =>
                setBundle((prev) => ({
                  ...prev,
                  reviewAutomation: {
                    ...prev.reviewAutomation,
                    delayDays: Math.max(1, Math.min(30, Number(e.target.value) || 7)),
                  },
                }))
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs sm:text-sm"
            />
          </div>
        </div>
      </div>

      {/* Template Tabs + Locale Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Template Selector */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/60">
            {EMAIL_TEMPLATE_METAS.map((t) => {
              const active = activeKey === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveKey(t.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs transition ${
                    active
                      ? 'bg-white text-slate-900 font-bold shadow-xs border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 font-medium'
                  }`}
                >
                  {t.labelRo}
                </button>
              );
            })}
          </div>

          {/* Language Selector */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/60">
            {LOCALES.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setActiveLocale(loc)}
                className={`px-2.5 py-1.5 rounded-lg text-xs uppercase transition ${
                  activeLocale === loc
                    ? 'bg-white text-slate-900 font-bold shadow-xs border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900 font-medium'
                }`}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Edit vs Preview Switcher */}
        <div className="flex lg:hidden items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/60">
          <button
            type="button"
            onClick={() => setMobilePane('edit')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs transition ${
              mobilePane === 'edit'
                ? 'bg-white text-slate-900 font-bold shadow-xs'
                : 'text-slate-600 font-medium'
            }`}
          >
            <PenLine className="w-3.5 h-3.5" />
            Editează Text
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs transition ${
              mobilePane === 'preview'
                ? 'bg-white text-slate-900 font-bold shadow-xs'
                : 'text-slate-600 font-medium'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Preview Telefon
          </button>
        </div>
      </div>

      {/* Main Split Studio: Editor + Live Mobile/Desktop Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Safe Form Editor */}
        <div
          className={`lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4 ${
            mobilePane === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {LOCALE_LABELS[activeLocale]} · Destinatar: {meta.audienceRo}
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">
                {meta.labelRo}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{meta.descriptionRo}</p>
            </div>
            <button
              type="button"
              onClick={handleResetLocale}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 shrink-0"
              title="Restaurează textul implicit"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Safe Variable Chips */}
          <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-3 space-y-1.5">
            <p className="text-[11px] font-semibold text-slate-600">
              Variabile dinamice (apăsați pentru a insera în corp fără erori):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {meta.variables.map((v) => (
                <button
                  key={v.token}
                  type="button"
                  onClick={() => insertToken('body', v.token)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 hover:border-slate-400 text-[11px] font-mono text-slate-800 transition shadow-2xs"
                >
                  <span className="font-bold text-slate-900">{v.token}</span>
                  <span className="text-slate-400 font-sans">({v.labelRo})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Fields */}
          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subiect Email
              </label>
              <input
                type="text"
                value={currentFields.subject}
                onChange={(e) => updateField('subject', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Titlu Principal (în interiorul emailului)
              </label>
              <input
                type="text"
                value={currentFields.headline}
                onChange={(e) => updateField('headline', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Formulă de salut / Intro
              </label>
              <input
                type="text"
                value={currentFields.intro}
                onChange={(e) => updateField('intro', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mesaj Principal
              </label>
              <textarea
                rows={5}
                value={currentFields.body}
                onChange={(e) => updateField('body', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Text Buton (CTA)
                </label>
                <input
                  type="text"
                  value={currentFields.ctaLabel}
                  onChange={(e) => updateField('ctaLabel', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Notă sub buton (opțional)
                </label>
                <input
                  type="text"
                  value={currentFields.footerNote}
                  onChange={(e) => updateField('footerNote', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Save & Test Send Footer */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition shadow-xs disabled:opacity-50"
            >
              <Save className="w-4 h-4 text-[#DFC286]" />
              {saving ? 'Se salvează...' : 'Salvează Template-urile & Setările'}
            </button>

            {/* Quick Test Dispatch */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2">
              <div className="relative flex-1">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="Email pentru test rapid (ex. gmail)..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs sm:text-sm"
                />
              </div>
              <button
                type="button"
                onClick={handleSendTest}
                disabled={sendingTest}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold transition shrink-0 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                {sendingTest ? 'Se trimite...' : 'Trimite Test'}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Live Mobile / Desktop Device Preview */}
        <div
          className={`lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4 ${
            mobilePane === 'edit' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span className="text-xs sm:text-sm font-bold text-slate-900">
                Preview Live (randare reală)
              </span>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/60">
              <button
                type="button"
                onClick={() => setDeviceMode('mobile')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs transition ${
                  deviceMode === 'mobile'
                    ? 'bg-white text-slate-900 font-bold shadow-xs'
                    : 'text-slate-600 font-medium'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                Telefon
              </button>
              <button
                type="button"
                onClick={() => setDeviceMode('desktop')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs transition ${
                  deviceMode === 'desktop'
                    ? 'bg-white text-slate-900 font-bold shadow-xs'
                    : 'text-slate-600 font-medium'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                Desktop
              </button>
            </div>
          </div>

          {/* Email Subject Line Preview */}
          <div className="bg-slate-50 rounded-xl border border-slate-200/80 px-3.5 py-2.5 text-xs space-y-1">
            <div className="flex items-center justify-between text-slate-500">
              <span>De la: <strong className="text-slate-700">Pescobar Seafood Bruxelles</strong></span>
              <span>{activeLocale.toUpperCase()}</span>
            </div>
            <p className="text-slate-900 font-bold truncate" title={livePreview.subject}>
              Subiect: {livePreview.subject}
            </p>
          </div>

          {/* Realistic Phone or Desktop Viewport Frame */}
          <div className="flex justify-center py-2">
            {deviceMode === 'mobile' ? (
              <div className="w-full max-w-[375px] rounded-[36px] border-[10px] border-slate-900 bg-[#070D17] shadow-2xl overflow-hidden">
                {/* iPhone Status Bar & Dynamic Island */}
                <div className="bg-[#070D17] px-5 pt-2.5 pb-1.5 flex items-center justify-between text-[11px] font-semibold text-white/90">
                  <span>21:55</span>
                  <div className="w-20 h-4 rounded-full bg-black border border-white/10" />
                  <span>5G</span>
                </div>
                <iframe
                  title="Email Mobile Preview"
                  srcDoc={livePreview.html}
                  className="w-full h-[540px] border-0 bg-[#070D17]"
                  sandbox="allow-same-origin"
                />
                {/* Home Indicator */}
                <div className="bg-[#070D17] py-2 flex justify-center">
                  <div className="w-28 h-1 rounded-full bg-white/30" />
                </div>
              </div>
            ) : (
              <div className="w-full rounded-2xl border border-slate-300 bg-[#070D17] shadow-lg overflow-hidden">
                {/* Browser Top Bar */}
                <div className="bg-slate-100 border-b border-slate-200 px-3 py-2 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-[11px] text-slate-500 font-medium truncate">
                    {livePreview.subject}
                  </span>
                </div>
                <iframe
                  title="Email Desktop Preview"
                  srcDoc={livePreview.html}
                  className="w-full h-[580px] border-0 bg-[#070D17]"
                  sandbox="allow-same-origin"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

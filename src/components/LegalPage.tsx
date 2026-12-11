import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { RoyalSalmonLogo } from '@/components/RoyalSalmonLogo';
import { PaymentBadges } from '@/components/PaymentLogos';
import { ArrowLeft, FileText, ShieldCheck, RotateCcw, Phone, Mail, MapPin, Clock, Building2 } from 'lucide-react';
import {
  CONTACTS,
  EFFECTIVE_DATE,
  LEGAL_DOCS,
  LEGAL_LANGS,
  LEGAL_PATHS,
  LegalDocId,
  LegalLang,
  UI,
  parseLegalLang,
} from '@/lib/legal';

export type LegalSearchParams = Promise<{ lang?: string | string[] }>;

const LANG_LABEL: Record<LegalLang, string> = { ka: 'ქარ', en: 'ENG', ru: 'РУС' };
const ICONS: Record<LegalDocId, React.ElementType> = { terms: FileText, privacy: ShieldCheck, refund: RotateCcw };
const PRIMARY = 'var(--color-primary, #33BEBF)';

/** Renders "**bold**" fragments of a text as <b> */
function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return <>{parts.map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}</>;
}

function href(doc: LegalDocId, lang: LegalLang) {
  return `${LEGAL_PATHS[doc]}?lang=${lang}`;
}

export async function legalMetadata(doc: LegalDocId, searchParams: LegalSearchParams): Promise<Metadata> {
  const lang = parseLegalLang((await searchParams).lang);
  const content = LEGAL_DOCS[doc][lang];
  return {
    title: `${content.title} | Royal Salmon Batumi`,
    description: content.description,
    alternates: {
      canonical: LEGAL_PATHS[doc],
      languages: Object.fromEntries(LEGAL_LANGS.map((l) => [l, href(doc, l)])),
    },
  };
}

export async function LegalPage({ doc, searchParams }: { doc: LegalDocId; searchParams: LegalSearchParams }) {
  const lang = parseLegalLang((await searchParams).lang);
  const content = LEGAL_DOCS[doc][lang];
  const ui = UI[lang];
  const Icon = ICONS[doc];
  const otherDocs = (Object.keys(LEGAL_PATHS) as LegalDocId[]).filter((d) => d !== doc);

  return (
    <div lang={lang} style={{ minHeight: '100vh', background: 'var(--bg-main, #F7F9FA)', color: 'var(--text-main, #1A202C)', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <header style={{ background: '#FFFFFF', borderBottom: '1px solid var(--border-subtle, #E2E8F0)', padding: '12px 20px', position: 'sticky', top: 0, zIndex: 30 }}>
        <div style={{ maxWidth: 860, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none', color: PRIMARY, fontWeight: 700, fontSize: 14 }}>
            <ArrowLeft size={18} />
            <span>{ui.back}</span>
          </Link>

          <Link href="/" style={{ textDecoration: 'none' }} aria-label="Royal Salmon" className="legal-logo">
            <RoyalSalmonLogo height={34} />
          </Link>

          <nav aria-label="Language" style={{ display: 'flex', gap: 4, background: '#F0F3F5', borderRadius: 9999, padding: 3 }}>
            {LEGAL_LANGS.map((l) => (
              <Link
                key={l}
                href={href(doc, l)}
                hrefLang={l}
                aria-current={l === lang ? 'true' : undefined}
                style={{
                  padding: '5px 10px',
                  borderRadius: 9999,
                  fontSize: 12,
                  fontWeight: 700,
                  textDecoration: 'none',
                  color: l === lang ? '#FFFFFF' : '#555F6D',
                  background: l === lang ? PRIMARY : 'transparent',
                }}
              >
                {LANG_LABEL[l]}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main style={{ maxWidth: 860, margin: '0 auto', padding: '36px 20px 60px' }}>
        <article style={{ background: '#FFFFFF', borderRadius: 16, padding: 'clamp(22px, 5vw, 36px) clamp(18px, 4vw, 28px)', border: '1px solid var(--border-subtle, #E2E8F0)', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 12, background: 'rgba(51, 190, 191, 0.12)', color: PRIMARY, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={24} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h1 style={{ fontSize: 'clamp(19px, 5.2vw, 24px)', fontWeight: 900, margin: 0, color: '#0F172A', overflowWrap: 'anywhere', hyphens: 'auto' }}>{content.title}</h1>
              <div style={{ fontSize: 13, color: '#64748B', marginTop: 2 }}>
                Royal Salmon • {ui.effective}: {EFFECTIVE_DATE[lang]}
              </div>
            </div>
          </div>

          <div style={{ height: 1, background: 'var(--border-subtle, #E2E8F0)', margin: '24px 0' }} />

          {content.sections.map((section) => (
            <section key={section.title} style={{ marginBottom: 28 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 10, color: '#0F172A' }}>{section.title}</h2>
              {section.blocks.map((block, i) =>
                'p' in block ? (
                  <p key={i} style={{ fontSize: 14.5, lineHeight: 1.65, color: '#334155', margin: '0 0 10px' }}>
                    <Rich text={block.p} />
                  </p>
                ) : (
                  <ul key={i} style={{ fontSize: 14.5, lineHeight: 1.65, color: '#334155', paddingLeft: 20, margin: '0 0 10px' }}>
                    {block.ul.map((item, j) => (
                      <li key={j} style={{ marginBottom: 4 }}><Rich text={item} /></li>
                    ))}
                  </ul>
                ),
              )}
            </section>
          ))}

          <section style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 10, color: '#0F172A' }}>{ui.contactsTitle}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, color: '#334155' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Building2 size={15} color={PRIMARY} aria-label={ui.seller} />
                <span><b>{CONTACTS.entity[lang]}</b> • {ui.idCode}: {CONTACTS.idCode}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Phone size={15} color={PRIMARY} aria-label={ui.phone} />
                <a href={CONTACTS.phoneHref} style={{ color: 'inherit', textDecoration: 'none', fontWeight: 600 }}>{CONTACTS.phone}</a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Mail size={15} color={PRIMARY} aria-label={ui.email} />
                <a href={`mailto:${CONTACTS.email}`} style={{ color: 'inherit', textDecoration: 'none' }}>{CONTACTS.email}</a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={15} color={PRIMARY} aria-label={ui.address} />
                <span>{CONTACTS.address[lang]}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={15} color={PRIMARY} aria-label={ui.hours} />
                <span>{CONTACTS.hours[lang]}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 15, textAlign: 'center', color: PRIMARY, fontWeight: 800 }}>✈</span>
                <a href="https://t.me/royalsalmon_bot" target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>{CONTACTS.telegram}</a>
              </div>
            </div>
          </section>

          <div style={{ borderTop: '1px solid var(--border-subtle, #E2E8F0)', paddingTop: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#64748B', marginBottom: 8 }}>{ui.otherDocs}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {otherDocs.map((d) => (
                <Link key={d} href={href(d, lang)} style={{ fontSize: 14, fontWeight: 600, color: PRIMARY, textDecoration: 'none', border: '1px solid rgba(51,190,191,0.35)', borderRadius: 10, padding: '8px 12px' }}>
                  {ui.docNames[d]}
                </Link>
              ))}
            </div>
          </div>
        </article>
      </main>

      <footer style={{ background: '#0F172A', color: '#94A3B8', padding: '30px 20px', borderTop: '1px solid #1E293B', textAlign: 'center', fontSize: 13 }}>
        <div style={{ maxWidth: 860, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <PaymentBadges />
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px 16px' }}>
            {(Object.keys(LEGAL_PATHS) as LegalDocId[]).map((d) => (
              <Link key={d} href={href(d, lang)} style={{ color: '#E2E8F0', textDecoration: 'none' }}>{ui.docNames[d]}</Link>
            ))}
          </div>
          <div>{CONTACTS.entity[lang]} • {ui.idCode}: {CONTACTS.idCode}</div>
          <div>© {new Date().getFullYear()} Royal Salmon Batumi. {ui.rights}</div>
        </div>
      </footer>
    </div>
  );
}

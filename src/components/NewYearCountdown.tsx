'use client';

import { useEffect, useState } from 'react';
import type { Language } from '@/types';

/** Midnight of New Year in Batumi (UTC+4). The banner disappears after it. */
const NEW_YEAR = new Date('2027-01-01T00:00:00+04:00').getTime();

const TEXT = {
  ru: {
    title: 'Встречаем Новый год вкусно!',
    subtitle: 'Закажи любимые сеты и роллы заранее на 31 декабря.',
    left: 'До Нового года осталось:',
    units: ['дней', 'часов', 'минут', 'секунд'],
    cta: 'Выбрать сеты',
    phone: 'Предзаказ по телефону',
  },
  ka: {
    title: 'ახალ წელს გემრიელად ვხვდებით!',
    subtitle: 'შეუკვეთე საყვარელი სეტები და როლები წინასწარ 31 დეკემბრისთვის.',
    left: 'ახალ წლამდე დარჩა:',
    units: ['დღე', 'საათი', 'წუთი', 'წამი'],
    cta: 'აირჩიე სეტები',
    phone: 'წინასწარი შეკვეთა ტელეფონით',
  },
  en: {
    title: 'Ring in the New Year deliciously!',
    subtitle: 'Pre-order your favourite sets and rolls for December 31.',
    left: 'Time left until New Year:',
    units: ['days', 'hours', 'minutes', 'seconds'],
    cta: 'Choose sets',
    phone: 'Pre-order by phone',
  },
} as const;

function splitTime(ms: number): number[] {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
}

interface Props {
  lang: Language;
  onCta: () => void;
}

export default function NewYearCountdown({ lang, onCta }: Props) {
  // Time is read only in the browser, so server and client markup match
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (now === null || now >= NEW_YEAR) return null;

  const tx = TEXT[lang] ?? TEXT.ru;
  const parts = splitTime(NEW_YEAR - now);

  return (
    <section className="ny-banner" aria-label={tx.title}>
      <span className="ny-banner__flake ny-banner__flake--1" aria-hidden="true">❄</span>
      <span className="ny-banner__flake ny-banner__flake--2" aria-hidden="true">❄</span>
      <span className="ny-banner__flake ny-banner__flake--3" aria-hidden="true">❄</span>

      <div className="ny-banner__head">
        <div className="ny-banner__emoji" aria-hidden="true">🎁</div>
        <div>
          <h2 className="ny-banner__title">{tx.title}</h2>
          <p className="ny-banner__subtitle">{tx.subtitle}</p>
        </div>
      </div>

      <div className="ny-banner__label">⏳ {tx.left}</div>

      <div className="ny-banner__timer" role="timer" aria-live="off">
        {parts.map((value, i) => (
          <div key={i} className="ny-banner__cell">
            <span className="ny-banner__num">{String(value).padStart(2, '0')}</span>
            <span className="ny-banner__unit">{tx.units[i]}</span>
          </div>
        ))}
      </div>

      <button type="button" className="ny-banner__cta" onClick={onCta}>
        <span>{tx.cta}</span>
        <span aria-hidden="true">→</span>
      </button>

      <a href="tel:+995550505454" className="ny-banner__phone">
        {tx.phone}: <strong>+995 550 505 454</strong>
      </a>
    </section>
  );
}

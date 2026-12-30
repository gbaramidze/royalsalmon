import type { Language } from '@/types';

const TEXT = {
  ru: {
    title: 'График на праздники',
    rows: [
      ['31 декабря', '11:00 – 19:00'],
      ['1 и 2 января', 'выходные'],
    ],
  },
  ka: {
    title: 'სადღესასწაულო გრაფიკი',
    rows: [
      ['31 დეკემბერი', '11:00 – 19:00'],
      ['1 და 2 იანვარი', 'დაკეტილია'],
    ],
  },
  en: {
    title: 'Holiday hours',
    rows: [
      ['December 31', '11:00 – 19:00'],
      ['January 1 and 2', 'closed'],
    ],
  },
} as const;

export default function HolidayHours({ lang }: { lang: Language }) {
  const tx = TEXT[lang] ?? TEXT.ru;

  return (
    <section className="holiday-hours" aria-label={tx.title}>
      <h2 className="holiday-hours__title">
        <span aria-hidden="true">🎄</span> {tx.title}
      </h2>
      <dl className="holiday-hours__rows">
        {tx.rows.map(([days, hours]) => (
          <div key={days} className="holiday-hours__row">
            <dt>{days}</dt>
            <dd>{hours}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

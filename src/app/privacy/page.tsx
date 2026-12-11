import { LegalPage, legalMetadata, type LegalSearchParams } from '@/components/LegalPage';

export function generateMetadata({ searchParams }: { searchParams: LegalSearchParams }) {
  return legalMetadata('privacy', searchParams);
}

export default function Page({ searchParams }: { searchParams: LegalSearchParams }) {
  return <LegalPage doc="privacy" searchParams={searchParams} />;
}

import localFont from 'next/font/local';
import QrDraft from './QrDraft';
import '../home-draft/palettes.css';

const anta = localFont({ src: '../../../../public/assets/fonts/Anta.woff2', display: 'swap' });

export const metadata = { title: 'QR code draft', robots: { index: false } };

export default function Page() {
  return <QrDraft brandFont={anta.className} />;
}

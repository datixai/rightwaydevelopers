import { WhatsAppIcon } from './BrandIcons';
import { digits } from '@/lib/safe';

export default function WhatsAppFloat({ whatsapp }: { whatsapp: string }) {
  const number = digits(whatsapp);
  if (!number) return null;
  return (
    <a
      href={`https://wa.me/${number}?text=${encodeURIComponent('Hello Right Way, I would like to know more about a property.')}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#25D366] py-3 pl-3 pr-3 text-white shadow-lg shadow-black/30 transition-all hover:pr-5 sm:pr-5"
    >
      <span className="relative grid size-8 place-items-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-white/40 opacity-40" />
        <WhatsAppIcon className="relative size-7" />
      </span>
      <span className="hidden text-sm font-bold sm:inline">Chat with us</span>
    </a>
  );
}

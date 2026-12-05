import { Blocks, Bot, Cloud, Globe, ShieldCheck, Smartphone, type LucideIcon } from 'lucide-react';

/** Core expertises, shared by the navbar mega-menu and the home page. Copy lives in `landing.services.items.<key>.*`. */
export const SERVICE_ITEMS: Array<{ key: string; Icon: LucideIcon }> = [
  { key: 'web', Icon: Globe },
  { key: 'mobile', Icon: Smartphone },
  { key: 'saas', Icon: Cloud },
  { key: 'ai', Icon: Bot },
  { key: 'security', Icon: ShieldCheck },
  { key: 'blockchain', Icon: Blocks }
];

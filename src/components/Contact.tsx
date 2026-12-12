import { Mail, ExternalLink } from 'lucide-react';
import { Basics } from '../types/resume';

interface ContactProps {
  basics: Basics;
}

export default function Contact({ basics }: ContactProps) {
  return (
    <div>
      <div className="uppercase tracking-[1.5px] text-xs font-semibold text-blue-600 dark:text-blue-400 mb-3">Next Steps</div>
      <h2 className="font-display text-4xl font-semibold tracking-tight mb-4">Let's talk</h2>

      <p className="text-slate-600 dark:text-slate-300 max-w-md">
        Open to conversations with teams hiring a technical engineering manager in Chennai, or hiring remotely. Email me and tell me about the role.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={`mailto:${basics.email}`}
          className="inline-flex items-center gap-2 rounded-3xl bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          <Mail size={16} /> {basics.email}
        </a>

        {basics.website && (
          <a
            href={basics.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-3xl border px-6 py-3 text-sm font-medium hover:bg-slate-50 dark:hover:bg-zinc-900 border-slate-200 dark:border-zinc-700"
          >
            Personal site <ExternalLink size={15} />
          </a>
        )}
      </div>

      <div className="mt-8 flex gap-x-5 text-sm">
        {basics.profiles.github && (
          <a href={basics.profiles.github} target="_blank" rel="me noopener noreferrer" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">GitHub</a>
        )}
        {basics.profiles.linkedin && (
          <a href={basics.profiles.linkedin} target="_blank" rel="me noopener noreferrer" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">LinkedIn</a>
        )}
        {basics.profiles.twitter && (
          <a href={basics.profiles.twitter} target="_blank" rel="me noopener noreferrer" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Twitter</a>
        )}
        {basics.whatsapp && (
          <a href={basics.whatsapp} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">WhatsApp</a>
        )}
        {basics.mobile && (
          <a href={basics.mobile} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Mobile</a>
        )}

      </div>
    </div>
  );
}

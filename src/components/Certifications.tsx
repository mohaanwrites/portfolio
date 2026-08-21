import { Award } from 'lucide-react';
import { Certification } from '../types/resume';

interface CertificationsProps {
  certifications: Certification[];
}

export default function Certifications({ certifications }: CertificationsProps) {
  if (!certifications.length) return null;

  return (
    <div>
      <div className="uppercase tracking-[1.5px] text-xs font-semibold text-blue-600 dark:text-blue-400 mb-3">Credentials</div>
      <h2 className="font-display text-4xl font-semibold tracking-tight mb-8">Certifications</h2>

      <div className="space-y-3">
        {certifications.map((cert, i) => (
          <div key={i} className="flex items-start gap-4 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5">
            <div className="mt-0.5">
              <Award className="text-blue-600 dark:text-blue-400" size={20} />
            </div>
            <div>
              <div className="font-medium">{cert.name}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">
                {cert.issuer} • {cert.date}
              </div>
              {cert.url && (
                <a href={cert.url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline dark:text-blue-400">View credential →</a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

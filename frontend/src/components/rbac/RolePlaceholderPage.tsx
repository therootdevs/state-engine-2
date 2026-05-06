import React from 'react';
import { Card } from '@/components/Card';

interface RolePlaceholderPageProps {
  title: string;
  summary: string;
  bullets: string[];
}

export function RolePlaceholderPage({
  title,
  summary,
  bullets,
}: RolePlaceholderPageProps) {
  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-600">{summary}</p>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900">
          What You Can Do Here
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
          {bullets.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

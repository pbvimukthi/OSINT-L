'use client';

import React from 'react';
import {
  Briefcase,
  ExternalLink,
  FileText,
  Globe,
  Heart,
  Landmark,
  MapPin,
  Sparkles,
  User,
} from 'lucide-react';
import { CV_SECTIONS, type CVFormData, type DynamicEntry } from '@/types/cv';

export interface RecordDetailsProps {
  data: CVFormData;
}

const SECTION_ICONS: Record<string, React.ReactNode> = {
  'personal-identifiers': <User className="h-5 w-5" />,
  'location-contact': <MapPin className="h-5 w-5" />,
  'professional-educational': <Briefcase className="h-5 w-5" />,
  'online-presence': <Globe className="h-5 w-5" />,
  'financial-legal': <Landmark className="h-5 w-5" />,
  'relationships-social': <Heart className="h-5 w-5" />,
  'behavioral-interests': <Sparkles className="h-5 w-5" />,
  'extra-notes': <FileText className="h-5 w-5" />,
};

function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function ValueRenderer({ value }: { value: string }) {
  const trimmed = value.trim();
  if (isSafeHttpUrl(trimmed)) {
    return (
      <a
        href={trimmed}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-brand-ink hover:text-brand underline decoration-brand/40 underline-offset-2 break-all"
      >
        <span>{trimmed}</span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      </a>
    );
  }
  return <span className="text-app-ink break-words">{trimmed}</span>;
}

function DynamicFieldBlock({
  label,
  entries,
}: {
  label: string;
  entries: DynamicEntry[];
}) {
  const values = entries.filter((e) => e.value.trim().length > 0);
  if (values.length === 0) return null;

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-app-secondary">
        {label}
      </h3>
      <ul className="space-y-1.5">
        {values.map((entry) => (
          <li
            key={entry.id}
            className="flex items-start gap-2.5 rounded-xl bg-app-subtle border border-app-border-soft px-3.5 py-2.5 text-sm leading-relaxed"
          >
            <span
              aria-hidden="true"
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand"
            />
            <ValueRenderer value={entry.value} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RecordDetails({ data }: RecordDetailsProps) {
  const personalSingleFields = [
    { label: 'Full Name', value: data.fullName.trim() },
    { label: 'Date of Birth', value: data.dob.trim() },
    { label: 'Age', value: data.age.trim() },
    { label: 'Gender', value: data.gender.trim() },
    { label: 'Nationality', value: data.nationality.trim() },
  ].filter((item) => item.value.length > 0);

  const aliasesNonEmpty = data.aliases.filter((e) => e.value.trim().length > 0);
  const hasPersonalContent =
    personalSingleFields.length > 0 || aliasesNonEmpty.length > 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* 1. Personal Identifiers */}
      <section className="surface-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-3 border-b border-app-border-soft pb-4">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"
          >
            {SECTION_ICONS['personal-identifiers']}
          </span>
          <h2 className="text-base font-semibold text-app-ink">
            Personal Identifiers
          </h2>
        </div>

        {hasPersonalContent ? (
          <div className="space-y-5">
            {personalSingleFields.length > 0 && (
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {personalSingleFields.map((field) => (
                  <div
                    key={field.label}
                    className="rounded-xl bg-app-subtle border border-app-border-soft px-3.5 py-2.5"
                  >
                    <dt className="text-xs font-medium text-app-secondary">
                      {field.label}
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-app-ink break-words">
                      {field.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <DynamicFieldBlock
              label="Aliases / Usernames"
              entries={data.aliases}
            />
          </div>
        ) : (
          <p className="text-sm text-app-placeholder">
            No personal identifiers recorded.
          </p>
        )}
      </section>

      {/* 2–7. Dynamic Information Sections */}
      {CV_SECTIONS.slice(1, 7).map((section) => {
        const hasAnyValue = section.dynamicFields.some((field) =>
          data[field.key].some((entry) => entry.value.trim().length > 0),
        );

        return (
          <section
            key={section.id}
            className="surface-card rounded-2xl p-6 space-y-5"
          >
            <div className="flex items-center gap-3 border-b border-app-border-soft pb-4">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"
              >
                {SECTION_ICONS[section.id]}
              </span>
              <h2 className="text-base font-semibold text-app-ink">
                {section.title}
              </h2>
            </div>

            {hasAnyValue ? (
              <div className="space-y-5">
                {section.dynamicFields.map((field) => (
                  <DynamicFieldBlock
                    key={field.key}
                    label={field.label}
                    entries={data[field.key]}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-app-placeholder">
                No entries recorded in this section.
              </p>
            )}
          </section>
        );
      })}

      {/* 8. Extra Notes */}
      <section className="surface-card rounded-2xl p-6 space-y-4 lg:col-span-2">
        <div className="flex items-center gap-3 border-b border-app-border-soft pb-4">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"
          >
            {SECTION_ICONS['extra-notes']}
          </span>
          <h2 className="text-base font-semibold text-app-ink">Extra Notes</h2>
        </div>

        {data.extraNotes.trim() ? (
          <div className="rounded-xl bg-app-subtle border border-app-border-soft p-4 text-sm leading-relaxed text-app-ink whitespace-pre-wrap break-words">
            {data.extraNotes.trim()}
          </div>
        ) : (
          <p className="text-sm text-app-placeholder">
            No extra notes recorded.
          </p>
        )}
      </section>
    </div>
  );
}

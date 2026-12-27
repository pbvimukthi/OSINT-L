'use client';

import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Calendar,
  Clock,
  Globe2,
  User,
  UserRound,
} from 'lucide-react';
import type { CVRecord } from '@/types/record';
import { formatRecordDate } from '@/lib/utils/validation';

export interface RecordProfileHeaderProps {
  record: CVRecord;
}

export function RecordProfileHeader({ record }: RecordProfileHeaderProps) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!record.profilePhoto) {
      setPhotoUrl(null);
      return;
    }
    const url = URL.createObjectURL(record.profilePhoto);
    setPhotoUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [record.profilePhoto]);

  const { data } = record;
  const fullName = data.fullName.trim();
  const primaryTitle = fullName || record.displayName || 'Unnamed Record';
  const showCustomRecordBadge =
    Boolean(fullName) &&
    record.displayName.trim().toLowerCase() !== fullName.toLowerCase();

  const primaryJob = data.jobs.find((j) => j.value.trim())?.value.trim();
  const primaryAlias = data.aliases.find((a) => a.value.trim())?.value.trim();

  const initials = primaryTitle
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const metaFacts: { label: string; value: string; icon: React.ReactNode }[] =
    [];

  if (data.age.trim()) {
    metaFacts.push({
      label: 'Age',
      value: `${data.age.trim()}`,
      icon: <User className="h-3.5 w-3.5 text-brand" aria-hidden="true" />,
    });
  }
  if (data.gender.trim()) {
    metaFacts.push({
      label: 'Gender',
      value: data.gender.trim(),
      icon: <User className="h-3.5 w-3.5 text-brand" aria-hidden="true" />,
    });
  }
  if (data.nationality.trim()) {
    metaFacts.push({
      label: 'Nationality',
      value: data.nationality.trim(),
      icon: <Globe2 className="h-3.5 w-3.5 text-brand" aria-hidden="true" />,
    });
  }
  if (data.dob.trim()) {
    metaFacts.push({
      label: 'Date of Birth',
      value: data.dob.trim(),
      icon: <Calendar className="h-3.5 w-3.5 text-brand" aria-hidden="true" />,
    });
  }

  return (
    <section className="surface-card rounded-3xl p-6 sm:p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-8">
        {/* LEFT SIDE: Large Rounded-Square Profile Photo */}
        <div className="h-40 w-40 sm:h-48 sm:w-48 shrink-0 overflow-hidden rounded-2xl border border-app-border bg-app-subtle shadow-xs">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt={`${primaryTitle} profile photo`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-brand-soft text-brand-ink">
              {initials ? (
                <span className="text-4xl font-bold tracking-tight">
                  {initials}
                </span>
              ) : (
                <UserRound className="h-14 w-14" aria-hidden="true" />
              )}
            </div>
          )}
        </div>

        {/* RIGHT SIDE: Entered Basic Information Only */}
        <div className="min-w-0 flex-1 space-y-4">
          <div>
            {showCustomRecordBadge && (
              <span className="mb-2 inline-flex items-center rounded-full bg-brand-soft px-3 py-0.5 text-xs font-semibold text-brand-ink">
                Record: {record.displayName}
              </span>
            )}

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-app-ink break-words">
              {primaryTitle}
            </h1>

            {(primaryAlias || primaryJob) && (
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-app-secondary">
                {primaryAlias && (
                  <span className="font-medium text-app-muted-ink">
                    @{primaryAlias.replace(/^@+/, '')}
                  </span>
                )}
                {primaryJob && (
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase
                      className="h-4 w-4 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span>{primaryJob}</span>
                  </span>
                )}
              </div>
            )}
          </div>

          {metaFacts.length > 0 && (
            <dl className="flex flex-wrap gap-2.5">
              {metaFacts.map((fact) => (
                <div
                  key={fact.label}
                  className="inline-flex items-center gap-2 rounded-xl border border-app-border bg-app-subtle px-3.5 py-2 text-sm"
                >
                  {fact.icon}
                  <dt className="text-xs font-medium text-app-secondary">
                    {fact.label}:
                  </dt>
                  <dd className="font-semibold text-app-ink">{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-app-secondary">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Created {formatRecordDate(record.createdAt)}
            </span>
            <span>&middot;</span>
            <span>Updated {formatRecordDate(record.updatedAt)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Briefcase,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Heart,
  Landmark,
  MapPin,
  PencilLine,
  PlusCircle,
  RotateCcw,
  Save,
  Sparkles,
  User,
} from 'lucide-react';
import {
  CV_SECTIONS,
  GENDER_OPTIONS,
  type DynamicFieldKey,
  type GenderOption,
} from '@/types/cv';
import {
  createRecord,
  getRecordById,
  updateRecord,
} from '@/lib/storage/records';
import { generateCVPdf } from '@/lib/pdf/generateCV';
import {
  hasAnyFormContent,
  validateCVForm,
  type FormValidationErrors,
} from '@/lib/utils/validation';
import { useCVDraft } from '@/components/providers/CVDraftContext';
import { useToast } from '@/components/ui/Toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ProfilePhotoUpload } from './ProfilePhotoUpload';
import { FormSection } from './FormSection';
import { DynamicField } from './DynamicField';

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

export function CVForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editParam = searchParams.get('edit');

  const {
    draft,
    hydrated,
    refreshRecordsMeta,
    updateField,
    updateDob,
    updateGender,
    addDynamicItem,
    updateDynamicItem,
    removeDynamicItem,
    setProfilePhoto,
    loadRecordForEditing,
    markAsSavedRecord,
    resetForm,
    hasUnsavedContent,
  } = useCVDraft();

  const { showToast } = useToast();

  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CV_SECTIONS.map((s) => [s.id, true])),
  );

  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmSwitchNewOpen, setConfirmSwitchNewOpen] = useState(false);
  const [loadingEditRecord, setLoadingEditRecord] = useState(false);

  const dobRef = useRef<HTMLInputElement>(null);
  const loadedEditIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hydrated || !editParam) {
      loadedEditIdRef.current = null;
      return;
    }

    if (
      loadedEditIdRef.current === editParam ||
      (draft.editingRecordId === editParam && draft.isDirty)
    ) {
      loadedEditIdRef.current = editParam;
      return;
    }

    let cancelled = false;
    setLoadingEditRecord(true);

    getRecordById(editParam)
      .then((record) => {
        if (cancelled) return;
        if (!record) {
          showToast({
            tone: 'error',
            title: 'Record not found',
            description:
              'The record you tried to edit no longer exists in local storage.',
          });
          router.replace('/');
          return;
        }
        loadedEditIdRef.current = record.id;
        loadRecordForEditing(record);
      })
      .catch(() => {
        if (!cancelled) {
          showToast({
            tone: 'error',
            title: 'Could not load record',
            description: 'Unable to read the selected record from IndexedDB.',
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingEditRecord(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    hydrated,
    editParam,
    draft.editingRecordId,
    draft.isDirty,
    loadRecordForEditing,
    router,
    showToast,
  ]);

  const { data } = draft;

  const sectionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    counts['personal-identifiers'] =
      (data.fullName.trim() ? 1 : 0) +
      (data.dob.trim() ? 1 : 0) +
      (data.gender.trim() ? 1 : 0) +
      (data.nationality.trim() ? 1 : 0) +
      data.aliases.filter((e) => e.value.trim()).length;

    for (const section of CV_SECTIONS) {
      if (section.id === 'personal-identifiers') continue;
      if (section.id === 'extra-notes') {
        counts[section.id] = data.extraNotes.trim() ? 1 : 0;
        continue;
      }
      counts[section.id] = section.dynamicFields.reduce(
        (sum, f) => sum + data[f.key].filter((e) => e.value.trim()).length,
        0,
      );
    }
    return counts;
  }, [data]);

  const allExpanded = useMemo(
    () => CV_SECTIONS.every((s) => openSections[s.id]),
    [openSections],
  );

  const toggleAllSections = () => {
    const target = !allExpanded;
    setOpenSections(Object.fromEntries(CV_SECTIONS.map((s) => [s.id, target])));
  };

  const toggleSection = (sectionId: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const jumpToSection = (sectionId: string) => {
    setOpenSections((prev) => ({ ...prev, [sectionId]: true }));
    requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleSaveRecord = async (event?: React.FormEvent) => {
    event?.preventDefault();
    const validationErrors = validateCVForm(data);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setOpenSections((prev) => ({ ...prev, 'personal-identifiers': true }));
      showToast({
        tone: 'error',
        title: 'Please check your input',
        description:
          validationErrors.dob ?? 'Fix highlighted fields before saving.',
      });
      requestAnimationFrame(() => dobRef.current?.focus());
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        data,
        profilePhoto: draft.profilePhoto,
        profilePhotoMeta: draft.profilePhotoMeta,
      };

      if (draft.editingRecordId) {
        const updated = await updateRecord(draft.editingRecordId, payload);
        markAsSavedRecord(updated);
        await refreshRecordsMeta();
        showToast({
          tone: 'success',
          title: 'Record updated',
          description: `"${updated.displayName}" has been updated locally.`,
        });
      } else {
        const created = await createRecord(payload);
        markAsSavedRecord(created);
        await refreshRecordsMeta();
        showToast({
          tone: 'success',
          title: 'Record saved',
          description: `"${created.displayName}" was saved to your local Records directory.`,
        });
      }
    } catch (err) {
      showToast({
        tone: 'error',
        title: 'Failed to save record',
        description:
          err instanceof Error
            ? err.message
            : 'An unexpected IndexedDB error occurred.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleGeneratePdf = async () => {
    const validationErrors = validateCVForm(data);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setOpenSections((prev) => ({ ...prev, 'personal-identifiers': true }));
      showToast({
        tone: 'error',
        title: 'Please check your input',
        description:
          validationErrors.dob ?? 'Fix highlighted fields before generating PDF.',
      });
      requestAnimationFrame(() => dobRef.current?.focus());
      return;
    }

    setIsGeneratingPdf(true);
    try {
      const fileName = await generateCVPdf({
        data,
        profilePhoto: draft.profilePhoto,
      });
      showToast({
        tone: 'success',
        title: 'PDF generated',
        description: `Downloaded ${fileName}.`,
      });
    } catch (err) {
      showToast({
        tone: 'error',
        title: 'PDF generation failed',
        description:
          err instanceof Error
            ? err.message
            : 'Could not generate the CV PDF.',
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleConfirmClear = async () => {
    setConfirmClearOpen(false);
    setErrors({});
    loadedEditIdRef.current = null;
    await resetForm();
    if (editParam) {
      router.replace('/');
    }
    showToast({
      tone: 'info',
      title: 'Form cleared',
      description: 'Ready to create a new CV profile.',
    });
  };

  const handleSwitchToNew = async () => {
    setConfirmSwitchNewOpen(false);
    setErrors({});
    loadedEditIdRef.current = null;
    await resetForm();
    if (editParam) {
      router.replace('/');
    }
    showToast({
      tone: 'info',
      title: 'Switched to new CV',
      description: 'Previous saved record was left unchanged.',
    });
  };

  const handleRequestNewCv = () => {
    if (hasUnsavedContent) {
      setConfirmSwitchNewOpen(true);
    } else {
      handleSwitchToNew();
    }
  };

  const formHasContent = hasAnyFormContent(data, Boolean(draft.profilePhoto));

  const renderDynamicField = (key: DynamicFieldKey, sectionId: string) => {
    const section = CV_SECTIONS.find((s) => s.id === sectionId);
    const config = section?.dynamicFields.find((f) => f.key === key);
    if (!config) return null;

    return (
      <DynamicField
        key={config.key}
        config={config}
        entries={data[config.key]}
        onAdd={() => addDynamicItem(config.key)}
        onUpdate={(entryId, value) => updateDynamicItem(config.key, entryId, value)}
        onRemove={(entryId) => removeDynamicItem(config.key, entryId)}
      />
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Intro & Quick Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-app-ink">
            {draft.editingRecordId ? 'Edit CV Record' : 'Create CV'}
          </h1>
          <p className="mt-1 text-sm text-app-secondary">
            Fill in any sections you need. Save locally as a record or export
            directly to PDF at any time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hydrated && hasUnsavedContent && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-ink">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-brand"
              />
              Draft saved locally
            </span>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={toggleAllSections}
            aria-expanded={allExpanded}
            leftIcon={
              allExpanded ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )
            }
          >
            {allExpanded ? 'Collapse All' : 'Expand All'}
          </Button>

          {formHasContent && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmClearOpen(true)}
              leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            >
              Clear Form
            </Button>
          )}
        </div>
      </div>

      {/* Editing Mode Banner */}
      {draft.editingRecordId && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-2xl border border-brand-soft-border bg-brand-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-app-surface text-brand border border-brand-soft-border"
            >
              <PencilLine className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-app-ink truncate">
                Editing saved record: {draft.editingDisplayName ?? 'Record'}
              </p>
              <p className="text-xs text-app-secondary">
                Saving will update this existing record without creating a
                duplicate.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href={`/records/${encodeURIComponent(draft.editingRecordId)}`}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-app-border bg-app-surface px-3 py-1.5 text-xs font-medium text-app-ink hover:bg-app-subtle transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              View Profile
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRequestNewCv}
              leftIcon={<PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />}
              className="text-xs"
            >
              New CV
            </Button>
          </div>
        </div>
      )}

      {/* Smooth Section Jump Navigation */}
      <nav aria-label="Form sections" className="overflow-x-auto pb-1 -mx-1 px-1">
        <ul className="flex items-center gap-2 min-w-max">
          {CV_SECTIONS.map((section) => {
            const count = sectionCounts[section.id] ?? 0;
            return (
              <li key={section.id}>
                <button
                  type="button"
                  onClick={() => jumpToSection(section.id)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-app-border bg-app-surface px-3.5 py-1.5 text-xs font-medium text-app-muted-ink hover:border-brand/40 hover:bg-brand-soft hover:text-brand-ink transition-colors cursor-pointer"
                >
                  <span>{section.title}</span>
                  {count > 0 && (
                    <span className="rounded-full bg-brand-soft px-1.5 py-0.2 text-[11px] font-semibold text-brand-ink tabular-nums">
                      {count}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {loadingEditRecord ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-app-secondary">
          Loading saved record...
        </div>
      ) : (
        <form onSubmit={handleSaveRecord} noValidate className="space-y-5">
          {/* Profile Photo */}
          <ProfilePhotoUpload
            photo={draft.profilePhoto}
            photoMeta={draft.profilePhotoMeta}
            onChange={setProfilePhoto}
          />

          {/* Section 1: Personal Identifiers */}
          <FormSection
            id="personal-identifiers"
            title="Personal Identifiers"
            description="Core identity details, aliases, birth date, and nationality."
            icon={SECTION_ICONS['personal-identifiers']}
            isOpen={openSections['personal-identifiers']}
            onToggle={() => toggleSection('personal-identifiers')}
            filledCount={sectionCounts['personal-identifiers']}
          >
            <div className="space-y-5">
              {/* Full Name */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="fullName"
                  className="text-sm font-medium text-app-ink"
                >
                  Full Name
                </label>
                <Input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="First Last"
                  value={data.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                />
              </div>

              {/* Aliases / Usernames */}
              {renderDynamicField('aliases', 'personal-identifiers')}

              {/* Date of Birth, Age, Gender, Nationality */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="dob"
                    className="text-sm font-medium text-app-ink"
                  >
                    Date of Birth
                  </label>
                  <Input
                    ref={dobRef}
                    id="dob"
                    name="dob"
                    type="date"
                    autoComplete="bday"
                    value={data.dob}
                    error={errors.dob}
                    aria-describedby={errors.dob ? 'dob-error' : undefined}
                    onChange={(e) => {
                      updateDob(e.target.value);
                      if (errors.dob) {
                        setErrors((prev) => ({ ...prev, dob: undefined }));
                      }
                    }}
                  />
                  {errors.dob && (
                    <p
                      id="dob-error"
                      role="alert"
                      className="text-xs font-medium text-danger-ink"
                    >
                      {errors.dob}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="age"
                    className="text-sm font-medium text-app-ink"
                  >
                    Age
                  </label>
                  <Input
                    id="age"
                    name="age"
                    type="number"
                    min={0}
                    readOnly
                    value={data.age}
                    placeholder="Auto-calculated from Date of Birth"
                    aria-describedby="age-hint"
                  />
                  <span id="age-hint" className="text-xs text-app-secondary">
                    Automatically calculated from Date of Birth.
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="gender"
                    className="text-sm font-medium text-app-ink"
                  >
                    Gender
                  </label>
                  <Select
                    id="gender"
                    name="gender"
                    value={data.gender}
                    onChange={(e) =>
                      updateGender(e.target.value as GenderOption)
                    }
                  >
                    {GENDER_OPTIONS.map((option) => (
                      <option key={option.label} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="nationality"
                    className="text-sm font-medium text-app-ink"
                  >
                    Nationality
                  </label>
                  <Input
                    id="nationality"
                    name="nationality"
                    type="text"
                    autoComplete="country-name"
                    placeholder="Country"
                    value={data.nationality}
                    onChange={(e) => updateField('nationality', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </FormSection>

          {/* Sections 2–7: Dynamic sections in exact original order */}
          {CV_SECTIONS.slice(1, 7).map((section) => (
            <FormSection
              key={section.id}
              id={section.id}
              title={section.title}
              description={section.description}
              icon={SECTION_ICONS[section.id]}
              isOpen={openSections[section.id]}
              onToggle={() => toggleSection(section.id)}
              filledCount={sectionCounts[section.id]}
            >
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {section.dynamicFields.map((field) =>
                  renderDynamicField(field.key, section.id),
                )}
              </div>
            </FormSection>
          ))}

          {/* Section 8: Extra Notes */}
          <FormSection
            id="extra-notes"
            title="Extra Notes"
            description="Any additional observations, context, or freeform documentation."
            icon={SECTION_ICONS['extra-notes']}
            isOpen={openSections['extra-notes']}
            onToggle={() => toggleSection('extra-notes')}
            filledCount={sectionCounts['extra-notes']}
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="extraNotes"
                className="text-sm font-medium text-app-ink"
              >
                Extra Notes
              </label>
              <Textarea
                id="extraNotes"
                name="extraNotes"
                rows={5}
                placeholder="Add any extra notes here..."
                value={data.extraNotes}
                onChange={(e) => updateField('extraNotes', e.target.value)}
              />
            </div>
          </FormSection>

          {/* Main Form Action Bar */}
          <div className="surface-card rounded-2xl p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-app-secondary">
                <p className="font-medium text-app-ink">
                  {draft.editingRecordId
                    ? 'Ready to update this record or export its PDF?'
                    : 'Ready to save or export your CV?'}
                </p>
                <p className="mt-0.5 text-xs">
                  Generate PDF works directly from the current form without
                  requiring you to save first.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={isSaving}
                  leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
                >
                  Save Record
                </Button>

                <Button
                  type="button"
                  variant="contrast"
                  size="lg"
                  loading={isGeneratingPdf}
                  onClick={handleGeneratePdf}
                  leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
                >
                  Generate PDF
                </Button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Confirmation dialogs */}
      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear this form?"
        description="All unsaved entries and the selected profile photo in this form will be cleared. Previously saved records in your Records directory will not be affected."
        confirmLabel="Clear Form"
        cancelLabel="Keep Editing"
        destructive
        onConfirm={handleConfirmClear}
        onCancel={() => setConfirmClearOpen(false)}
      />

      <ConfirmDialog
        open={confirmSwitchNewOpen}
        title="Discard unsaved changes?"
        description="You have unsaved edits for this record. Switching to a new CV will discard those unsaved changes while leaving the previously saved record intact."
        confirmLabel="Start New CV"
        cancelLabel="Stay Here"
        destructive
        onConfirm={handleSwitchToNew}
        onCancel={() => setConfirmSwitchNewOpen(false)}
      />
    </div>
  );
}

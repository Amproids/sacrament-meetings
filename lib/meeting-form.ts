import type { MeetingType, SacramentMeeting, SpeakerItem } from './types';
import { MEETING_TYPE_LABELS } from './labels';

/*
  The admin meeting form, as plain strings (what the <input>s hold).
  Used to fill the form, and sent back with errors so a failed submit
  keeps what the user typed.
*/
export interface MeetingFormValues {
  date: string;
  meetingType: MeetingType;
  presiding: string;
  conducting: string;
  announcements: string; // one per line
  openingHymnNumber: string;
  openingHymnTitle: string;
  openingPrayer: string;
  wardBusiness: string; // one per line
  stakeBusiness: boolean;
  sacramentHymnNumber: string;
  sacramentHymnTitle: string;
  speakers: SpeakerItem[];
  closingHymnNumber: string;
  closingHymnTitle: string;
  closingPrayer: string;
}

/** Field name → its error messages (from Zod's flattenError). */
export type MeetingFormErrors = Partial<Record<keyof MeetingFormValues, string[]>>;

export interface MeetingFormState {
  values: MeetingFormValues;
  errors: MeetingFormErrors;
  /** A message for the whole form, e.g. when saving fails. */
  message?: string;
  /** Bumped on every failed submit so the form re-mounts with `values`. */
  attempt: number;
}

export function toFormValues(meeting?: SacramentMeeting): MeetingFormValues {
  return {
    date: meeting?.date ?? '',
    meetingType: meeting?.meetingType ?? 'regular',
    presiding: meeting?.presiding ?? '',
    conducting: meeting?.conducting ?? '',
    announcements: (meeting?.announcements ?? []).join('\n'),
    openingHymnNumber: meeting ? String(meeting.openingHymn.number) : '',
    openingHymnTitle: meeting?.openingHymn.title ?? '',
    openingPrayer: meeting?.openingPrayer ?? '',
    wardBusiness: (meeting?.wardBusiness ?? []).map((w) => w.description).join('\n'),
    stakeBusiness: meeting?.stakeBusiness ?? false,
    sacramentHymnNumber: meeting?.sacramentHymn ? String(meeting.sacramentHymn.number) : '',
    sacramentHymnTitle: meeting?.sacramentHymn?.title ?? '',
    speakers: meeting?.speakers ?? [],
    closingHymnNumber: meeting ? String(meeting.closingHymn.number) : '',
    closingHymnTitle: meeting?.closingHymn.title ?? '',
    closingPrayer: meeting?.closingPrayer ?? '',
  };
}

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value.trim() : '';
}

function isMeetingType(value: string): value is MeetingType {
  return Object.hasOwn(MEETING_TYPE_LABELS, value);
}

export function readMeetingForm(formData: FormData): MeetingFormValues {
  // Speaker rows arrive as repeated fields, one entry per row, in order.
  const names = formData.getAll('speakerName').map((v) => String(v).trim());
  const topics = formData.getAll('speakerTopic').map((v) => String(v).trim());
  const types = formData.getAll('speakerType').map(String);
  const speakers: SpeakerItem[] = names.map((name, i) => ({
    name,
    topic: topics[i] ?? '',
    type: types[i] === 'musical-number' ? 'musical-number' : 'speaker',
  }));

  const meetingType = text(formData, 'meetingType');

  return {
    date: text(formData, 'date'),
    meetingType: isMeetingType(meetingType) ? meetingType : 'regular',
    presiding: text(formData, 'presiding'),
    conducting: text(formData, 'conducting'),
    announcements: text(formData, 'announcements'),
    openingHymnNumber: text(formData, 'openingHymnNumber'),
    openingHymnTitle: text(formData, 'openingHymnTitle'),
    openingPrayer: text(formData, 'openingPrayer'),
    wardBusiness: text(formData, 'wardBusiness'),
    stakeBusiness: formData.get('stakeBusiness') === 'on',
    sacramentHymnNumber: text(formData, 'sacramentHymnNumber'),
    sacramentHymnTitle: text(formData, 'sacramentHymnTitle'),
    // Drop rows left completely blank (e.g. an extra "Add" click).
    speakers: speakers.filter((s) => s.name || s.topic),
    closingHymnNumber: text(formData, 'closingHymnNumber'),
    closingHymnTitle: text(formData, 'closingHymnTitle'),
    closingPrayer: text(formData, 'closingPrayer'),
  };
}

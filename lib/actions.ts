'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { auth } from '@/auth';
import { isValidISODate } from './dates';
import { isSacramentMeeting, MEETING_TYPE_LABELS } from './labels';
import { readMeetingForm, type MeetingFormState } from './meeting-form';
import {
  createMeeting as insertMeeting,
  deleteMeeting as removeMeeting,
  updateMeeting as saveMeeting,
  type MeetingInput,
} from './meetings-db';
import type { MeetingType } from './types';

/*
  Server Actions for the admin meeting forms. They run on the server when a
  form is submitted.
*/

// Server Actions can be called with a direct POST, so each one checks for a
// signed-in bishopric member here instead of trusting the page that sent it.
async function requireSignedIn() {
  const session = await auth();
  if (!session?.user) {
    throw new Error('You must be signed in to change meetings.');
  }
}

const MEETING_TYPES = Object.keys(MEETING_TYPE_LABELS) as [MeetingType, ...MeetingType[]];

/** Hymn numbers are whole numbers; the hymnbook has a few hundred. */
const hymnNumber = z
  .string()
  .refine((value) => /^\d{1,4}$/.test(value) && Number(value) > 0, 'Enter a hymn number.');

const required = (label: string) => z.string().min(1, `${label} is required.`);

/** Checks the form values (all strings, as read from FormData) before saving. */
const MeetingFormSchema = z
  .object({
    date: z.string().refine(isValidISODate, 'Enter a valid date.'),
    meetingType: z.enum(MEETING_TYPES),
    presiding: required('Presiding'),
    conducting: required('Conducting'),
    announcements: z.string(),
    openingHymnNumber: hymnNumber,
    openingHymnTitle: required('Opening hymn title'),
    openingPrayer: required('Opening prayer'),
    wardBusiness: z.string(),
    stakeBusiness: z.boolean(),
    sacramentHymnNumber: z.string(),
    sacramentHymnTitle: z.string(),
    speakers: z.array(
      z.object({
        name: z.string(),
        topic: z.string(),
        type: z.enum(['speaker', 'musical-number']),
      }),
    ),
    closingHymnNumber: hymnNumber,
    closingHymnTitle: required('Closing hymn title'),
    closingPrayer: required('Closing prayer'),
  })
  .superRefine((values, ctx) => {
    // Sacrament meetings need a sacrament hymn; conferences have none.
    const hasSacramentHymn = Boolean(values.sacramentHymnNumber || values.sacramentHymnTitle);
    if (isSacramentMeeting(values.meetingType) || hasSacramentHymn) {
      if (!hymnNumber.safeParse(values.sacramentHymnNumber).success) {
        ctx.addIssue({ code: 'custom', path: ['sacramentHymnNumber'], message: 'Enter a hymn number.' });
      }
      if (!values.sacramentHymnTitle) {
        ctx.addIssue({ code: 'custom', path: ['sacramentHymnTitle'], message: 'Sacrament hymn title is required.' });
      }
    }
    if (values.speakers.some((s) => !s.name)) {
      ctx.addIssue({
        code: 'custom',
        path: ['speakers'],
        message: 'Each speaker or musical number needs a name.',
      });
    }
  });

type MeetingFormData = z.infer<typeof MeetingFormSchema>;

function lines(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Turns validated form values into the shape the database functions take. */
function toMeetingInput(data: MeetingFormData): MeetingInput {
  return {
    date: data.date,
    meetingType: data.meetingType,
    presiding: data.presiding,
    conducting: data.conducting,
    announcements: lines(data.announcements),
    openingHymn: { number: Number(data.openingHymnNumber), title: data.openingHymnTitle },
    openingPrayer: data.openingPrayer,
    wardBusiness: lines(data.wardBusiness).map((description) => ({ description })),
    stakeBusiness: data.stakeBusiness,
    sacramentHymn:
      data.sacramentHymnNumber && data.sacramentHymnTitle
        ? { number: Number(data.sacramentHymnNumber), title: data.sacramentHymnTitle }
        : undefined,
    speakers: data.speakers,
    closingHymn: { number: Number(data.closingHymnNumber), title: data.closingHymnTitle },
    closingPrayer: data.closingPrayer,
  };
}

/** After any change, refresh every page that shows meetings. */
function refreshMeetingPages() {
  revalidatePath('/meetings');
  revalidatePath('/admin/meetings');
  revalidatePath('/', 'layout');
}

async function save(
  prevState: MeetingFormState,
  formData: FormData,
  write: (input: MeetingInput) => Promise<unknown>,
): Promise<MeetingFormState> {
  await requireSignedIn();
  const values = readMeetingForm(formData);
  const parsed = MeetingFormSchema.safeParse(values);

  // Bad input: send the field errors back to the form instead of throwing.
  if (!parsed.success) {
    return {
      values,
      errors: z.flattenError(parsed.error).fieldErrors,
      message: 'Please fix the highlighted fields.',
      attempt: prevState.attempt + 1,
    };
  }

  try {
    await write(toMeetingInput(parsed.data));
  } catch (error) {
    console.error('Saving meeting failed:', error);
    return {
      values,
      errors: {},
      message: 'The meeting could not be saved. Please try again.',
      attempt: prevState.attempt + 1,
    };
  }

  // redirect() works by throwing, so it must stay outside the try/catch.
  refreshMeetingPages();
  redirect('/admin/meetings');
}

export async function createMeeting(
  prevState: MeetingFormState,
  formData: FormData,
): Promise<MeetingFormState> {
  return save(prevState, formData, insertMeeting);
}

/** Bound to a meeting id in the edit page: updateMeeting.bind(null, id). */
export async function updateMeeting(
  id: number,
  prevState: MeetingFormState,
  formData: FormData,
): Promise<MeetingFormState> {
  return save(prevState, formData, async (input) => {
    if (!(await saveMeeting(id, input))) {
      throw new Error(`No meeting with id ${id}`);
    }
  });
}

/** Bound to a meeting id in the list and edit pages. */
export async function deleteMeeting(id: number): Promise<void> {
  await requireSignedIn();
  try {
    await removeMeeting(id);
  } catch (error) {
    console.error('Deleting meeting failed:', error);
    // Caught by the nearest error.tsx.
    throw new Error('The meeting could not be deleted. Please try again.');
  }
  refreshMeetingPages();
  redirect('/admin/meetings');
}

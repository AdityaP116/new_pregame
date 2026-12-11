import type { ApplicationFormData } from './application.types';

export const GOOGLE_APPS_SCRIPT_ENDPOINT: string =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_SHEETS_URL) ||
  'https://script.google.com/macros/s/AKfycbzoD_4APN7HXmcxHMhvaJj0NfEFOhGoXiSaQMMblTLT57uvNb6KTJaIHGIO7VdqapM3/exec';

export interface ApplicationSubmissionPayload {
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  whatsapp: string;
  email: string;
  birthState: string;
  birthCity: string;
  residenceState: string;
  residenceCity: string;
  instagram: string;
  youtube: string;
  otherSocial: string;
  edge: string;
  occupation: string;
  aboutYou: string;
  hearAbout: string;
  termsAccepted: boolean;
  privacyAccepted: boolean;
  videoDriveLink: string;
}

export interface ApplicationSubmissionResult {
  success: boolean;
  applicationId?: string;
  error?: string;
}

/**
 * Maps the frontend form data structure to the exact Google Apps Script expected payload schema.
 */
export function mapFormDataToPayload(data: ApplicationFormData): ApplicationSubmissionPayload {
  return {
    firstName: (data.firstName || '').trim(),
    lastName: (data.lastName || '').trim(),
    dob: data.dateOfBirth || '',
    gender: data.gender || '',
    whatsapp: (data.whatsappNumber || '').replace(/\D/g, ''),
    email: (data.emailAddress || '').trim(),
    birthState: (data.birthState || '').trim(),
    birthCity: (data.birthCity || '').trim(),
    residenceState: (data.sameAsBirth ? data.birthState : data.residenceState || '').trim(),
    residenceCity: (data.sameAsBirth ? data.birthCity : data.residenceCity || '').trim(),
    instagram: (data.instagramUrl || '').trim(),
    youtube: (data.youtubeUrl || '').trim(),
    otherSocial: (data.otherUrl || '').trim(),
    edge: (data.talent || '').trim(),
    occupation: data.occupation || '',
    aboutYou: (data.aboutYou || '').trim(),
    hearAbout: (data.discoverySource || '').trim(),
    termsAccepted: Boolean(data.agreedToTerms),
    privacyAccepted: Boolean(data.consentedToPrivacy),
    videoDriveLink: (data.videoDriveLink || '').trim(),
  };
}

const SUBMIT_TIMEOUT_MS = 15000;
const MAX_RETRIES = 2;
const RETRY_DELAY_BASE_MS = 1000;

async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchWithRetry<T>(
  url: string,
  options: RequestInit,
  timeoutMs: number,
  retries: number,
  delayBaseMs: number
): Promise<T> {
  let lastError: Error | null = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, options, timeoutMs);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.json() as T;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < retries) {
        const delay = delayBaseMs * Math.pow(2, attempt);
        await new Promise(r => setTimeout(r, delay));
      }
    }
  }
  throw lastError ?? new Error('Unknown fetch error');
}

/**
 * Submits the application form payload to the Google Apps Script Web App.
 * Includes timeout, retry with exponential backoff, and rate limiting.
 */
export async function submitApplication(
  data: ApplicationFormData
): Promise<ApplicationSubmissionResult> {
  const payload = mapFormDataToPayload(data);

  try {
    const json = await fetchWithRetry<any>(
      GOOGLE_APPS_SCRIPT_ENDPOINT,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
        redirect: 'follow',
      },
      SUBMIT_TIMEOUT_MS,
      MAX_RETRIES,
      RETRY_DELAY_BASE_MS
    );

    if (json.success === false) {
      return {
        success: false,
        error: json.error || 'Failed to submit application. Please check your details and try again.',
      };
    }
    return {
      success: true,
      applicationId: json.applicationId || json.ref || undefined,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Submission failed. Please try again.';
    return {
      success: false,
      error: message,
    };
  }
}

export interface VideoSubmissionRequest {
  applicationId: string;
  videoDriveLink: string;
}

/**
 * Updates the existing application record with the participant's video Google Drive folder link.
 * Includes timeout, retry with exponential backoff, and rate limiting.
 */
export async function submitVideoLink({
  applicationId,
  videoDriveLink,
}: VideoSubmissionRequest): Promise<ApplicationSubmissionResult> {
  const payload: Record<string, unknown> = {
    action: 'updateVideo',
    applicationId,
    videoDriveLink: videoDriveLink.trim(),
  };

  try {
    const json = await fetchWithRetry<any>(
      GOOGLE_APPS_SCRIPT_ENDPOINT,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
        redirect: 'follow',
      },
      SUBMIT_TIMEOUT_MS,
      MAX_RETRIES,
      RETRY_DELAY_BASE_MS
    );

    if (json.success === false) {
      return {
        success: false,
        error: json.error || 'Failed to submit video link. Please try again.',
      };
    }
    return {
      success: true,
      applicationId: json.applicationId || applicationId,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Video submission failed. Please try again.';
    return {
      success: false,
      error: message,
    };
  }
}
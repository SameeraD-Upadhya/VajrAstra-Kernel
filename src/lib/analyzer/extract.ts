export interface ExtractedEntities {
  urls: string[];
  emails: string[];
  phones: string[];
  upiIds: string[];
  amounts: string[];
  otpCodes: string[];
  remoteApps: string[];
}

const URL_REGEX =
  /\b(?:https?:\/\/|www\.)[^\s<>"')]+|\b(?:[a-z0-9-]+\.)+(?:com|in|org|net|co\.in|xyz|top|click|live|icu|shop|vip|cfd|sbs|ly|me|io|app|apk|link|info|biz|online|site|store|cc|tk|ml|ga|cf)(?:\/[^\s<>"')]*)?/gi;

const EMAIL_REGEX = /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g;

const PHONE_REGEX = /(?:\+91[\s-]?|0)?\b[6-9]\d{9}\b/g;

// UPI IDs look like name@bank (no dot after @, unlike emails)
const UPI_REGEX = /\b[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}\b/g;

const AMOUNT_REGEX =
  /(?:₹|Rs\.?|INR)\s*[\d,]+(?:\.\d{1,2})?|\b[\d,]+(?:\.\d{1,2})?\s*(?:INR|Rs\.?)\b/gi;

const OTP_CONTEXT_REGEX =
  /(?:otp|code|pin|verification|passcode|cvv)[^\d\n]{0,20}\b(\d{4,8})\b|\b(\d{4,8})\b[^\d\n]{0,20}(?:is your otp|otp|verification code)/gi;

const REMOTE_APP_REGEX =
  /\b(?:AnyDesk|TeamViewer|QuickSupport|RustDesk|AeroAdmin|Supremo)\b|\b[^\s/\\]+\.apk\b/gi;

function unique(items: string[]): string[] {
  return Array.from(new Set(items));
}

export function extractEntities(text: string): ExtractedEntities {
  const emails = unique(text.match(EMAIL_REGEX) ?? []);
  const emailSet = new Set(emails.map((e) => e.toLowerCase()));

  const rawUrls = text.match(URL_REGEX) ?? [];
  const urls = unique(
    rawUrls
      .map((u) => u.replace(/[.,;:!?)]+$/, ""))
      .filter((u) => !emailSet.has(u.toLowerCase()))
  );

  const phones = unique((text.match(PHONE_REGEX) ?? []).map((p) => p.trim()));

  const upiCandidates = text.match(UPI_REGEX) ?? [];
  const upiIds = unique(
    upiCandidates.filter((u) => !emailSet.has(u.toLowerCase()))
  );

  const amounts = unique((text.match(AMOUNT_REGEX) ?? []).map((a) => a.trim()));

  const otpCodes: string[] = [];
  let match: RegExpExecArray | null;
  const otpRe = new RegExp(OTP_CONTEXT_REGEX.source, "gi");
  while ((match = otpRe.exec(text)) !== null) {
    const code = match[1] ?? match[2];
    if (code) otpCodes.push(code);
  }

  const remoteApps = unique(text.match(REMOTE_APP_REGEX) ?? []);

  return {
    urls,
    emails,
    phones,
    upiIds,
    amounts,
    otpCodes: unique(otpCodes),
    remoteApps,
  };
}

export function redactPII(text: string): string {
  let out = text;
  // Mask emails first so domain/user parts aren't partially matched
  out = out.replace(EMAIL_REGEX, "[EMAIL]");
  // Mask 12-16 digit card/Aadhaar/account numbers (with optional spaces or dashes)
  out = out.replace(/\b(?:\d[ -]?){12,16}\b/g, "[ID/CARD]");
  // Mask 10-digit Indian phone numbers
  out = out.replace(PHONE_REGEX, "[PHONE]");
  // Mask explicit OTP digits near OTP/PIN/CVV/code keywords
  out = out.replace(
    /((?:otp|code|pin|verification|passcode|cvv)[^\d\n]{0,20})\b\d{4,8}\b/gi,
    "$1[OTP]"
  );
  out = out.replace(
    /\b\d{4,8}\b([^\d\n]{0,20}(?:is your otp|otp|verification code))/gi,
    "[OTP]$1"
  );
  return out;
}

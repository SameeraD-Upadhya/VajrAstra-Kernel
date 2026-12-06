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
  /\b(?:https?:\/\/|www\.)[^\s<>"')]+|\b(?:[a-z0-9-]+\.)+(?:gov\.in|edu\.in|nic\.in|org\.in|co\.in|sbi|com|in|org|net|xyz|top|click|live|icu|shop|vip|cfd|sbs|ly|me|io|app|link|info|biz|online|site|store|cc|tk|ml|ga|cf)(?:\/[^\s<>"')]*)?/gi;

const EMAIL_REGEX = /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g;

const PHONE_REGEX =
  /(?:\+91[\s-]?|0)?\b[6-9]\d{4}[\s-]?\d{5}\b/g;

const UPI_REGEX =
  /\b[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}(?![a-zA-Z0-9.-]*\.[a-zA-Z]{2,})\b/g;

const PAN_REGEX = /\b[A-Z]{5}\d{4}[A-Z]\b/g;

const ID_CARD_REGEX = /(?<!\d)\d(?:[ -]?\d){11,15}(?!\d)/g;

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
  // Extract URLs first so http://user@host is not mistaken for an email
  const rawUrls = text.match(URL_REGEX) ?? [];
  const urls = unique(
    rawUrls
      .map((u) => u.replace(/[.,;:!?)]+$/, ""))
      .filter((u) => !/\.apk$/i.test(u))
  );

  let textWithoutUrls = text;
  for (const u of urls) {
    textWithoutUrls = textWithoutUrls.replace(u, " ");
  }

  const emails = unique(textWithoutUrls.match(EMAIL_REGEX) ?? []);
  const textWithoutEmails = textWithoutUrls.replace(EMAIL_REGEX, " ");

  const phones = unique((text.match(PHONE_REGEX) ?? []).map((p) => p.trim()));

  const upiIds = unique(textWithoutEmails.match(UPI_REGEX) ?? []);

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
  // 1. Emails -> [EMAIL]
  out = out.replace(EMAIL_REGEX, "[EMAIL]");
  // 2. UPI IDs -> [UPI_ID]
  out = out.replace(UPI_REGEX, "[UPI_ID]");
  // 3. PAN -> [PAN]
  out = out.replace(PAN_REGEX, "[PAN]");
  // 4. Phones -> [PHONE] (must run BEFORE 12-16 digit card/ID regex)
  out = out.replace(PHONE_REGEX, "[PHONE]");
  // 5. 12-16 digit ID/Card -> [ID/CARD]
  out = out.replace(ID_CARD_REGEX, "[ID/CARD]");
  // 6. OTP/PIN/CVV digits -> [OTP]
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

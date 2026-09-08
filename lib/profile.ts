export type Profile = {
  id: string;
  username: string;
  login_email: string;
  contact_email: string;
  email_subject: string;
  email_message: string;
  created_at: string;
  complete: boolean;
};
export type ProfileRow = {
  id: string;
  username: string;
  contact_email: string | null;
  email_subject: string | null;
  email_message: string | null;
  created_at: string;
};
export const blankProfile: Profile = {
  id: "",
  username: "",
  login_email: "",
  contact_email: "",
  email_subject: "So good to meet you!",
  email_message:
    "Hey!\n\nIt was lovely meeting you. Let's keep the conversation going!\n\nTalk soon,\n[Your name]",
  created_at: "",
  complete: false,
};
export function fromRow(row: ProfileRow, email: string): Profile {
  return {
    ...row,
    login_email: email,
    contact_email: row.contact_email || "",
    email_subject: row.email_subject || "",
    email_message: row.email_message || "",
    complete: Boolean(
      row.contact_email &&
      row.email_subject?.trim() &&
      row.email_message?.trim(),
    ),
  };
}
export function draftFor(profile: Profile): Profile {
  return {
    ...profile,
    contact_email: profile.contact_email || profile.login_email,
    email_subject: profile.email_subject || blankProfile.email_subject,
    email_message: profile.email_message || blankProfile.email_message,
  };
}
export function mailto(
  p: Pick<Profile, "contact_email" | "email_subject" | "email_message">,
) {
  return `mailto:${encodeURIComponent(p.contact_email).replace(/%40/g, "@")}?subject=${encodeURIComponent(p.email_subject)}&body=${encodeURIComponent(p.email_message)}`;
}
export const validEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) &&
  value.length <= 254 &&
  !/[\r\n]/.test(value);
export function validateProfile(p: Profile) {
  if (!validEmail(p.contact_email))
    throw new Error("Enter a valid contact email.");
  if (p.email_subject.length > 100 || p.email_message.length > 500)
    throw new Error(
      "Keep the subject under 100 characters and the message under 500.",
    );
}

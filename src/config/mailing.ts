function httpsUrl(value: string | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url;
  } catch {
    // Unset or invalid links leave the corresponding feature unconfigured.
  }
}

const roster = httpsUrl(import.meta.env.CASA_MEMBER_ROSTER_URL);
const group = httpsUrl(import.meta.env.CASA_MEMBERS_GROUP_URL);
const newsletterAdmin = httpsUrl(import.meta.env.CASA_NEWSLETTER_ADMIN_URL);

export const mailing = {
  roster: roster?.hostname === 'docs.google.com' && /^\/spreadsheets\/d\/[\w-]+\/edit\/?$/.test(roster.pathname)
    ? roster.href
    : undefined,
  group: group?.hostname === 'groups.google.com' ? group.href : undefined,
  newsletterAdmin: newsletterAdmin?.href ?? 'https://www.zeffy.com/en-US/o/fundraising/campaigns',
  newsletterSignup: httpsUrl(import.meta.env.CASA_NEWSLETTER_SIGNUP_URL)?.href,
};

# CASA website handoff checklist

This is the durable checklist for preparing the website for CASA ownership and routine staff use. Update it as accounts, content, and services are finalized.

## Completed

- [x] CASA GitHub organization and public website repository created.
- [x] GitHub Pages deployment configured and verified.
- [x] Responsive website published at `https://www.creativeartistsames.org/` with HTTPS enabled.
- [x] Formspree contact endpoint connected and a real mailbox delivery test completed.
- [x] Decap CMS editor interface and content models scaffolded at `/admin/`.
- [x] Decap GitHub OAuth Worker deployed and `/admin/` authentication connected.
- [x] Editor login tested with an authorized CASA GitHub account.
- [x] Editorial workflow tested from draft through review, ready, and publication.
- [x] Sample class created, edited, archived as a past offering, and published through the editor.
- [x] Class image upload and accessible image description tested through the editor.
- [x] Closed Zeffy test campaign created and linked to the hidden sample class.
- [x] Gallery image upload, caption, accessible description, editorial workflow, and public rendering tested.
- [x] External gallery links made editable through the CMS and seeded with the CASA 25th Anniversary photobook.
- [x] Zeffy read-only API key stored as a protected GitHub Actions secret.
- [x] Automatic Zeffy campaign import and public event calendar implemented.
- [x] Major-supporter acknowledgment added with official City of Ames and Commission on the Arts artwork.
- [x] Founding history page seeded from CASA's earlier website and linked from About.

## Before CASA review

- [ ] Replace the test Zeffy API key with the treasurer-controlled CASA account key after account handoff.
- [ ] Create and verify the first real CASA class or event through the Zeffy calendar import.
- [ ] Confirm or replace all sample class titles, dates, instructors, prices, locations, and availability.
- [x] Confirm CASA's street address and Facebook and Instagram links.
- [ ] Confirm CASA's public email address, phone number when available, and hours.
- [ ] Review all copy and selected photographs with CASA.
- [ ] Ask CASA to provide the post-2001 chronology, key milestones, names, and historical photographs needed to complete the History page.
- [ ] Replace the clearly labeled conceptual History-page images with CASA's corresponding archival photographs as they become available.
- [ ] Confirm the required City of Ames Commission on the Arts acknowledgment and logo treatment for each applicable grant year.

## Domain and Google Workspace

- [x] Purchase CASA's domain, `creativeartistsames.org` (reported in the domain-planning conversation).
- [x] Complete the coordinated [domain cutover](DOMAIN_MIGRATION.md), including GitHub Pages, Namecheap DNS, deployment, and HTTPS.
- [x] Configure `www.creativeartistsames.org` as the public website address.
- [ ] Decide whether a separate `members` subdomain will be used later.
- [ ] Create CASA Google Workspace users, aliases, or Groups for public inquiries.
- [ ] Replace Formspree delivery to `admincasa0@gmail.com` with the appropriate CASA Google Workspace address or routing group.
- [ ] Update every visible `mailto:` address and administrative fallback address to the CASA Workspace address.
- [ ] Verify Formspree delivery, reply-to behavior, and category routing after the mailbox change.
- [ ] Configure and verify Workspace SPF, DKIM, and DMARC records.
- [x] Assign the GitHub Pages custom domain and rerun deployment; canonical/social URLs, CMS URLs, and paths now follow Pages settings automatically.
- [x] Add the custom website origin to the Cloudflare OAuth worker and update staff-guide bookmarks.
- [ ] Complete the final operational retest of Formspree delivery, authenticated editor publishing, and the first real Zeffy event on the custom domain.

## Access, security, and ownership

- [ ] Add at least two CASA-controlled GitHub organization owners and require two-factor authentication.
- [ ] Give each website editor an individual GitHub account with only the access they need; do not share credentials.
- [ ] Add at least two CASA-controlled Cloudflare administrators and enable two-factor authentication.
- [ ] Record ownership and recovery details for GitHub, Cloudflare, Formspree, Zeffy, the domain registrar, and Google Workspace in CASA's password manager.
- [ ] Keep OAuth secrets and service credentials out of this repository and out of handoff documents.
- [ ] Review Formspree spam controls, notification rules, submission retention, and data-export settings.

## Content and operations

- [ ] Establish who at CASA owns class updates, gallery updates, inquiries, and account administration.
- [x] Write a staff guide for Zeffy events, class publishing, gallery management, external links, images, and archiving.
- [x] Set a provisional image-size and accessible-description standard for future uploads.
- [ ] Decide how frequently old classes, gallery items, and Formspree submissions should be archived or removed.
- [ ] Conduct a final accessibility, keyboard, mobile, performance, metadata, and broken-link review.

## Mailing lists

- [ ] Create or identify CASA's member roster in a CASA-owned Google Drive. Set **General access → Restricted** and grant access to named membership coordinators. Keep membership status and internal-email preference separate.
- [ ] In CASA's Google Workspace, create `members@creativeartistsames.org` with invitation or manager-approved joining, member-only posting and conversation access, and manager-only roster visibility. Permit external members if they use personal addresses. Invite active members who want internal email. On renewal or departure, update both the roster and the group, honoring opt-outs.
- [ ] In CASA's Zeffy account, create a dedicated newsletter list and connect its public sign-up form. Test signup and unsubscribe before promoting the form. Invite event attendees to that form in the Zeffy confirmation message. Use the dedicated list for newsletters.
- [ ] Add GitHub Actions repository variables `CASA_MEMBER_ROSTER_URL` (the restricted Google Sheets edit link), `CASA_MEMBERS_GROUP_URL` (the Google Groups link), and `CASA_NEWSLETTER_SIGNUP_URL` (the public Zeffy form). Set `CASA_NEWSLETTER_ADMIN_URL` if staff need a more direct dashboard link. These URLs appear in a static build. Keep access controls at the destination and keep credentials and contact records out of GitHub.
- [ ] Run **Deploy website** and verify the editor shortcuts with an authorized account and a signed-out browser. Verify the newsletter link on Contact and confirm a web inquiry email shows its source after deployment.

## Future members area

- [ ] Define what information and tools belong in the private members area.
- [ ] Select authenticated hosting and a user-management system for the members subdomain.
- [ ] Keep member data and private application code separate from the public GitHub Pages repository.
- [ ] Define account creation, removal, password recovery, privacy, and data-retention procedures before launch.

# CASA website staff guide

This guide covers routine content updates. It does not require coding.

## Sign in

1. Open `https://www.creativeartistsames.org/admin/` in a regular web browser.
2. Choose **Login with GitHub** and authorize the CASA Website Editor.
3. Sign in with your own GitHub account. CASA should never share one account or password among staff.

Your GitHub account must have access to the `casa-ames/casa-website` repository. Ask a CASA GitHub organization owner if the editor does not open.

## Add a class or event

For anything that uses Zeffy registration, enter the information **once in Zeffy**. The CASA website securely imports event titles, descriptions, dates and recurring occurrences into its public calendar. The automatic refresh runs every four hours; publishing any other website edit also refreshes the Zeffy information.

### Create the campaign in Zeffy

1. Sign in to CASA’s Zeffy account.
2. Open **Campaigns**, choose **+ New campaign**, and select **Event**.
3. Enter the class title, date or dates, start and end times, and CASA’s address.
4. Add the description and CASA branding. For the campaign image, open **Prepare an image**, choose **Zeffy event**, and upload the resulting square JPG. The website schedule uses the same square composition.
5. Create the ticket or registration type, including its price and available quantity. For a free class, enter a ticket price of `0` rather than leaving the price blank.
6. Add only the attendee questions CASA genuinely needs.
7. Review the confirmation message, reminder settings, sales closing time, cancellation information and any additional-donation option.
8. Preview the event on desktop and mobile. For a practice run, stop before the final confirmation.
9. For a real event, complete the builder to publish the campaign. Open the public form and verify the registration details.
10. The CASA website calendar refreshes about every four hours. A website administrator can also run the **Deploy website** workflow in GitHub for an immediate refresh.

For a schedule such as the first Friday of each month, go to **Date and time**, leave the first date set to **Occurs once**, and choose **Add another date** for each meeting in the same campaign. Enter all 12 dates once the year's schedule is confirmed. [Zeffy’s multi-date instructions](https://support.zeffy.com/setting-up-an-event-with-multiple-dates-and-times-h4jnl)

For the current Zeffy interface, see [Configuring an Event Campaign](https://support.zeffy.com/configuring-an-event-campaign-on-zeffy-rd9ar) and [How to Find Your Campaign’s Share Link](https://support.zeffy.com/how-to-find-your-campaigns-share-link-p6cug).

After the refresh, open the public **Events** page. Confirm that every occurrence appears on the correct calendar date and that the registration button opens the intended Zeffy campaign.

### Add a website-only listing

Use **Website-only listings** in the CASA Website Editor for drop-ins and announcements without registration. Create events that need paid tickets or free RSVPs directly in Zeffy.

1. Open **Website-only listings** and choose **New Website-only listing**.
2. Enter its title, summary, **Event date**, time and location. For an event that spans multiple days, also enter the **End date**. The website formats the date shown to visitors. Leave **Price** blank to omit it from the listing.
3. Open **Prepare an image** beside the image field, then upload the downloaded crop and add an accessible image description. Use a square crop for most photos. For a poster, choose **Original proportions** in the tool and in the listing’s **Image framing**. You can also attach a **Full-size poster** alongside a separate thumbnail.
4. Select its availability. To link to an event post or video, paste its URL under **Social media links**. Visitors will see the corresponding icon when they expand the event on the Events page.
5. Save it and move it through the editorial workflow (**Draft → In Review → Ready → Published**).

### Feature an event on the homepage

The homepage automatically shows the next three dates from the Events page. Aim for **five featured listings or fewer** in total. The site can show up to 15, with upcoming dates given priority.

- **Website-only listing.** Turn on **Show on homepage (featured)** in the event’s editor entry.
- **Zeffy listing.** Open **Homepage features → Featured Zeffy events** and paste the public registration link. A recurring campaign can feature multiple dates.

Publish additions through the editorial workflow (**Draft → In Review → Ready → Published**). A featured event stays on the homepage for two calendar days after its last date in Ames. The next scheduled refresh updates the list. If fewer than three listings are available, the most recent past events fill the open spots and are marked **Past**.

## Review and publish

CASA uses an editorial workflow (**Draft → In Review → Ready → Published**) so incomplete changes do not immediately reach the public website.

1. Keep work in **Draft** while details are incomplete.
2. Move it to **In Review** when another person should check copy, dates, image rights, accessibility and external links.
3. Move it to **Ready** after approval.
4. Choose **Publish** only when the change should become public.

Publishing updates GitHub and starts an automatic website deployment. Allow a few minutes, then open the public page in a new tab and verify the result.

## Edit or archive a class or event

For a Zeffy-managed class or event, make the change in Zeffy. The public calendar will update during the next automatic refresh. Close, cancel or archive registration in Zeffy before making a public announcement elsewhere.

For a website-only listing, open it in the editor, make the change, and pass it through the editorial workflow (**Draft → In Review → Ready → Published**). After it ends, set its status to **Past** rather than deleting its record.

## Add or reuse a website image

The **Image library** indexes CASA photographs used throughout the website. Existing photographs can be selected again from the image field’s media browser without uploading a duplicate.

1. Open **Image library** and choose **New Image**.
2. Add a short caption, an accessible image description, the prepared image and the appropriate category.
3. Set a display-order number. Lower numbers appear earlier.
4. Turn on **Show on About page** only for a small, curated selection. The first selected image becomes the large introductory image there.
5. Turn on **Show in homepage hero** for photographs that should join the seven-second homepage rotation. Keep approximately 5–7 strong images selected and include a balance of close artwork details, people and wider views.
6. Move the image through the editorial workflow (**Draft → In Review → Ready → Published**) and verify the relevant public page after deployment.

Only upload photographs CASA owns or has permission to publish. Do not upload private documents, contact lists, financial records, identification or images without confirmed usage rights.

## Add an external gallery link

Use an external gallery link for a substantial exhibition, publication, photobook or collection hosted elsewhere instead of duplicating all of its images on the CASA website.

1. Open **External galleries** and choose **New External gallery**.
2. Add its title, brief description, public `https://` URL and link label.
3. Upload a representative thumbnail image and add a concise description of what is visibly shown.
4. Set a display order and turn on **Display on About page**.
5. Move the link through the editorial workflow (**Draft → In Review → Ready → Published**), then test it from the public About page.

External links should lead directly to public, reputable pages and should be reviewed periodically for availability.

## Image preparation

Open **Prepare an image** beside an image field or from the red button at the lower right of the website editor. Both open the tool in a separate tab, so you can keep editing your draft. The tool also works [without signing in](https://www.creativeartistsames.org/image-prep/).

1. Choose **CASA website** or **Zeffy event**, then select a JPG, PNG, or WebP.
2. Drag and zoom to frame the image. Choose **Fit entire image** to keep the full image within the frame, then choose a background color for the extra space. For CASA, use **Square (1:1)** for most photos, **Banner** for wide headers, or **Original proportions** for a full poster. Zeffy uses a square frame.
3. Choose **Download**. The tool processes the image once and downloads it automatically. Upload the file to the appropriate image field. For Zeffy, upload the JPG as the campaign banner. The CASA calendar imports that image with the event.

The download uses the framing shown in the tool. Its file size is estimated until you download it. CASA images under 1 MB keep their format, and larger images become WebP. The tool never enlarges the photograph's pixels and caps each download at 1.5 MB. Zeffy JPGs are limited to 1,200 × 1,200 pixels. Check the finished page on desktop and mobile after publishing.

Keep the CASA gallery to roughly 20–30 strong photos of the studios, artists and artwork. For larger collections, use an external gallery link like the CASA 25th Anniversary photobook.

## Edit page introductions

Open **Page introductions** to update the title, search description, heading or introductory sentence for Home, About, Classes, Studio Space or Contact. Move the change through the editorial workflow (**Draft → In Review → Ready → Published**). These controls do not replace the full page layout; ask the website administrator for structural or design changes.

## Routine checks

Before every publication, confirm:

- Names, dates, times, prices, address and availability are correct.
- Every Zeffy occurrence appears on the intended calendar date and its registration button opens the intended public campaign.
- Images are authorized, correctly oriented, reasonably sized and described accessibly.
- External gallery and publication links open the intended public pages.
- No private information or internal notes appear in public fields.
- A second person has reviewed consequential changes when possible.

After publication, check the live page on both a phone and a computer. If a deployment fails or the editor behaves unexpectedly, stop editing and contact the website administrator; do not change GitHub, Cloudflare or deployment settings as a workaround.

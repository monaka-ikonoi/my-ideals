# My Ideals user guide

[English](../en/guide.md) | [日本語](../ja/guide.md) | [中文](../zh/guide.md) · [Quick Start and FAQ](../../README.en.md)

[Changing modes](#3-tracking-modes) · [Setting aside complete sets](#5-computed-fields) · [Making a trade list](#make-a-trade-list) · [Moving to a new device](#10-backups-and-installation)

## 1. Templates and profiles

A **template** lists the photos released for a group. Each release or event can have its own **collection**. Each pose in that collection is a separate item. The template author maintains the list. See the [Template JSON Guide](./template.md) if you want to make one.

Your **profile** is where you record which photos you have. You and a friend can use the same template and keep separate records. You can also create several profiles for one template.

> **Export backups regularly.** My Ideals saves your records only in this browser. You can permanently lose your records if you clear browser data, use a private window or change devices without a backup. The developer cannot recover lost data and accepts no responsibility for losses.
>
> **If you use My Ideals in a browser on iPhone or iPad, or in Safari on Mac**, Apple ITP may automatically clear local data after seven days of browser use without interacting with the My Ideals page. Export a backup after every session, even if you dismissed the warning.

## 2. Create your first profile

1. Open [My Ideals](https://my-ideals.notequal.me/) in a regular browser. Read and acknowledge the **Important Notice**.
2. Choose **New Profile** on the opening screen. If you already have a profile, use the dropdown at the top right on a computer or the three-line menu on a phone.
3. Paste a **Template URL** from the [community list](https://github.com/monaka-ikonoi/my-ideals/issues/1) or the author. You can also pick a predefined template if the list appears.
4. Wait for the template details to appear. Check the group and author, then keep or change the suggested **Profile Name**.
5. Choose a **Tracking Mode** and tap **Create**. For **Custom Mode**, tap **Next**, set up the fields in [chapter 4](#4-custom-mode), then tap **Create**.

Already have a backup? Choose **Import Profile** instead of starting over.

## 3. Tracking modes

| Mode | Best for | How to record a photo |
| --- | --- | --- |
| **Standard Mode** | A checklist of poses | Tap the photo to check it. Tap again to clear it. |
| **Quantity Mode** | Counting duplicates or making a wish list | Use +/− or tap the number, type a whole number and press Enter or tap away. |
| **Custom Mode** | Tracking several things at once | Fill in the separate fields below each photo, such as copies owned and whether a trade is pending. |

In **Quantity Mode**, 2 means you own two copies, 0 means **Missing**, and −2 means you want two copies. **Wanted** has its own filter. To record both owned and wanted copies of the same photo, use two counters in Custom Mode. Edits to your photos save automatically.

### Changing modes safely

**Back up your profile with Export to File before switching.** In the profile details, tap the sliders icon beside the current mode to open **Mode Settings**. Check the choices before pressing **Save**. You can also use **Create Copy** to try a change on a separate profile.

- **Standard → Quantity** turns checked photos into 1 and unchecked photos into 0.
- **Quantity → Standard** checks only positive quantities. Counts of 2 or more collapse to 1. Zero and negative values become unchecked, so wanted quantities are lost. **This cannot be undone.**
- **Standard or Quantity → Custom** transfers the old records to the primary field. Give this field a name. You can move it, but you cannot remove it or switch the primary field during conversion. Keep its original type to preserve the values.
- **Quantity → Custom** keeps negative numbers in the inherited counter unless you select **Split wanted quantities into their own field**. With the split, −2 becomes 0 owned and 2 wanted, while 3 becomes 3 owned and 0 wanted. Name both fields and keep them as counters to retain exact quantities.
- **Custom → Standard or Quantity** lets you choose one editable **Field to Keep**. The primary field is preselected. **Saving permanently deletes the other fields, their records and all computed field settings. You cannot undo this.**
  - Standard Mode marks only checked boxes and positive counts as owned.
  - Quantity Mode keeps counter values and converts checkboxes to 1 or 0. It never merges separate counters. If you keep the separate **Wanted** field created by the split option, Quantity Mode treats its positive values as **owned** quantities. In the example above, −2 became 2 in that field, so switching back records two copies as owned.

Changing modes clears this profile’s filter history and image badge settings. Tapping **Save** in **Mode Settings** also clears the active item filter.

## 4. Custom Mode

Each entry under a photo is a **record field**. Try a counter for how many copies you have and a checkbox for photos you’ve promised to someone. You can edit the setup later under **Mode Settings → Record Fields**.

| Name | ID | Type | Default | Primary |
| --- | --- | --- | --- | --- |
| Owned | owned | Counter | 0 | Yes |
| Held | held | Checkbox | Unchecked | No |

1. Fill in the first field, then use **Add Field** for each additional one. **Name** is the label you’ll see under the photo. Use 1–8 characters, with at least one non-space character.
2. Give each field a short **ID**. Start with an English letter and use up to 16 letters, digits, hyphens or underscores in total. IDs must be unique within each tab. You can change the name after saving, but the ID is locked.
3. Choose **Checkbox** for yes/no or **Counter** for whole numbers. The **Default** fills new photos and new fields on existing photos. Changing a default leaves recorded values in place.
4. Choose exactly one **Primary** field. It determines progress and whether a collection is complete. If you choose Held, checking a reservation would count the photo as owned.
5. Use the arrows to reorder fields or the trash button to remove one. Keep 1–16 record fields. If you delete the primary field, the first remaining field becomes primary. Check it before saving.

**Removing a field and saving deletes its records.** If a computed field used it, choose another source or remove that calculation before saving.

**Changing a type converts existing records on save.** When you change a counter to a checkbox, any value above zero becomes checked. Zero and negative values become unchecked. Going back turns checked into 1 and unchecked into 0. You cannot recover other values by switching back.

## 5. Computed Fields

Suppose you want to trade spares without breaking up a complete set (a “comp”). For one member, a release has a close-up, a mid shot and a full-length shot. You own **4 close-ups, 3 mid shots and 2 full-length shots**. You can make **two complete sets** before you run out of full-length shots.

1. In Custom Mode, open **Mode Settings → Computed Fields → Add Computed Field**.
2. Enter **Spare** for the name and **spare** for the ID. Choose **Owned** as the **Source Field**.
3. Choose how many sets to keep, then **Save**.

| Choice | Copies set aside per pose | Spare copies in the same order |
| --- | --- | --- |
| **Exclude all comps** | 2 | 2, 1, 0 |
| **Exclude X comps** with **Limit** 1 | 1 | 3, 2, 1 |

The limit is a maximum. Setting it to 0 reserves nothing. If a pose is missing, there’s no complete set to deduct. The result never goes below zero.

**Spare is read-only.** It updates when you edit Owned and leaves the original counts intact. You can filter on Spare and put it on an image. Add up to 16 computed fields, each based on an editable field. A checked box counts as 1, an unchecked box as 0. The same name and ID rules apply as for record fields.

The calculation uses the whole original collection, even when you filter the screen. It counts complete sets separately for each member. A shared photo counts toward each person’s set. If one member has two complete sets and another has one, the calculation sets aside two shared copies in total before applying any limit.

## 6. Find and filter photos

- **Search** by collection name or an alias supplied by the template author. Try a year and a tour name together, or choose a suggestion.
- **Members** appear above search when the template has several members. Tap one or more names. A two-shot appears if either person is selected. Tap the selected names again to see everyone. My Ideals remembers the selection in your profile.
- **Status** in Standard Mode offers **All**, **Owned** and **Missing**. Quantity Mode adds **Wanted** and **Custom**. For advanced conditions, choose **Custom** in Quantity Mode or **Filter** in Custom Mode.

### Make a trade list

To find spares that you haven’t already promised to someone, open the filter and choose **AND**.

1. Add a **Condition** for **Spare > 0**.
2. Add another for **Held → Unchecked**. A checkbox can be **Checked** or **Unchecked**. For numbers you can use `>`, `≥`, `=`, `≤` or `<` with a whole number.
3. Check the preview and press **Apply**. The number on the filter button tells you how many conditions are active.

**AND** requires every condition in a group. **OR** accepts any one. For example, if you also track a **Signed** checkbox, you could look for unreserved photos that are signed or have at least two spares. Start with **Held → Unchecked** as the only condition in the outer AND group. Add a **Group**, set it to OR and put **Signed → Checked** and **Spare ≥ 2** inside it.

The right arrow groups an existing condition. You can nest up to **four levels including the outer group**. At level four you can add conditions but cannot create a deeper group.

In Quantity Mode the filter can use **Quantity**, **Owned** or **Wanted**. For a photo recorded as −2, these read −2, 0 and 2 respectively. Try **Owned ≥ 2 OR Wanted > 0** to see duplicates and requests together.

### Reuse or clear filters

**Filter History** keeps up to five recent filters for this profile. Applying the same filter again moves it to the top. Empty filters are skipped. Tap a saved filter to apply it immediately or × to delete it. Filters that use a deleted field or a field whose type changed are hidden. **Clear All** removes the current item conditions and keeps the history.

**Hide completed collections** hides a whole collection when you own every photo for the selected members. Each photo needs a check or a positive count in the primary field. This check happens before item filters and search. If you’ve finished one member’s photos, selecting just that member can hide a collection even if you’re missing another member’s shots. Choosing **Owned** alone won’t make an incomplete collection count as complete. The hidden count is calculated before search.

The list can stay in place as you mark photos. If an item still appears after an edit, switch the filter off and back on to refresh the matches.

## 7. Read your progress

**Current** covers the collections left after your search and filters. **Total** covers the whole template. To check one member’s progress, select their name. Each collection also has its own figures.

- **Collected** counts different photos you own at least once. The **Sets** figure in parentheses counts the members whose photos you’ve completed in each collection.
- With a numeric primary field, **Owned** also counts every copy and every complete set, including duplicates. Zero and negative quantities add nothing. In the example with 4, 3 and 2 copies, you’ve collected all 3 poses and completed 1 of 1 sets. You own 9 photos and 2 complete sets.
- Item counts follow the visible photos. For each collection still shown, set counts use the photos left after member selection, before status or field conditions. With the **Owned** filter on, you might see 2/2 photos collected but 0/1 sets because a third pose is missing. Shared photos count once as items and contribute to each listed member’s set.

When the primary field is numeric, tap the pencil beside a collection to adjust it with large +/− buttons, one member at a time. This editor opens the original collection. Its total covers all members, even when you’re editing just one.

## 8. Image export

1. Filter the page to the photos you want to share. Tap **Generate Image**. The picture button beside one collection takes you straight to **Customize** for that collection.
2. In **Select**, up to three collections are checked initially. The picker allows **180 visible items** in total. **Select All** keeps your choices and adds whole collections that fit. Use **Deselect All** to start over, then **Next**.
3. In **Customize**, check the sample photo. Keep collection headings or choose **Do not group by collection** for a single grid. A single grouped collection normally uses its name as the title. Otherwise the template name appears. You can choose **Use profile name as title**.
4. Tap **Generate** and review the full **Preview**, including the title and the profile ID in the footer. Use **Back** to make changes.

**Save or share the image**

- **On a phone**, touch and hold the preview to save the image. To send it to a friend or post it directly, tap **Share** and choose an app from your phone’s share menu. You don’t need to save it first.
- **On a computer**, right-click the preview and choose **Save image as**.
- If the menu has no save option or your browser doesn’t support direct sharing, use **Download** to save the PNG file.

### Choose badges

Standard Mode shows a checkbox. Quantity Mode starts with separate **Owned** and **Wanted** badges. Custom Mode starts with none. Use **Add badge**, expand a badge to edit it, or use the trash button to remove it. Each field can appear once. For a trade list, choose **Spare** so people see just the copies available.

| Setting | Choices |
| --- | --- |
| **Field** | Owned or Wanted in Quantity Mode. Any record or computed field in Custom Mode. |
| **Position** | Left, middle or right along the top or bottom edge. |
| **Size** and **Color** | Small, Medium, Large or Extra large, with 18 color swatches. |
| **Content** | Text (first character of the field name) or Icon. For numeric fields, you can also choose Number, Text + Number or Icon + Number. |
| **Icon** | Heart, star, check, cross, question mark, bookmark, flag, closed lock or open lock. |
| **Arrangement** | Horizontal or Vertical for badges sharing a position, available with multiple fields. |

Zero and unchecked values show no badge. With badges enabled, photos with no visible badge are dimmed unless you select **Do not dim unowned items**. Removing all badges in Quantity or Custom Mode leaves every photo at full brightness.

## 9. Manage profiles and templates

- Next to the profile name, choose **Rename Profile** or **Create Copy**. Name the copy and decide whether to switch to it. It has its own ID and records. **Last Modified** helps you compare versions.
- Open the profile menu to switch profiles. Choose **Reorder** and use the arrows to move profiles. Exit reordering to use the trash button. **Deleting a profile cannot be undone.** Export it first.
- Use **Copy Template Link** to share the photo list. If the author moves it, use **Edit Template URL**, paste the new link, check the template ID and save. **Allow template ID mismatch** switches to a different template. Even identical IDs for individual photos could refer to different pictures. Back up first and check with the author.

When you open a profile, My Ideals checks the template revision. It applies the author’s ID changes where migration rules exist, then compares the lists. Expand a collection in **Template Updated** to review additions and removals. New photos start at the field defaults. If only names or images change, you won’t see a list of changes.

**Keep removed data** retains the records in your profile. The photos stay off the page while absent from the template. If they return with the same collection and photo IDs, their records can reappear. **Clean up** deletes those records. When unsure, keep them and export a backup.

## 10. Backups and installation

### Restore or move to another device

1. Use **Export to File** at the top right for the current profile, or **Export All Profiles** in the profile menu for one JSON file containing all readable profiles. Keep a copy outside the browser.
2. Transfer the file and choose **Import Profile** on the destination. With a multi-profile backup, uncheck any profiles you want to skip.
3. If a profile ID already exists, compare **Existing** and **Importing** dates. **Create Copy** keeps both. **Overwrite** replaces the local records without merging. For a bundle, choose separately for each conflict.
4. Check your profiles and counts before clearing the old device. There is no automatic sync. Backups contain records, field settings and template links. The templates and photos still need to load from their hosts. Filter history and badge preferences stay in the original browser.

### Add My Ideals to your home screen (PWA)

An installed web app opens from its own icon. In-app browsers are unsupported. Use **Open in browser** from the other app’s menu or copy the link into Safari, Chrome or another regular browser.

> **On iPhone or iPad, export all profiles before installation.** The installed app may open with no profiles. Import your backup from inside the app after installation.

1. On iPhone or iPad, open the page in Safari. If you started in another browser, use **Open in Safari** when offered in the **Install as App** guide. If that fails, tap **Copy URL** and paste the address into Safari.
2. Tap **Share** on the toolbar. If hidden, look under **More** or **Page Menu**.
3. Scroll to **Add to Home Screen**. If missing, add it through **Edit Actions** at the bottom.
4. Turn on **Open as Web App** if shown, then tap **Add**. Open the new icon and import your backup.

On Android, use **Install** in the banner or **Install as App** in settings when available. Follow the browser prompt.

App updates are automatic. My Ideals checks periodically, when you return to the page and when you reconnect. It can reload after you close dialogs and pending profile edits are saved. A brief message shows the new version.

## 11. Troubleshooting

**A profile won’t open.** Check your connection and tap **Try Again**. If the template failed to load, use **Save Backup** when available. If a shortened link from X won’t open, ask the author for a direct link to the template file. Paste it into **Edit Template URL**. A broken template link alone doesn’t mean your records are gone.

**Create or Save is disabled.** Check both field tabs for warnings. Give inherited fields names, check for duplicate IDs within each tab and make sure each computed field still has a source.

**A photo looks outdated or shows only its name.** Check your connection. For a stale image, try **Clear Cache** in My Ideals settings and reopen the profile. Avoid clearing browser site data, which deletes your records. If the same photo keeps failing, tell the template author which collection and pose are affected.

**A badge is missing.** Check the selected field and its value. For example, a photo you own may have zero spares because all its copies belong to complete sets. Try the Owned field to see the difference.

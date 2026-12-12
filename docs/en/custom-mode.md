# Make a trade list without breaking up complete sets

[English](../en/custom-mode.md) | [日本語](../ja/custom-mode.md) | [中文](../zh/custom-mode.md) · [Back to the getting started guide](../../README.en.md)

Say you have three full-length photos, two waist-up photos and five close-ups of one member. If you keep two complete sets, you can offer **one full-length photo and three close-ups** for trade.

In Custom Mode, you can enter everything you own and have My Ideals work out how many copies you can trade. After a swap, just update the number you own.

> **Try it first.** Open the [sample profile](../../sample/profile-trade.json), use GitHub's **Download raw file** button and choose **Import Profile** in [My Ideals](https://my-ideals.notequal.me/). The counts above are already filled in for “2026年新春”. You can skip straight to [making the image](#make-the-image). All the photos use the same placeholder, so look at the captions to tell the poses apart.

![The three poses have 3, 2 and 5 copies owned. The bottom row shows 1, 0 and 3 available for trade.](../images/trade-counts.png)

## Track what you own and what you want

For a new profile, choose a template, select **Custom Mode (Beta)** and tap **Next**. For an existing profile, export a backup first, then tap the sliders next to **Mode** and choose Custom Mode.

Coming from Quantity Mode? Select **Split wanted quantities into their own field** to turn a count of `-2` into 0 owned and 2 wanted. If you leave it off and keep the counter, the original `-2` stays in that counter.

Under **Record Fields**, name the fields already on screen. Use **Add Field** for any others you need. The first row alone is enough to calculate spares. The names below match the Japanese labels in the sample, but you can use your own.

| ID       | Name | Type     | Default   | What to record                                                                      |
| -------- | ---- | -------- | --------- | ----------------------------------------------------------------------------------- |
| `owned`  | 所持 | Counter  | 0         | All copies you own, including the ones you're keeping. Mark this field **Primary**. |
| `wanted` | 求   | Counter  | 0         | How many more you want, entered as a positive number.                               |
| `hold`   | 取置 | Checkbox | Unchecked | Check a pose to leave it off your offers while a swap is pending.                   |

Progress totals and **Hide completed collections** use the one field marked **Primary**. If it's a counter, the pencil next to a collection name lets you edit just that count across the collection. Edit the other fields on the main photo grid.

## Calculate spare copies

1. Open **Computed Fields** and tap **Add Computed Field**.
2. Enter `trade` for the ID and 譲 (offer) for the name. Choose 所持 (owned) as the **Source Field**.
3. Choose a **Transform** below, then tap **Create** for a new profile or **Save** for an existing one.

To follow this example, choose **Exclude all comps**. On the photo grid, enter your totals under 所持, including the copies you plan to keep.

A _comp_ is one complete set of poses for a single member in a collection. Here's what each option leaves available for trade.

| Sets to keep      | Transform                | Full-length (ヒキ) | Waist-up (チュウ) | Close-up (ヨリ) |
| ----------------- | ------------------------ | -----------------: | ----------------: | --------------: |
| None              | Exclude X comps, Limit 0 |                  3 |                 2 |               5 |
| Up to one         | Exclude X comps, Limit 1 |                  2 |                 1 |               4 |
| All complete sets | Exclude all comps        |                  1 |                 0 |               3 |

The two waist-up photos limit you to two complete sets. Pick up one more waist-up photo and you have three sets. With **Exclude all comps**, only two close-ups are now available. **The offer count is read-only.** Change the owned count whenever you get or trade a photo.

My Ideals counts sets separately for each member in each collection. Even if a filter hides the waist-up photo, it still counts toward the set. A group photo counts toward each member's set. For that photo, My Ideals uses the highest of those set counts when reserving copies.

## Make the image

1. Turn off **Hide completed collections**. If you're using the sample, search for “2026年新春”.
2. Open **Filter**, tap **+ Condition**, set **譲 > 0** and tap **Apply**. Only the full-length photo and the close-up should remain.
3. Tap **Generate Image**, select the collection and tap **Next**. Under **Customize**, tap **Add badge**, set **Field** to 譲 and choose **Text + Number** for **Content**.
4. Tap **Generate**. Check that the preview shows 譲1 on the full-length photo and 譲3 on the close-up, then tap **Download**.

The filter picks the photos. The badge labels them. If you skip the filter, a photo with zero spares still appears without a badge. Text badges use the first character of the field name, so a field named “Trade” will show a T.

Under **Customize**, you can change badge colors and positions or use the profile name as the image title. When combining collections, you can select up to 180 photos per image.

### Include your wish list

If you added 求 and 取置, you can show offers and wants together while excluding photos on hold. Clear the collection search and choose **Filter** → **Clear All** to remove the previous condition. Open **Filter** again.

1. Add a **Condition** for 取置 (on hold) and choose **Unchecked**. Leave the outer operator set to **AND**.
2. Add a **Group**. Inside it, combine **譲 > 0** and **求 > 0** with **OR**.

![The outer AND excludes holds. The inner OR includes offers and wants.](../images/trade-filter-en.png)

Tap **Apply**, then open **Generate Image** and add a badge for 求 in a different color from 譲.

You can nest groups up to four levels deep. Select a filter in **Filter History** to reapply it. Each profile keeps the five most recent filters.

## Before you change your setup

- You can have 1–16 record fields and up to 16 computed fields. Names can be 1–8 characters and can change later. IDs start with an English letter and allow up to 16 letters, digits, hyphens and underscores. IDs must be unique within each tab and are locked once saved.
- Each computed field needs a record field as its source. If you delete the source, pick a new one or remove the computed field before saving.
- **Deleting a record field and saving also deletes its values.** Converting a counter to a checkbox checks only positive values. Converting back gives you 1 for checked and 0 for unchecked.
- Switching back to Standard or Quantity Mode keeps only the record field you select under **Field to Keep**. Owned and wanted counts won't be combined. All other fields and their records are lost. Changing modes also resets the profile's filter history and badge settings.

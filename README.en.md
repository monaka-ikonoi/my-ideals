# My Ideals · Track your idol photo collection

[English](./README.en.md) | [日本語](./README.ja.md) | [中文](./README.zh.md)

[Open My Ideals](https://my-ideals.notequal.me/) · [Make a trade list without breaking up sets](./docs/en/custom-mode.md) · [Create a template](./docs/en/template.md)

My Ideals helps you keep track of idol photos (生写真, _namashashin_). Look up which poses you're missing at a show, or make an image of your spares to share with other collectors. It runs in your browser on a phone or computer, with no account required.

> **Changes are saved automatically in this browser.** Profiles don't sync across devices. Export a backup before changing phones or clearing browser data. The developer can't recover lost records and accepts no liability for data loss.

## Record your first photo

1. Open the site in Safari or Chrome and select **New Profile**. Already have a profile? Open the menu in the top right, or click the profile name on desktop.
2. Choose a template from the list or paste a URL from a [template creator](https://github.com/monaka-ikonoi/my-ideals/issues/1). A template lists the available photos. A profile holds your own records for that list. You can use the same template for several profiles.
3. Check the profile name and choose a tracking mode below. Select **Create** for Standard or Quantity Mode. For Custom Mode, select **Next** to set up your fields first.
4. Search by collection name, pick a member and record the photos you have.

| What do you want to track?                             | Mode               | How to enter it                                                                                  |
| ------------------------------------------------------ | ------------------ | ------------------------------------------------------------------------------------------------ |
| Whether you have a photo                               | Standard Mode      | Tap the photo to check it off. Tap again to undo.                                                |
| How many you own or want                               | Quantity Mode      | Use ＋ / − or tap the number to type. Enter `3` if you own three copies or `-2` if you want two. |
| Both at once, say two copies owned and one more wanted | Custom Mode (Beta) | Create separate Owned and Wanted fields. Enter `2` in one and `1` in the other.                  |

To change modes, use the sliders next to **Mode** at the top of your profile. Switching from Quantity to Standard checks photos with positive counts and leaves zero or negative counts unchecked. **The original counts are lost.** To try a different mode safely, select **Create Copy** next to your profile name first.

## Find missing photos and duplicates

- **Missing** shows unchecked photos in Standard Mode. In Quantity Mode it shows only photos with a count of `0`. Negative counts appear under **Wanted**.
- To see duplicates in Quantity Mode, select **Custom** and set **Quantity ≥ 2**. In Custom Mode, use **Filter** to search by your own fields.
- **Hide completed collections** hides a whole collection once you have every photo of the selected members. Turn it off when looking for trades so you can still see spares from complete sets.

## Share a trade list

Apply your filters, select **Generate Image**, then choose the collections to include. For a single collection, use the image button beside its name to go straight to customization.

In Quantity Mode, you can give owned and wanted counts different badge colors. In Custom Mode, you can also set aside complete sets. If you have three full-length shots, two waist-up shots and five close-ups, you can keep two full sets and list **one full-length shot and three close-ups**. [Try the step-by-step example](./docs/en/custom-mode.md).

## Back up and restore

- To save the **current profile**, use the blue download button (**Export to File**) in the top right. To save all profiles in one JSON file, choose **Export All Profiles** from the menu.
- To **restore a backup**, select **Import Profile** and choose the JSON file. If a profile with the same ID exists, compare the modification times. **Create Copy** keeps both versions. **Overwrite** replaces the existing profile.
- On **iPhone or iPad**, export all profiles in Safari before adding the app to your Home Screen. Open the app from its new icon and import the file there. Avoid recording your collection in private tabs or the browser inside a social media app.

Safari may clear local data after a period of inactivity, so make a habit of exporting a backup after each session.

If a template update removes photos, you can choose **Keep removed data** to retain your records for those photos. If the template moves and your profile no longer opens, use **Edit Template URL** on the error screen to enter the new address.

[Report a problem or suggest a feature](https://github.com/monaka-ikonoi/my-ideals/issues)

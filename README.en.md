# My Ideals - Track your Namashashin collections

[English](./README.en.md) | [日本語](./README.ja.md) | [中文](./README.zh.md)

My Ideals is a web app for managing your idol photo (生写真 / Namashashin) collection.

- ✅ Check off photos in **Standard Mode** or track copies in **Quantity Mode**
- 💗 Enter a **negative value** in Quantity Mode to mark a photo as **Wanted**
- 📝 Use **Custom Mode** to add checkboxes and counters. **Computed Fields** show how many copies you can trade after setting aside complete sets
- 📊 Check progress by collection and member, including complete sets
- 🔍 Quick search, filter by member and status, hide completed collections
- 🔎 Combine conditions with **AND** or **OR** and reuse them from **Filter History**
- 🖼️ Export your selection as an **image** with badges for easy sharing
- 🔄 Automatic detection of template updates
- 💾 Data stored in your browser - no account required

See the [full user guide](./docs/en/guide.md) for a walkthrough, from recording your first photo to sharing a trade list.

## Quick Start

### ⚠️ Warning

All data is stored locally in your browser only (IndexedDB / localStorage). Clearing browser data, using incognito mode, or switching devices will result in permanent data loss. Please export backups regularly. **The developer is not responsible for any losses caused by data loss and cannot help recover lost data.**

> If you use My Ideals in a browser on iPhone or iPad, or in Safari on Mac, Apple ITP may automatically clear local data after 7 days of browser use without interacting with the My Ideals page. Export a backup after each session.

> **Before adding My Ideals to the Home Screen on iPhone or iPad, use Export All Profiles.** Import that backup in the installed app.

https://my-ideals.notequal.me/

### Create a Profile

1. Select **New Profile** on the welcome page or from the profile menu.
   - **On PC**: click the dropdown list in the top-right corner
   - **On mobile**: tap the three-line (hamburger) menu in the top-right corner
2. Paste the template URL (obtained from [here](https://github.com/monaka-ikonoi/my-ideals/issues/1) or the template creator)
3. Keep the suggested profile name or enter your own
4. Choose a **Tracking Mode**. For **Custom Mode**, select **Next** and set up your fields
5. Click **Create**

### Search & Filter

- Use the search box to quickly find collections by name
- Tap the **member filter** to show only specific members (useful for multi-member templates)
- Choose **All**, **Owned** or **Missing**. Quantity Mode also offers **Wanted** and **Custom**. In Custom Mode, use **Filter** to pick fields
- Toggle **Hide completed collections** to focus on what's left for the selected members

### Track Your Collection

1. Browse through the collections
2. In **Standard Mode**, click any photo to mark it as **owned** ✓
3. In **Quantity Mode**, use +/− or tap the number to edit it. Entering **−2** means you want two copies 💗. In **Custom Mode**, fill in the fields below the photo
4. Progress is saved automatically

### Manage Profiles

- Create **multiple profiles** (e.g., per group, for trading, etc.)
- Use **Rename Profile** or **Create Copy** next to the profile name. Use the profile menu to **reorder** or **delete** profiles
- **Export a backup before making changes in Mode Settings.** Switching to Standard Mode loses exact counts and wanted quantities. Leaving Custom Mode permanently deletes all fields and records except the one you choose to keep
- When you open a profile, the app shows any added or removed photos in a **template diff**. You can keep or clean up records for removed photos
- If the template URL becomes invalid, use **"Edit Template URL"** to update it

### Backup & Share

- Click **Export to File** in the top-right corner to download your profile data file (JSON). Use **Import Profile** on another device to restore it
- Use **"Generate Image"** to export selected collections as a single image, ideal for sharing on social media

## How It Works

**Template** = A photo list created by the community

A template defines what photos exist in a set (e.g., "2024 Summer Concert Goods"). Template creators maintain these lists so you don't have to manually enter each item. Just paste a template URL to get started.

> 📝 Want to create your own template? See the [Template JSON Guide](./docs/en/template.md).

**Profile** = Your personal collection tracker

A profile tracks your collection using the photos listed in a template. You can have multiple profiles and choose one mode for each. Check off photos you own in Standard Mode, count copies you own or want in Quantity Mode, or choose what to track in Custom Mode.

```
Template (shared)       Profile (yours)
┌─────────┐            ┌─────────┐
│ A       │            │ A    ✓  │  ← Standard Mode: owned
│ B       │    -->     │ B   ×2  │  ← Quantity Mode: 2 owned
│ C       │            │ C   -1💗│  ← Quantity Mode: negative = wanted
│ D       │            │ D  ×2 ✓ │  ← Custom Mode: 2 regular copies, signed copy owned
│ ...     │            │ ...     │
└─────────┘            └─────────┘
```

## FAQ

**Q: Where is my data stored?**

A: Your data stays in your browser (IndexedDB or localStorage, depending on the installation). My Ideals never uploads your collection records to a server.

**Q: What if I clear my browser data?**

A: Your collection data will be lost. Always export a backup before clearing browser data. In a browser on iPhone or iPad, or in Safari on Mac, ITP may also clear your data automatically after 7 days of browser use without interacting with My Ideals.

**Q: Can I use this on multiple devices?**

A: Yes, but data doesn't sync automatically. Export from one device and import on another.

**Q: What's the difference between Standard Mode, Quantity Mode and Custom Mode?**

A: **Standard Mode** records only whether you own a photo. **Quantity Mode** uses one number to track how many copies you own or want. **Custom Mode** lets you add multiple checkboxes and counters. If you own two regular copies of a photo plus one signed copy, set the **Regular** counter to 2 and tick the **Signed** checkbox.

You can switch modes in **Mode Settings**. Switching to Standard Mode reduces counts of 2 or more to 1 and clears wanted quantities. Leaving Custom Mode permanently deletes all fields and records except the one you choose to keep. **This cannot be undone. Export a backup first.**

**Q: When should I use Custom Mode?**

A: Use it to track several things for one photo, such as copies owned and whether you’ve promised one to a friend.

**Q: Do Computed Fields change how many photos I own?**

A: No. They show how many copies are left if you keep all your complete sets or just a few. You choose the limit. Your original counts stay intact.

**Q: What is a template?**

A: A template is a JSON file that defines the photo list. Template creators maintain these lists so users don't have to enter each item manually. When you open a profile, the app checks for updates and shows any added or removed items.

**Q: The template URL doesn't work. What do I do?**

A: Click **Edit Template URL** beside the template or on the error page to update the link. If the template has moved, get the new URL from the template creator.

**Q: How do I share my collection on social media?**

A: Use the **"Generate Image"** feature on the collection page to export selected collections as a single image.

## Links

- [Report Issues](https://github.com/monaka-ikonoi/my-ideals/issues)

# Create a photo template

[English](../en/template.md) | [日本語](../ja/template.md) | [中文](../zh/template.md) · [Back to the getting started guide](../../README.en.md)

A template is a JSON file listing the photos in each collection and the members in each photo. Each collector's profile holds their counts, wish list and preferences for keeping complete sets. Existing templates work with [Custom Mode](./custom-mode.md) without any changes.

## Try the sample

Select **New Profile** in [My Ideals](https://my-ideals.notequal.me/) and paste the URL below. Compare the result with the [sample file](../../sample/template.json). The member buttons come from `members`, each collection gets an entry in `collections`, and each distinct photo gets an entry in that collection's `items`.

```text
https://raw.githubusercontent.com/monaka-ikonoi/my-ideals/refs/heads/main/sample/template.json
```

The sample uses `"imageResourceType": "inline"`. Each photo has its own full URL in `image`. This works well if you have images on different sites or can't change the filenames.

## Use one folder per collection

If you control the filenames, use `baseUrl` to save yourself typing out every URL. Here's a collection with three poses for one member. Replace `imageBaseUrl.root` with the address of your image directory before publishing.

```json
{
  "magic": "my-ideals-template",
  "version": 1,
  "revision": 1,
  "id": "mochiko-photos",
  "name": "井野もちこ 生写真",
  "imageResourceType": "baseUrl",
  "imageBaseUrl": {
    "root": "https://example.com/photos",
    "format": "webp"
  },
  "members": [{ "id": "mochiko", "name": "井野もちこ" }],
  "collections": [
    {
      "id": "2026-live",
      "name": "2026 特別公演",
      "searchTerms": ["tokubetsu", "special live"],
      "layout": { "columns": [3] },
      "items": [
        { "id": "hiki", "member": "mochiko", "name": "ヒキ", "imageHash": "8d7e64a32f190bc5" },
        { "id": "chuu", "member": "mochiko", "name": "チュウ" },
        { "id": "yori", "member": "mochiko", "name": "ヨリ" }
      ]
    }
  ]
}
```

### Name the files

For this example, upload three files to `https://example.com/photos/2026-live/`.

| Pose               | Filename                     |
| ------------------ | ---------------------------- |
| Full-length (ヒキ) | `hiki.8d7e64a32f190bc5.webp` |
| Waist-up (チュウ)  | `chuu.webp`                  |
| Close-up (ヨリ)    | `yori.webp`                  |

- Set `imageBaseUrl.root` to the URL of the parent directory and `format` to `jpg`, `png` or `webp`. You can add a `fallback` URL for an image to show if the original fails to load.
- The usual path is `{root}/{collection.id}/{item.id}.{format}`. An explicit `image` URL on an item takes precedence.
- The optional `imageHash` becomes part of the filename, as in the first row. Use 16–64 lowercase hexadecimal characters. The first 16 characters of the final file's SHA-256 digest work well.
- My Ideals checks the cache first for images with hashed filenames. When replacing one, upload the image under its new hash before updating the JSON. Increasing `revision` alone leaves the image URL unchanged.

## Add members, collections and photos

| Entry      | What to include                                                                                                                                                                               |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Template   | Keep `magic` and `version` as shown. Choose an `id` and a display `name`. Start the integer `revision` at 1. You can also supply a `description`, an `author` and a `link` to a project page. |
| Member     | Give each entry in `members` a distinct `id` and a display `name`.                                                                                                                            |
| Collection | Each entry in `collections` needs an `id`, a `name` and an array of `items`. Duplicate collection IDs prevent the template from loading.                                                      |
| Photo      | Each item needs an `id`, a `name` and a `member`. Duplicate photo IDs within one collection cause a validation error. You can reuse `hiki` in the next collection.                            |
| Search     | The app searches collection names. Add a `searchTerms` array to a collection for aliases or alternate spellings. Include at least one term and no empty strings, or omit the field.           |

**All the photos of one member in one collection make up a complete set.** Put the three poses in separate collections and each pose will count as a complete set on its own.

For a pair photo, use an array such as `"member": ["mochiko", "aoi"]`. Include at least one ID and check that each one appears in `members`. Selecting either member shows the photo. It counts toward both members' sets. To keep group photos separate from solo sets, add a dedicated member named “Group” and use only that ID for group photos.

### Proportions and columns

You can set `layout` for the whole template or a single collection. A collection overrides only the properties it specifies.

- `aspectRatio` gives the width and height as positive integers. The default is `"7/10"`. Older templates can also use `[7, 10]`. Set `"rotated": true` on a landscape photo to reverse the ratio and span two columns.
- `columns` takes one to three positive integers for widths under 768px, from 768px to under 1536px, and 1536px or wider. The default is `[3, 6, 9]`. Missing second and third values default to twice and three times the first. For example, `[4, 7]` becomes `[4, 7, 12]`. Generated images use the third value.

## Publish and update

1. Upload the images first, then the template. If you host them on another domain, check that CORS allows the browser to load both the JSON and the images from My Ideals.
2. Paste the direct URL of the JSON file into **New Profile**. Try searching and generating an image before sharing the URL. On GitHub, use a raw file link like the sample above.
3. Increase `revision` by one for each update and publish at the same URL. The next time someone opens their profile, the app lists any additions and removals. New photos start with the profile's field defaults. Collectors can choose whether to keep records for removed photos.

### If an ID has to change

For a spelling correction, edit just the `name`. My Ideals uses collection and photo IDs to find existing records. Keep the template's own `id` stable too. Changing it causes an ID mismatch when existing profiles load.

Suppose you rename the collection above from `2026-live` to `2026-special`. Change the collection ID and the image folder name, then update `revision` and add `migrations` at the top level of the template.

```json
{
  "revision": 2,
  "migrations": [
    {
      "revision": 2,
      "operations": [{ "type": "replace-in-id", "from": "2026-live", "to": "2026-special" }]
    }
  ]
}
```

`replace-in-id` replaces every occurrence of the text in selected member IDs, collection IDs and photo IDs in the profile. Check for unintended matches and IDs that would become identical. The operation leaves the template ID and custom field IDs alone.

When upgrading, the app applies rules newer than the profile's saved revision, in ascending order. Keep older rules for collectors who skip releases. The first load (revision 0) skips migrations.

## Troubleshooting

For `HTTP 404`, check the file path. If the response contains HTML, check that you copied the direct file URL. For `Invalid template`, follow the path in the error. For example, `collections[0].items[1].id` points to the ID of the second photo in the first collection. Indices start at zero.

See the source for [validation](../../src/domain/template/schema.ts), [image URLs](../../src/contexts/template.ts), [template loading](../../src/services/fetchTemplate.ts), [ID migrations](../../src/services/templateMigration.ts) and [profile updates](../../src/services/syncProfile.ts).

<details>
<summary>How a profile stores the records for a template</summary>

The [profile format](../../src/domain/profile/schema.ts) changed in My Ideals 1.4.0. Templates still use `version: 1`. A profile now uses `version: 2` and stores each photo at `collections[collectionId][itemId]`.

| Profile mode | Example record                 |
| ------------ | ------------------------------ |
| `standard`   | `true`                         |
| `count`      | `-2`                           |
| `custom`     | `{ "owned": 3, "hold": true }` |

In the [trade example](../../sample/profile-trade.json), `customFields` defines the editable fields and their defaults. Missing values use those defaults. `computedFields` stores the calculation rules introduced in 1.5.0. The app calculates the number of spares from the collection each time it needs it, so the result doesn't appear in the saved photo record.

</details>

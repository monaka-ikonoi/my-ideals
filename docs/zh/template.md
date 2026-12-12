# 制作生写真模板

[English](../en/template.md) | [日本語](../ja/template.md) | [中文](../zh/template.md) · [返回使用说明](../../README.zh.md)

模板是一份 JSON 文件，列出每个合集有哪些成员、每个成员有哪些款式。持有几张、想求几张、要留几套，都由使用者记在自己的档案里。想用[自定义模式](./custom-mode.md)，可以直接沿用现有模板。

## 先打开示例看看

在 [My Ideals](https://my-ideals.notequal.me/) 点 **新建档案**，粘贴下面的地址。对照[示例文件](../../sample/template.json)就能看到，`members` 对应成员选择按钮，`collections` 对应合集，`items` 里的每一项对应一款照片。

```text
https://raw.githubusercontent.com/monaka-ikonoi/my-ideals/refs/heads/main/sample/template.json
```

示例使用 `"imageResourceType": "inline"`，在每款照片的 `image` 里直接填完整的图片链接。如果图片分散在不同网站，或文件名没什么规律，用这种写法最方便。

## 把图片按合集放在同一目录下

如果能自己安排目录和文件名，选 `baseUrl` 就不用逐张填链接了。下面给井野もちこ的「2026 特別公演」加上ヒキ、チュウ、ヨリ三款。发布前，把 `imageBaseUrl.root` 换成自己存放图片的地址。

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

### 图片怎么命名

按上面的写法，`https://example.com/photos/2026-live/` 里应该有三个文件。

| 款式   | 文件名                       |
| ------ | ---------------------------- |
| ヒキ   | `hiki.8d7e64a32f190bc5.webp` |
| チュウ | `chuu.webp`                  |
| ヨリ   | `yori.webp`                  |

- `imageBaseUrl.root` 是图片根目录的 URL，`format` 可以填 `jpg`、`png` 或 `webp`。还可以在 `fallback` 里填一个备用图片地址，加载失败时会用到。
- 默认地址是 `{root}/{collection.id}/{item.id}.{format}`。如果某张照片单独填了 `image`，应用会优先使用这个链接。
- `imageHash` 可以省略。填了就要像上面的ヒキ一样，把它写进文件名里。格式为 16～64 位小写十六进制字符，比如取最终上传文件的 SHA-256 的前 16 位。
- 带哈希的图片会优先从缓存读取。替换图片时，先用新哈希命名并上传文件，再更新 JSON。只改模板的 `revision` 不会改变图片地址。

## 添加成员、合集和照片

| 项目 | 怎么填                                                                                                                                                               |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 模板 | 保留示例中的 `magic` 和 `version`。给模板起一个 `id` 和显示名称 `name`，整数 `revision` 从 1 开始。还可以填说明 `description`、作者 `author` 和项目主页地址 `link`。 |
| 成员 | 在 `members` 里给每个成员写一个不同的 `id`，再填显示名 `name`。                                                                                                      |
| 合集 | 在 `collections` 里为每个合集填写 `id`、`name` 和照片列表 `items`。同一模板里有两个合集 ID 相同，模板会加载失败。                                                    |
| 照片 | 每款都要填 `id`、`name` 和 `member`。同一合集里的照片 ID 不能重复，到了下一个合集可以继续用 `hiki`。                                                                 |
| 搜索 | 搜索框会匹配合集名。想让人也能搜到简称或罗马字，可以给合集加 `searchTerms`，填一个或多个非空字符串。不需要时省略整个字段，留空数组会报错。                           |

**同一合集里，属于同一成员的照片算一套。** 如果把ヒキ、チュウ、ヨリ拆成三个合集，应用会把每一款都单独算作一套。

双人合照可以写成 `"member": ["mochiko", "aoi"]`，数组里至少要有一个成员 ID。请先在 `members` 里登记这些成员。筛选其中任何一人都能看到这张合照，它也会计入两个人各自的成套数。想让大合照单独成套，可以添加一个叫「集合」的成员，给大合照只填这个 ID。

### 比例和列数

模板和合集都可以设置 `layout`。合集里单独指定的那一项会覆盖模板设置，其余沿用模板的值。

- `aspectRatio` 用两个正整数表示宽高比，默认是 `"7/10"`，也兼容旧写法 `[7, 10]`。横版照片可以加 `"rotated": true`，宽高比会倒过来，排版时占两列。
- `columns` 填 1～3 个正整数，依次对应屏幕宽度小于 768px、768px 到不足 1536px、1536px 及以上，默认是 `[3, 6, 9]`。省略第二、三项时，分别按第一项的 2 倍、3 倍补齐。比如 `[4, 7]` 会补成 `[4, 7, 12]`。生成图片用第三项。

## 发布和更新

1. 先上传图片，再发布模板。如果跨域托管，检查 JSON 和图片的 CORS 设置，确保浏览器能从 My Ideals 读取两者。
2. 在 **新建档案** 里粘贴 JSON 文件的直链，试试显示、搜索和生成图片。确认无误后，把这个链接分享出去。放在 GitHub 上可以用本文开头示例那样的 Raw 链接。
3. 每次更新都把 `revision` 加 1，发布到同一地址。下次打开档案时，应用会列出新增或移除的照片。新增照片按档案里各字段的默认值初始化，移除的照片由用户决定是否保留记录。

### 已发布的 ID 必须改怎么办？

只是修正显示名，改 `name` 就够了。应用靠合集 ID 和照片 ID 找回原来的记录。模板自身的 `id` 也要保持不变，否则已有档案加载时会提示 ID 不匹配。

比如要把示例的合集 ID 从 `2026-live` 改成 `2026-special`，除了修改合集的 `id` 和图片目录名，还要在模板最外层更新 `revision` 并加上 `migrations`。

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

`replace-in-id` 会在档案选中的成员 ID、合集 ID 和照片 ID 里替换所有匹配的字符串。发布前检查一下会不会误改别的 ID，或者把两个 ID 改成同一个。模板自身的 ID 和用户自定义的字段 ID 都不受影响。

升级时，应用按版本从小到大执行所有比档案当前 `revision` 更新的规则。有人会跳过中间几次更新，所以请保留旧规则。首次加载（档案里的模板版本为 0）会跳过迁移。

## 模板加载失败时

`HTTP 404` 可以先检查文件路径。如果返回的是 HTML，看看是不是复制了网页的地址。遇到 `Invalid template`，可以顺着报错里的路径找。例如 `collections[0].items[1].id` 指向第一个合集里第二款照片的 ID，方括号里的序号从 0 开始。

相关实现见[格式校验](../../src/domain/template/schema.ts)、[图片地址拼接](../../src/contexts/template.ts)、[模板加载](../../src/services/fetchTemplate.ts)、[ID 迁移](../../src/services/templateMigration.ts)和[档案同步](../../src/services/syncProfile.ts)。

<details>
<summary>档案里怎么保存每张照片的记录？</summary>

My Ideals 1.4.0 更新了[档案格式](../../src/domain/profile/schema.ts)。模板仍然用 `version: 1`，档案用 `version: 2`。每款照片的记录都在 `collections[合集 ID][照片 ID]` 里。

| 档案模式   | 一款照片的记录示例             |
| ---------- | ------------------------------ |
| `standard` | `true`                         |
| `count`    | `-2`                           |
| `custom`   | `{ "owned": 3, "hold": true }` |

在[交换用示例档案](../../sample/profile-trade.json)里，`customFields` 定义了可编辑的字段和默认值。记录里缺少某个字段时，应用会读取它的默认值。1.5.0 新增的 `computedFields` 保存计算规则。「譲」的张数随同一合集里的持有数变化，档案里无需为每款照片再存一遍计算结果。

</details>

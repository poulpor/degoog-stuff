# ibou-api-search

You'll need an API key, which you can get at https://platform.ibou.com/fr<br>

⚠️ IMPORTANT 

This ibou API is reserved for professionals holding a valid VAT number. Any use outside a professional context is strictly forbidden.
Every account holder must be a professional or represent a registered company.<br>
Non-compliant use may lead to account suspension.

## Usage
For a degoog web engine, use /v1/results (default `results` in plugin's settings): it already returns the host, URL, title, snippet, and language for 2 units per call. /v1/passage adds the most relevant passage but costs 3 units, while /v1/page costs 5 units.

## ibou units remaining

The ibou engine exposes a protected endpoint that returns the last `X-Units-Remaining` value received after a successful ibou search.

```text
GET /api/engine/poulpor-degoog-stuff-ibou-api-search/units-remaining
```

Example response:

```json
{
  "remaining": 62,
  "updatedAt": 1796746566036
}
```

| Field | Meaning |
|---|---|
| `remaining` | Number of ibou units remaining after the last successful ibou search |
| `updatedAt` | Unix timestamp, in milliseconds, of the last successful ibou search that updated the value |

## Add it to Notification Center

In **Notification Center** plugin, add an API monitor with these values, for example:

| Field | Value |
|---|---|
| Name | `ibou units remaining` |
| degoog endpoint | `/api/engine/poulpor-degoog-stuff-ibou-api-search/units-remaining` |
| HTTP method | `GET` |
| JSON path | `remaining` |
| Condition | `<` |
| Alert value | `100` |
| Display unit | `count` |
| Severity | `warning` |
| Notification details | `NameValue` |
| Notification link | `/settings/engines` |
| Check interval | `30` |

This creates a warning notification when the remaining ibou balance falls below 100 units.

## Important

This is not a live balance counter. The value is updated only after a successful ibou search performed through Degoog. If you use your ibou API key elsewhere, the value shown here will not change until the next successful ibou search.

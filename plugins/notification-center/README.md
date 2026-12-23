# Notification Center

A degoog plugin that adds a notification icon next to the `/settings` "cog" icon. It collects notifications related to available degoog updates, plugin updates, unavailable proxies, and custom API monitors. 
<br>

> [!IMPORTANT]
> An API playground was introduced in [degoog v1.3.0](https://github.com/degoog-org/degoog/releases#release-1.3.0) to experiment with and test endpoint responses. Enable it in `degoog settings > Server > API key > API playground`.<br>You can use this plugin to take advantage of these newly documented API routes and easily create your own notifications.

❗**The notification icon remains hidden when degoog indicates that the current user is not authorized to access the protected routes used by the plugin.**<br>

## Built-in notifications
- **degoog updates** — Compares the installed version against the latest stable version advertised by degoog, not the develop version.
- **Plugin updates** — counts installed plugins with an available update.<br>
- **Proxy status** — reports proxies that fail the configured ping check.<br><br>
- **Integrated search engine API monitors** - [official Brave Search API engine](https://degoog-org.github.io/community-extensions/#/extension/github.com/degoog-org/official-extensions/engines/brave-api-search), Exa, Firecrawl, ibou, Linkup, Parallel, Staan, and Tavily API engines from my [pmc-degoog-extensions](https://degoog-org.github.io/community-extensions/#/?repos=github.com%2Fpoulpor%2Fdegoog-stuff) store are automatically monitored. Each has a setting with an alert value field (numeric, blank = display only) and a "Text after the value" if you want to add some extra description."

    Threshold behavior:<br>
    blank threshold => "info" notification, the value is simply displayed and will never trigger a "warning" notification<br> 
    filled threshold => switches to "warning" when the condition is met.<br> 
    The condition is hardcoded: `<` for balances, `>` for Brave and Exa. Decimal numbers are not supported for Linkup.<br>

    
    Routes returning 401, 403, or 404: ignored, for example, for a disabled or not installed engine.<br>
    Exa: **MONITORING NOT TESTED YET**, The API returns an expense in dollars (`total_cost_usd`), not a remaining balance. It requires a Team Management service key, which must be requested from Exa via email.<br><br>
    **Interval: 15 minutes for these monitors.**<br>


    ## "API monitors" list: manual monitors remain possible. A manual rule active on the same endpoint and the same JSON path will override the integrated monitor. A disabled rule with the same name and endpoint will be ignored.

# Settings<br>
## Notification icon
Choose the icon shown in the header. Check https://fontawesome.com/search?q=notification&ic=free-collection for visuals.
Available icons are `bell solid/regular`, `message solid/regular`, `comment solid/regular`, `comment-dots solid/regular`, `envelope solid/regular`.

## API monitors

**API monitors** let you watch degoog endpoints and create a notification when a configured condition is met.<br>Each monitor has its own check interval. Checks are scheduled independently: a monitor set to 5 minutes is checked approximately every 5 minutes, even if another monitor is set to 30 minutes or 1 hour.

### Available settings

| Field | Description |
|---|---|
| **Monitoring** | Use ✔️ to enable a monitor and ❌ to disable it without deleting its settings. |
| **Name** | The monitor name shown in the notification. |
| **Icon** | optional, Font Awesome classes, fa-database, fa-triangle-exclamation, ... |
| **Badge count** | ⓵ Include in badge count / ⓿ (see more details below). |
| **degoog endpoint** | The relative Degoog API endpoint to request, for example `/healthz` (see more details below). |
| **HTTP method** | The request method: `GET` or `POST`. |
| **JSON path** | The JSON property to inspect, for example `ok`, `data.status`, or `items[0].updateAvailable` (see more details below). |
| **Condition** | The comparison operator: `none`, `>`, `>=`, `<`, `<=`, `==`, or `!=` (see more details below). |
| **Alert value** | The value compared with the JSON value. |
| **Keep showing the value as info while the condition is not met (ignored if Condition is none)** | `yes`, `no`. |
| **Display unit** | Optional cosmetic formatting for the value shown in the notification (see more details below). |
| **Text after the value** | add some informative text after the value (e.g., "credits left," "€," "units spent", etc). |
| **Severity** | The notification severity: `info`, `warning`, or `danger`. |
| **Notification details** | Controls how much information is shown in the notification (see more details below). |
| **Notification link** | The Degoog page opened when the notification is clicked (see more details below). |
| **Delay between checks** | Optional delay, in seconds, between retry attempts (see more details below). |
| **Retries** | Optional number of additional checks before creating a notification. |
| **Check interval** | The interval, in minutes, at which this monitor is checked (see more details below). |

**Badge count**<br>Monitors marked ⓵ increment the numbered badge on the notification icon, while ⓿ monitors remain visible in the notification panel but are ignored by the badge counter. This is useful for permanent, low-priority metrics such as remaining engine API units or indexer database stats. The default is ⓵.

**degoog endpoint**<br>This field must contain a relative path starting with `/`.<br>
Examples:<br>
```text
/healthz
/api/settings/update-check?fresh=1
/api/extensions/transports/degoog-org-official-extensions-flaresolverr-transport/test
```
<br>
External URLs are not supported. The plugin only calls routes served by degoog.<br>

**JSON path and Condition**<br>The plugin extracts a value from the JSON response using the **JSON path** field.<br>
Example response:

```json
{
  "ok": true,
  "message": "OK (200)"
}
```
<br>
To monitor the `ok` value, use:

```text
JSON path: ok
```
<br>
Available conditions:<br>
<br>

| Condition | Meaning |
|---|---|
| `always` | Always create a notification, regardless of the returned value |
| `>` | Greater than |
| `>=` | Greater than or equal to |
| `<` | Less than |
| `<=` | Less than or equal to |
| `==` | Equal to |
| `!=` | Not equal to |

Use `always` for informational monitors, such as displaying a value after each check. For alert-based monitors, use one of the comparison conditions with an `Alert value`.
<br>
To be alerted when `ok` becomes `false`:

```text
JSON path: ok
Condition: ==
Alert value: false
```

<br>
To be alerted when `ok` is not `true`:

```text
JSON path: ok
Condition: !=
Alert value: true
```

**Display unit**<br>
An optional, cosmetic setting. It only changes how the monitored value is shown in the notification; it never changes the comparison or the alert threshold.<br>
The plugin always evaluates the condition using the raw value returned by the API. For example, if an endpoint returns dbSizeBytes: 83595264, the alert is compared against that number in bytes. If Display unit is set to MiB, the notification displays 79.7 MiB.

```text
JSON path: dbSizeBytes
Condition: >
Alert value: 1073741824
Display unit: MiB
```
<br>
In this example, the alert triggers when the value exceeds 1073741824 bytes (1 GiB), while the notification shows the current size in MiB.<br>Available display units:<br>

| Value | Display |
|---|---|
| `raw` | display the API value unchanged. |
| `MiB` | convert bytes to mebibytes. |
| `GiB` | convert bytes to gibibytes. |
| `ms` | display milliseconds. |
| `s` | display seconds. |
| `min` | convert seconds to minutes. |
| `hours` | convert seconds to hours. |
| `percent` | display the value with a % suffix. |
| `fractionToPercent` | multiply a decimal value by 100 and display it as a percentage. |
| `count` | display a number with thousand separators. |

<br>
This setting is useful for readability only. It does not affect when an alert is created, its severity, retries, or notification dismissal.<br>

**Notification details**<br>This setting controls the amount of information displayed for an API-monitor notification. It is a display option only: it does not affect whether an alert is created, its severity, or its retry behavior.
| Option | Notification title | Description line |
|---|---|---|
| `Name` | `Database size` | None |
| `NameValue` | `Database size: 79.7 MiB` | None |
| `NameValueEndpoint` | `Database size: 79.7 MiB` | `/api/monitor/database-size` |
| `NameValueEndpointCondition` | `Database size: 79.7 MiB` | `/api/monitor/database-size — 79.7 MiB > 1024.0 MiB` |

The default option is `NameValueEndpoint`.

<br>

**Notification link**<br>This field defines the degoog page opened when you click a notification.<br>Examples:

```text
/settings
/settings/store
/settings/server
/settings/transports
```
<br>
For FlareSolverr, you can use:

```text
/settings/transports
```
<br>
If the field is empty, clicking the notification opens `/settings`.

**Delay and retries**<br>Some services may immediately return a temporary state before the actual check has completed.<br>
The **Delay between checks** and **Retries** settings let the plugin check an endpoint again before creating a notification.<br>
Example:

```text
Delay between checks: 5
Retries: 1
```
<br>
In this case:<br>
1. The plugin sends the first request.<br>
2. If the alert condition is met, it waits 5 seconds.<br>
3. It sends a second request.<br>
4. If the condition is still met, the notification is created.<br>
<br>
If the first check succeeds, no delay or additional request is made.
<br>
The maximum number of additional retries is 5.

**Check interval**<br>setting defines how often a monitor is checked, in minutes.<br>
Examples:

```text
1  : every minute
5  : every 5 minutes
30 : every 30 minutes
60 : every hour
```
<br>
The minimum value is 1 minute. If the field is empty or invalid, the default interval is 30 minutes.

## Dismissing a notification

Each notification can be dismissed individually using the close button.<br>
This only hides the currently displayed notification. If the issue persists, the notification will appear again at the monitor’s next check. If the issue has been resolved, it will not appear again.

## Example: FlareSolverr

To monitor a FlareSolverr transport test:

| Setting | Value |
|---|---|
| Badge count | `⓵` |
| Name | `FlareSolverr is unreachable` |
| degoog endpoint | `/api/extensions/transports/degoog-org-official-extensions-flaresolverr-transport/test` |
| HTTP method | `POST` |
| JSON path | `ok` |
| Condition | `==` |
| Alert value | `false` |
|Display unit | `raw` |
| Severity | `warning` |
| Notification details | `Name` |
| Notification link | `/settings/transports` |
| Delay between checks | `5` |
| Retries | `1` |
| Check interval | `30` |

The plugin sends a POST request to the endpoint. If the response contains `"ok": false`, it waits 5 seconds, performs another check, and creates a notification "FlareSolverr is unreachable" if the issue persists.

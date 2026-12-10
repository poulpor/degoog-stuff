# Notification Center

## !!! slopcode in test mode until further notice. It works, but expect some bugs !!!
A degoog plugin that adds a notification bell next to the `/settings` "cog" icon. It collects notifications related to available plugin updates, unavailable proxies, and custom API monitors.
It is implemented as a Bang plugin. Its client script injects the bell, notification panel, and monitoring scheduler into the degoog interface.
<br>

**The notification icon remains hidden when degoog indicates that the current user is not authorized to access the protected routes used by the plugin.**<br>

**Notification icon**<br>Choose the icon shown in the header from the **Notification icon** setting.
Available values are `bell-solid`, `bell-regular`, `message-solid`,
`message-regular`, `comment-solid`, `comment-regular`, `comment-dots-solid`,
`comment-dots-regular`, `envelope-solid`, `envelope-regular`, `warning-solid`,
and `warning-regular`.

## Built-in notifications
**Plugin updates**:<br>checks the plugin-update information exposed by degoog every 10 minutes, when returning to the tab, and when opening the notification panel.
It reads the currently available store data through `/api/store/items` and shows a notification when an installed plugin has an update available.
The plugin also asks degoog to refresh its configured store repositories through `/api/store/repos/refresh` at most once every 4 hours. The exact external Git requests and server-side caching behavior are managed by degoog.<br>
-Local update check frequency: every 10 minutes.
-Store repository refresh frequency: at most every 4 hours.


**Unavailable proxies**:<br>the plugin checks the status of the proxies configured in degoog.
-Frequency: every 10 minutes, when returning to the tab, and when opening the notification panel.
-A notification is shown when at least one configured proxy does not respond correctly.

## API monitors

**API monitors** let you watch degoog endpoints and create a notification when a configured condition is met.<br>Each monitor has its own check interval. Checks are scheduled independently: a monitor set to 5 minutes is checked approximately every 5 minutes, even if another monitor is set to 30 minutes or 1 hour.

### Available settings

| Field | Description |
|---|---|
| **Badge count** | ⓵ Include in badge count / ⓿ Exclude from badge count. |
| **Name** | The monitor name shown in the notification. |
| **degoog endpoint** | The relative Degoog API endpoint to request, for example `/healthz`. |
| **HTTP method** | The request method: `GET` or `POST`. |
| **JSON path** | The JSON property to inspect, for example `ok`, `data.status`, or `items[0].updateAvailable`. |
| **Condition** | The comparison operator: `always`, `>`, `>=`, `<`, `<=`, `==`, or `!=`. |
| **Alert value** | The value compared with the JSON value. |
| **Display unit** | Optional cosmetic formatting for the value shown in the notification. |
| **Severity** | The notification severity: `info`, `warning`, or `danger`. |
| **Notification details** | Controls how much information is shown in the notification. |
| **Notification link** | The Degoog page opened when the notification is clicked. |
| **Delay between checks** | Optional delay, in seconds, between retry attempts. |
| **Retries** | Optional number of additional checks before creating a notification. |
| **Check interval** | The interval, in minutes, at which this monitor is checked. |

**Badge count**<br>Each API monitor includes a Badge setting: ⓵ Include in badge count or ⓿ Exclude from badge count. Monitors marked ⓵ increment the numbered badge on the bell, while ⓿ monitors remain visible in the notification panel but are ignored by the badge counter. This is useful for permanent, low-priority metrics such as remaining ibou units or indexer database size. The default is ⓵, and the previous yes / no values remain compatible, with no treated as ⓿.

**degoog endpoint**<br>This field must contain a relative path starting with `/`.<br>
Examples:<br>
```text
/healthz
/api/engine/degoog-org-official-extensions-reddit/cookie-status
/api/extensions/transports/degoog-org-official-extensions-flaresolverr-transport/test
```
<br>
External URLs are not supported. The plugin only calls routes served by degoog.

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

# degoog stuff

A collection of plugins vibe-developed to customize degoog.

## Installation

To use these plugins, install them via the degoog Store:

1. Open **Settings → Store** on your degoog instance.
2. Add this repository: `https://github.com/poulpor/degoog-stuff`
3. Install the desired plugins from the list below.

## Plugins

| Name | Description |
| :--- | :--- |
| [**Plugins Update Notifier**](https://github.com/poulpor/degoog-stuff/blob/main/plugins/plugins-update-notifier) | Adds a notification icon next to the settings gear to indicate when updates are available for your installed plugins. |
| [**Animated Background**](https://github.com/poulpor/degoog-stuff/blob/main/plugins/animated-background) | Displays a video as the main homepage background. |
| [**International days Unesco / UN**](https://github.com/poulpor/degoog-stuff/blob/main/plugins/international-days-unesco-un) | Displays the UNESCO and United Nations international days for the current date. |
| [**Plugins Update Notifier**](https://github.com/poulpor/degoog-stuff/blob/main/plugins/notification-center) | A degoog plugin that adds a notification bell next to the /settings "cog" icon. It collects notifications related to available plugin updates, unavailable proxies, and custom API monitors. |
## Technical Details

### Plugins Update Notifier
*   **Functionality:** Periodically checks for updates for your installed plugins.
*   **Security:** Visible only to admins (if `DEGOOG_SETTINGS_PASSWORDS` is set).
*   **Refresh Rate:** At the moment, repos are checked every 6 hours, local check runs every 10 minutes.

### Animated Background
*   **Functionality:** Serves a looping MP4 video on the homepage.
*   **Storage:** The remote video is stored in `data/animated-background/animated_background.mp4`. You can add your own local videos in `data/animated-background/my_live_wallpapers` and set a delay to display them randomly.
*   **Limitations:** Does not support private URLs or links to platforms like YouTube.

### International days Unesco / UN
*   **Functionality:** Displays International Days and Weeks based on UNESCO/UN calendars.
*   **Languages:** Supports English, French, Spanish, Italian, and Polish. Select your language in the plugin's settings.
*   **Positioning:** Can be displayed above/below sidebar, or within the knowledge panel.

# International days Unesco / United Nations

A degoog plugin that displays the UNESCO and United Nations international day(s) for today.

## Features

- Displays today’s international days.
- Supports UNESCO and United Nations days and weeks.
- Lets users choose the display language in the plugin settings (English, French, Spanish, Italian, and Polish).
- Can be displayed above/below the sidebar or in the knowledge panel.
- Shows the number of international days in the panel title or a message when no international day is scheduled today.
- Provides a smooth expand and collapse animation in the sidebar positions.

## Configuration

In the plugin settings, choose the display language:

- `en`: English (United Kingdom)
- `en-US`: English (United States)
- `fr`: Français
- `es`: Español
- `it`: Italiano
- `pl`: Polski

The default language is English (United Kingdom).

You can also choose the panel order, which uses the CSS `order` property to position the panel within the sidebar.

The default panel order is `-2`. Negative values move the panel up, `0` uses the default position, and positive values move it down.

## Panel positions

The plugin can be displayed in the following positions:

- `above-sidebar`
- `knowledge-panel`
- `below-sidebar`

The default position is `above-sidebar`.

### Above and below sidebar

In the `above-sidebar` and `below-sidebar` positions, the panel is collapsible.

- The panel is always closed by default.
- Click the panel title or chevron to expand it.
- Click again to collapse it.
- The panel state is not saved between page reloads or searches.
- The panel uses a smooth expand and collapse animation.

### Knowledge panel

In the `knowledge-panel` position:

- The panel is always expanded.
- It does not provide a collapsible title or chevron.

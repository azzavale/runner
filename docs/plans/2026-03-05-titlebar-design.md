# Title Bar Design

**Date:** 2026-03-05  
**Status:** Approved

## Overview

Add a dedicated, full-width title bar to the Runner app that serves as the macOS window drag region and displays the app name and workspace context.

## Design

### Component: `TitleBar`

- **File:** `src/renderer/components/layout/TitleBar.tsx`
- **Height:** 32px (matches macOS native titlebar)
- **Width:** Full window width (above sidebar + terminal panels)
- **Background:** `var(--bg-secondary)`
- **Border:** `1px solid var(--border)` on bottom
- **Left padding:** ~80px to clear macOS traffic-light buttons
- **Content:** App name "Runner" + workspace folder name (muted, smaller)
- **Drag region:** `WebkitAppRegion: drag` on the container; any interactive elements use `WebkitAppRegion: no-drag`

### Layout Change: `AppLayout`

- Place `<TitleBar>` above the `<PanelGroup>` in the flex column
- Remove the current `WebkitAppRegion: drag` and `paddingLeft: 80` from `TerminalPanel`'s tab bar

## Files Modified

| File | Change |
|------|--------|
| `src/renderer/components/layout/TitleBar.tsx` | New component |
| `src/renderer/components/layout/AppLayout.tsx` | Add `<TitleBar>` at the top |
| `src/renderer/components/terminal/TerminalPanel.tsx` | Remove drag region + 80px padding from tab bar |

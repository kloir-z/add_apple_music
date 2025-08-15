# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Microsoft Edge browser extension that automates adding songs to Apple Music playlists from JSON files. The extension works specifically on `music.apple.com` and provides a popup interface for users to upload JSON files and configure playlist settings.

## Architecture

### Core Components

- **`manifest.json`** - Extension configuration with permissions for Apple Music and file access
- **`popup.html/popup.js`** - User interface with tabbed input (file upload/text paste), playlist naming, and progress tracking
- **`content.js`** - Main automation logic that runs on Apple Music pages to search and add songs
- **`background.js`** - Service worker for extension lifecycle and message routing

### Data Flow

1. User provides JSON data via file upload OR direct text input → parsed and validated
2. Popup sends message to content script with song list and settings
3. Content script iterates through songs, searching and adding each to playlist
4. Progress updates sent back to popup via chrome.runtime messaging
5. Final results displayed in popup interface

### Song Processing

The extension supports multiple JSON formats:
- `{name, artist, album}` - primary format
- `{title, artist}` - alternative format
- `{song, artist}` - secondary format

Songs are processed sequentially with configurable delays (1000ms to 5000ms) to avoid rate limiting. Each song object is preserved internally with `name`, `artist`, and `searchQuery` properties for enhanced matching accuracy.

## Key Technical Details

### Apple Music DOM Interaction

- Uses `[data-testid="search-input__text-field"]` for search input
- Searches for songs via `[data-testid="top-search-result"]` with subtitle containing "曲"
- **Enhanced Matching**: Validates search results using `aria-label` attribute to ensure both song title and artist name match (partial string matching)
- Clicks `[data-testid="more-button"]` to open context menu
- Hovers over "プレイリストに追加" menu item to reveal playlist submenu
- Selects target playlist by `button[title="{playlistName}"]`

### Matching Accuracy Improvements

The extension now implements enhanced song matching to reduce false positives:
- Checks that search results contain "曲" (song indicator)
- Validates `aria-label` format: "song title · 曲 · artist name"  
- Performs case-insensitive partial matching for both title and artist
- Logs detailed information for debugging mismatches

### User Interface Features

The popup interface provides two input methods:

#### File Upload Mode
- Traditional file picker for JSON files
- Drag-and-drop support via file input
- File type validation (`.json` only)

#### Text Input Mode  
- Direct JSON text paste into textarea
- Real-time JSON syntax validation
- Live song count display
- Monospace font for better readability
- Placeholder with example JSON format

Both modes use the same song processing pipeline and provide identical functionality.

### Error Handling

The content script includes comprehensive error tracking with specific error categorization:
- Search field access failures
- Song not found errors  
- Context menu interaction failures
- Playlist selection errors

### Chrome Extension APIs

- Uses Manifest V3 service worker architecture
- Requires `activeTab`, `storage`, and `scripting` permissions
- Content script injection on `music.apple.com/*`
- Message passing between popup, background, and content scripts

## Development Notes

- Extension is in Japanese but variable names and comments mix Japanese and English
- No build process - uses vanilla JavaScript
- Sample data provided in `input/spotify-playlist.json` with 1000 songs
- Extensive console logging for debugging throughout the automation process
- HTML follows accessibility standards with proper `lang`, `title`, and `viewport` meta tags
- CSS uses vendor prefixes for cross-browser compatibility (e.g., `-webkit-backdrop-filter`)
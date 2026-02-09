# Flertallskalkulator

A web-based majority calculator for analyzing political constellation combinations in Norwegian councils and parliament.

## Overview

Flertallskalkulator is a single-page application that allows users to select political parties and determine if their combined representation exceeds the majority threshold in various Norwegian legislative bodies.

## Architecture

### Frontend Stack

- **HTML5** - Semantic markup for accessibility
- **CSS3** - Responsive design with CSS variables for theming
- **Vanilla JavaScript** - No frameworks

### Key Features

- **URL Parameter Support** - Council selection via query parameters: `?council={councilId}`
- **Dynamic Content Loading** - Loads council configuration and data on-demand
- **Real-time Calculation** - Instant majority threshold updates
- **Responsive Design** - Works on desktop, tablet, and mobile devices

## Project Structure

```text
├── index.html                 # Main landing page with council selection menu
├── council.html              # Generic template for council analysis (uses URL params)
├── party-constellations.html # Tool for finding all majority combinations
├── js/
│   ├── council.js           # Core logic for single council page
│   ├── party-constellations.js # Combination analysis logic
│   ├── councilConfig.js     # Council metadata (17 councils)
│   ├── partyConfig.js       # Party colors, abbreviations, logos
│   ├── navigationConfig.js  # Navigation structure (category-based)
│   ├── navigation.js        # Menu rendering and interactivity
│   └── csvParser.js         # CSV data parsing utility
├── css/
│   ├── styles.css          # Main stylesheet
│   ├── party-constellations.css # Constellation-specific styles
│   └── tokens.css          # Design tokens (colors, spacing)
├── data/
│   ├── stortinget.csv      # Parliament data
│   ├── oslo_council_member.csv # City council data
│   └── *.csv               # District council data (15 councils)
└── images/
    └── parties/            # Party logos
```

## Data Format

CSV files contain party representation data with two possible column formats:

- **Stortinget & District Councils**: `party,seats`
- **Oslo Council**: `party,members`

The parser handles both formats automatically.

## Usage

### Running Locally

```bash
# Start a local HTTP server
python3 -m http.server 8000

# Open browser to http://localhost:8000
```

### Adding a New Council

1. Add council configuration to `js/councilConfig.js`
2. Create CSV file in `data/` directory with party and seat counts
3. Add navigation links in `js/navigationConfig.js`

### Configuration Files

**councilConfig.js**: Defines all councils

```javascript
{
  id: 'council_id',           // URL parameter identifier
  name: 'Display Name',       // For UI display
  display: 'Short Name',      // Header text
  dataPath: 'data/file.csv'   // CSV location
}
```

**partyConfig.js**: Party metadata

```javascript
{
  fullName: 'Party Name',
  abbr: 'PA',              // 2-letter abbreviation
  color: '#FFFFFF',        // Hex color code
  logo: 'filename.png'     // Logo filename (optional)
}
```

## Features

### Council Calculator

- **Party Selection**: Click party cards or chips to toggle selection
- **Visual Feedback**: Selected parties displayed in color; unselected in grey
- **Real-time Results**: Automatic recalculation on any change
- **Majority Indicator**: Visual progress bar showing seat count vs. threshold
- **Action Buttons**: "Select All" / "Clear All" for quick manipulation

### Constellation Tool

- **Combination Analysis**: Generates all possible coalitions from selected parties
- **Majority Filtering**: Only shows combinations that exceed threshold
- **Sorted Results**: Combinations ordered by seat count (descending)
- **URL Support**: Can specify council via `?council={councilId}`

### Navigation

- **Category-based Menu**: Parliament, Main Councils, District Councils, Tools
- **Responsive Navigation**: Hamburger menu for mobile, dropdown for desktop
- **Dynamic Links**: All council links use URL parameters
- **Active States**: Current page highlighted in navigation

## Technical Notes

### Browser Compatibility

- Modern browsers (ES6+ support required)
- No polyfills included
- Uses CSS Grid and Flexbox for layout

### Performance Considerations

- CSV parsing done client-side
- No backend required
- Static file deployment possible
- Minimal HTTP requests (one per council data load)

### Accessibility

- Semantic HTML structure
- ARIA labels where appropriate
- Keyboard navigation support
- Color contrast compliance

## Data Sources

Seat/member counts based on official Norwegian municipal and parliamentary records. Data accuracy depends on CSV file updates.

## Development

### No Build Process

Files are served directly; no transpilation or bundling required.

### Adding Functionality

1. Core logic in `js/council.js` or `js/party-constellations.js`
2. Configuration in appropriate config file
3. Styles in `css/styles.css`
4. HTML templates in root directory

### Debugging

- Browser console logs configuration loading
- Party card elements include `data-name` and `data-seats` attributes
- Selected parties stored in Set object in JavaScript scope

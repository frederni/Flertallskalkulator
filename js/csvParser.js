// csvParser.js - Shared CSV parsing utilities

window.csvParser = {
    /**
     * Parse CSV text into an array of objects
     * @param {string} text - CSV text content
     * @returns {Array<Object>} Array of parsed objects
     */
    parse(text) {
        const lines = text.trim().split(/\r?\n/);
        if (lines.length === 0) return [];

        const [header, ...rows] = lines;
        const headers = header.split(',').map(h => h.trim());

        return rows
            .filter(row => row.trim().length > 0)
            .map(row => {
                const values = row.split(',').map(v => v.trim());
                return headers.reduce((acc, key, idx) => {
                    acc[key] = values[idx] || '';
                    return acc;
                }, {});
            });
    },

    /**
     * Fetch and parse CSV file
     * @param {string} filePath - Path to CSV file
     * @returns {Promise<Array<Object>>} Promise resolving to parsed data
     */
    async fetchAndParse(filePath) {
        const response = await fetch(filePath);
        if (!response.ok) {
            throw new Error(`Failed to fetch ${filePath}: ${response.statusText}`);
        }
        const csvText = await response.text();
        return this.parse(csvText);
    }
};

if (window.csvParser) {
    console.log('CSV parser module loaded.');
}

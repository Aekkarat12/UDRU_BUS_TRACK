// This file dynamically determines the correct backend URL.

// Get the hostname from the browser's current URL (e.g., 'localhost' or '192.168.1.15')
const hostname = window.location.hostname;

// Construct the base URL for the API server, ensuring it uses HTTPS
// because our dev server is now running in HTTPS mode.
export const API_URL = 'https://600856ac0416.ngrok-free.app';
//export const API_URL = `https://${hostname}:3001`;


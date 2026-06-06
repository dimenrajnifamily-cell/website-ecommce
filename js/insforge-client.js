import { createClient } from '@insforge/sdk';

// Initialize the InsForge client with Vite environment variables
const insforge = createClient({
  baseUrl: import.meta.env.VITE_INSFORGE_API_URL || 'https://4f3qkihk.us-east.insforge.app',
  anonKey: import.meta.env.VITE_INSFORGE_API_KEY || 'ik_e3271aea860be137a648a0b1269060a4'
});

export default insforge;
export { insforge };

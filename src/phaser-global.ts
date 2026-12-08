// Shim used by Render's `npm run build:client` to bind `import Phaser from 'phaser'` to the CDN global.
const PhaserGlobal = (globalThis as unknown as { Phaser: unknown }).Phaser;
export default PhaserGlobal;

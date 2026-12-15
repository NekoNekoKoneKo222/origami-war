// Compatibility with the existing Render service's old start command.
import('./scripts/preview.mjs').catch(e=>{console.error(e);process.exit(1);});

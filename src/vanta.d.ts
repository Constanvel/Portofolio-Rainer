declare module 'vanta/src/vanta.fog.js' {
  const FOG: (options: Record<string, unknown>) => { destroy: () => void };
  export default FOG;
}

declare module 'vanta/src/vanta.waves.js' {
  const WAVES: (options: Record<string, unknown>) => { destroy: () => void };
  export default WAVES;
}

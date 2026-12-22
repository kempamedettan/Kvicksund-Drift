// Andersson 1.10: three.js r181, WebGPU-versionen. three.core.min.js, three.webgpu.min.js och three.tsl.min.js är oförändrade
// från npm-paketet three@0.181.2 (MIT, licensen står överst i dem). Den här filen finns kvar så att alla filer kan
// fortsätta importera './three.js'. Förut låg r166 här, med WebGLRenderer.
export * from './three.webgpu.min.js'

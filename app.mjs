import { readFileSync } from 'node:fs'

function rgb(hex) {
  if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex))
    throw Error('Use six-digit hex colors such as #D9748B');
  return [1, 3, 5].map(offset => Number.parseInt(hex.slice(offset, offset + 2), 16));
}
function luminance(channels) {
  return channels.reduce((sum, channel, i) => {
    const value = channel / 255;
    const linear = value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
    return sum + [.2126, .7152, .0722][i] * linear;
  }, 0);
}
function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return a;
}
function analyze({palette, paper, recipes, minimum_contrast: minimum = 3}) {
  if (!Array.isArray(palette) || !palette.length || !Array.isArray(recipes) ||
      !Number.isFinite(minimum) || minimum < 1 || minimum > 21)
    throw Error('Provide a starting palette, recipe arrays, and a contrast target from 1 to 21');
  const base = palette.map(rgb), paperLuminance = luminance(rgb(paper));
  const colors = recipes.map(recipe => {
    if (!Array.isArray(recipe) || recipe.length !== base.length ||
        !recipe.every(value => Number.isSafeInteger(value) && value >= 0))
      throw Error('Every recipe needs one nonnegative integer per base color');
    const common = recipe.reduce(gcd, 0);
    if (!common) throw Error('A recipe cannot use zero parts of every color');
    const parts = recipe.map(value => value / common);
    const total = parts.reduce((sum, value) => sum + value, 0);
    if (total > Math.floor(Number.MAX_SAFE_INTEGER / 255))
      throw Error('The relative parts are too large to mix exactly');
    const mixed = [0, 1, 2].map(channel => Math.round(
      base.reduce((sum, color, index) => sum + color[channel] * parts[index], 0) / total));
    const hex = '#' + mixed.map(value => value.toString(16).padStart(2, '0')).join('').toUpperCase();
    const mixedLuminance = luminance(mixed);
    const contrast = (Math.max(mixedLuminance, paperLuminance) + .05) /
      (Math.min(mixedLuminance, paperLuminance) + .05);
    return {hex, parts, contrast: Number(contrast.toFixed(3)), meets_target: contrast >= minimum};
  });
  const passing_colors = [...new Set(colors.filter(color => color.meets_target).map(color => color.hex))];
  return {passing_colors, colors};
}

try {
  if (process.argv.length !== 3) throw new Error('Usage: node app.mjs input.json')
  console.log(JSON.stringify(analyze(JSON.parse(readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, '')))))
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}

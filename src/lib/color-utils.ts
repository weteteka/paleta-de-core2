// @ts-nocheck
type Palette = {
  primary: string;
  secondary: string;
  accent: string;
};

export function hexToRgb(hex: string) {
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } else if (hex.length === 7) {
    r = parseInt(hex.substring(1, 3), 16);
    g = parseInt(hex.substring(3, 5), 16);
    b = parseInt(hex.substring(5, 7), 16);
  }
  return { r, g, b };
}

export function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

export function hslToRgb(h, s, l) {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function componentToHex(c) {
  const hex = c.toString(16);
  return hex.length === 1 ? "0" + hex : hex;
}

export function rgbToHex(r, g, b) {
  return "#" + componentToHex(r) + componentToHex(g) + componentToHex(b);
}

export function getLightness(hex) {
  const { r, g, b } = hexToRgb(hex);
  const { l } = rgbToHsl(r, g, b);
  return l;
}

export function adjustLightness(hex, newLightness) {
  const { r, g, b } = hexToRgb(hex);
  const { h, s } = rgbToHsl(r, g, b);
  const newRgb = hslToRgb(h, s, newLightness);
  return rgbToHex(newRgb.r, newRgb.g, newRgb.b);
}

export function generateRandomColor() {
  const h = Math.random() * 360;
  const s = 40 + Math.random() * 30; // Saturation between 40% and 70%
  const l = 40 + Math.random() * 30; // Lightness between 40% and 70%
  const { r, g, b } = hslToRgb(h, s, l);
  return rgbToHex(r, g, b);
}

export function isValidHex(hex) {
  return /^#[0-9A-F]{6}$/i.test(hex);
}

export function getPaletteVariations(palette: Palette, count = 4): Palette[] {
  const variations: Palette[] = [];
  const baseHsl = {
    primary: rgbToHsl(...Object.values(hexToRgb(palette.primary))),
    secondary: rgbToHsl(...Object.values(hexToRgb(palette.secondary))),
    accent: rgbToHsl(...Object.values(hexToRgb(palette.accent))),
  };

  for (let i = 0; i < count; i++) {
    const lightnessShift = (i - Math.floor(count / 2)) * 5;

    const newPrimaryL = Math.min(90, Math.max(10, baseHsl.primary.l + lightnessShift));
    const newSecondaryL = Math.min(90, Math.max(10, baseHsl.secondary.l - lightnessShift));
    const newAccentL = Math.min(90, Math.max(10, baseHsl.accent.l + lightnessShift / 2));
    
    const newPrimaryRgb = hslToRgb(baseHsl.primary.h, baseHsl.primary.s, newPrimaryL);
    const newSecondaryRgb = hslToRgb(baseHsl.secondary.h, baseHsl.secondary.s, newSecondaryL);
    const newAccentRgb = hslToRgb(baseHsl.accent.h, baseHsl.accent.s, newAccentL);

    variations.push({
      primary: rgbToHex(newPrimaryRgb.r, newPrimaryRgb.g, newPrimaryRgb.b),
      secondary: rgbToHex(newSecondaryRgb.r, newSecondaryRgb.g, newSecondaryRgb.b),
      accent: rgbToHex(newAccentRgb.r, newAccentRgb.g, newAccentRgb.b),
    });
  }
  
  // Permutations
  const p1 = variations[1] ? { primary: variations[1].primary, secondary: variations[1].accent, accent: variations[1].secondary } : variations[0];
  const p2 = variations[2] ? { primary: variations[2].secondary, secondary: variations[2].primary, accent: variations[2].accent } : variations[0];
  const p3 = variations[3] ? { primary: variations[3].accent, secondary: variations[3].primary, accent: variations[3].secondary } : variations[0];

  return [variations[0], p1, p2, p3];
}

export function extractColorsFromImage(img: HTMLImageElement, colorCount = 5): string[] {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];
  
  const MAX_WIDTH = 100;
  const scale = MAX_WIDTH / img.width;
  canvas.width = MAX_WIDTH;
  canvas.height = img.height * scale;
  
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const colorMap: { [key: string]: number } = {};
  const step = 4 * 5; // Sample every 5 pixels

  for (let i = 0; i < imageData.length; i += step) {
    const [r, g, b] = [imageData[i], imageData[i + 1], imageData[i + 2]];
    const { h, s, l } = rgbToHsl(r, g, b);
    
    // Ignore very light/dark/desaturated colors
    if (l > 10 && l < 90 && s > 10) {
      const key = [Math.round(h/20)*20, Math.round(s/10)*10, Math.round(l/10)*10].join(',');
      colorMap[key] = (colorMap[key] || 0) + 1;
    }
  }

  const sortedColors = Object.keys(colorMap)
    .sort((a, b) => colorMap[b] - colorMap[a])
    .slice(0, colorCount)
    .map(key => {
        const [h,s,l] = key.split(',').map(Number);
        const {r,g,b} = hslToRgb(h,s,l);
        return rgbToHex(r,g,b);
    });

  return sortedColors;
}

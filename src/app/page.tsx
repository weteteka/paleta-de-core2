"use client";

import { useState, useEffect, useRef, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Copy, Download, Image as ImageIcon, Sparkles, Wand2, Palette, Check } from 'lucide-react';
import * as colorUtils from '@/lib/color-utils';

type Palette = {
  primary: string;
  secondary: string;
  accent: string;
};

type ColorType = keyof Palette;

export default function Home() {
  const [palette, setPalette] = useState<Palette>({
    primary: '#09316C',
    secondary: '#87CEEB',
    accent: '#FF0547',
  });
  const [variations, setVariations] = useState<Palette[]>([]);
  const [copiedColor, setCopiedColor] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    handleRandomPalette();
  }, []);

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: `${type} Copied!`,
      description: text,
    });
  };

  const handleCopyColor = (color: string) => {
    copyToClipboard(color, 'Hex code');
    setCopiedColor(color);
    setTimeout(() => setCopiedColor(null), 1500);
  };

  const handleRandomPalette = () => {
    setPalette({
      primary: colorUtils.generateRandomColor(),
      secondary: colorUtils.generateRandomColor(),
      accent: colorUtils.generateRandomColor(),
    });
    setVariations([]);
  };

  const handleImageClick = () => {
    imageInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const extracted = colorUtils.extractColorsFromImage(img);
        if (extracted.length >= 3) {
          setPalette({
            primary: extracted[0],
            secondary: extracted[1],
            accent: extracted[2],
          });
          setVariations([]);
          toast({ title: 'Colors extracted successfully!' });
        } else {
          toast({ variant: 'destructive', title: 'Could not extract enough colors.' });
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateVariations = () => {
    setVariations(colorUtils.getPaletteVariations(palette));
  };

  const handleLightnessChange = (colorType: ColorType, value: number[]) => {
    const newColor = colorUtils.adjustLightness(palette[colorType], value[0]);
    setPalette((p) => ({ ...p, [colorType]: newColor }));
  };

  const handleHexInputChange = (colorType: ColorType, value: string) => {
    if (colorUtils.isValidHex(value)) {
      setPalette((p) => ({ ...p, [colorType]: value }));
    } else {
      // Allow user to type, maybe handle this with a separate input state if needed
    }
  };

  const cssVariables = useMemo(() => {
    return `:root {
  --primary: ${palette.primary};
  --secondary: ${palette.secondary};
  --accent: ${palette.accent};
}`;
  }, [palette]);
  
  const downloadCss = () => {
    const blob = new Blob([cssVariables], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'palette.css';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const colorControls: { type: ColorType; label: string; proportion: string }[] = [
    { type: 'primary', label: 'Primary', proportion: '60%' },
    { type: 'secondary', label: 'Secondary', proportion: '30%' },
    { type: 'accent', label: 'Accent', proportion: '10%' },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center p-4 sm:p-6 lg:p-8 font-body">
      <header className="text-center mb-8">
        <h1 className="font-headline text-5xl md:text-7xl font-bold text-primary tracking-wider">Palette Pro</h1>
        <p className="text-muted-foreground mt-2 text-lg">Your intuitive color palette generator</p>
      </header>

      <div className="w-full max-w-6xl mx-auto">
        <div className="flex w-full h-[30vh] md:h-[35vh] rounded-xl overflow-hidden shadow-lg border-4 border-card">
          {colorControls.map(({ type, proportion }) => (
            <div
              key={type}
              className="relative h-full flex items-center justify-center group transition-all duration-500"
              style={{ backgroundColor: palette[type], flex: `${parseInt(proportion)}` }}
              onClick={() => handleCopyColor(palette[type])}
              role="button"
              aria-label={`Copy color ${palette[type]}`}
            >
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-2 text-center text-white">
                <span className="font-bold text-lg drop-shadow-md">{palette[type]}</span>
                <div className="flex items-center gap-2 mt-2">
                  {copiedColor === palette[type] ? <Check size={20} /> : <Copy size={20} />}
                  <span>{copiedColor === palette[type] ? 'Copied!' : 'Copy'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-8">
          {colorControls.map(({ type, label, proportion }) => (
            <Card key={type} className="overflow-hidden">
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  <span>{label}</span>
                  <span className="text-sm font-normal text-muted-foreground">{proportion}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor={`${type}-slider`} className="text-sm font-medium">Tone</Label>
                  <Slider
                    id={`${type}-slider`}
                    min={10}
                    max={90}
                    step={1}
                    value={[colorUtils.getLightness(palette[type])]}
                    onValueChange={(value) => handleLightnessChange(type, value)}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor={`${type}-hex`} className="text-sm font-medium">Hex</Label>
                  <div className="relative mt-2">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">#</span>
                    <Input
                      id={`${type}-hex`}
                      value={palette[type].substring(1)}
                      onChange={(e) => handleHexInputChange(type, `#${e.target.value}`)}
                      className="pl-6 font-mono"
                      maxLength={6}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex flex-wrap gap-4 justify-center mt-8">
          <Button onClick={handleRandomPalette} size="lg"><Sparkles className="mr-2" />Random Palette</Button>
          <Button onClick={handleImageClick} variant="secondary" size="lg"><ImageIcon className="mr-2" />Extract from Image</Button>
          <input type="file" ref={imageInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
          <Button onClick={handleGenerateVariations} variant="secondary" size="lg"><Wand2 className="mr-2" />Generate Variations</Button>
        </div>

        {variations.length > 0 && (
          <section className="mt-12">
            <h2 className="text-3xl font-headline font-bold text-center mb-6">Variations</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {variations.map((variant, i) => (
                <Card key={i} className="group/variation">
                  <CardContent className="p-4">
                    <div className="flex h-20 w-full rounded-md overflow-hidden mb-4">
                      <div style={{ backgroundColor: variant.primary, flex: 6 }} className="transition-colors"></div>
                      <div style={{ backgroundColor: variant.secondary, flex: 3 }} className="transition-colors"></div>
                      <div style={{ backgroundColor: variant.accent, flex: 1 }} className="transition-colors"></div>
                    </div>
                    <Button onClick={() => setPalette(variant)} className="w-full" variant="outline">
                      <Palette className="mr-2" /> Apply This Palette
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}
        
        <Card className="mt-12">
          <CardHeader>
            <CardTitle>Export CSS</CardTitle>
            <CardDescription>Use these CSS variables in your project.</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded-md text-muted-foreground overflow-x-auto">
              <code>{cssVariables}</code>
            </pre>
          </CardContent>
          <CardFooter className="gap-4">
            <Button onClick={() => copyToClipboard(cssVariables, 'CSS')}><Copy className="mr-2" />Copy CSS</Button>
            <Button onClick={downloadCss} variant="outline"><Download className="mr-2" />Download .css</Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}

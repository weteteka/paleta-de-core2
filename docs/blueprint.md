# **App Name**: Palette Pro

## Core Features:

- Random Palette: Generate a color palette randomly, with proportions of 60%, 30%, and 10% for primary, secondary, and accent colors.
- Image Color Extraction: Allow users to upload an image and extract the dominant colors to form a color palette based on the required percentages.
- Palette Variations: Generate four variations of the current palette, creating four groups in pairs of (60,30,10) with slightly different tones of the original colors.  Permute the colors within each variation (e.g., (1,2,3), (1,3,2), etc.) to create diverse options.
- Hex Color Input: Provide a text input for users to enter a hexadecimal color code. As the user types, update the primary, secondary and accent colors in the palette based on the input. This is applied in real-time for all three colors of the palette
- Color Range Adjustments: Implement range inputs above each color swatch to adjust the color's tone. The initial value of the range input will match the color below it, and as the range changes, so does the color's shade. Restrict range so the color does not turn to white or black, always ensuring to keep the general tonality of the color palette.
- Hex Code Copy: Enable users to copy the hexadecimal code of each color in the palette with a single click.
- CSS Generation: Generate CSS code (in hexadecimal format) for the entire palette, formatted as CSS variables within a :root block. Enable download/copy of generated CSS.

## Style Guidelines:

- Primary color: Vivid raspberry (#E30B5D), providing a focal point for the design. Its high saturation captures immediate attention.
- Background color: Soft blush (#F8D3E0). This light, desaturated background keeps focus on the foreground elements. It prevents the darker primary color from feeling overwhelming, in a dark-on-light scheme.
- Accent color: Rich burgundy (#900049), offering a complementary hue. With both colors trending toward the red side of the color wheel, the burgundy supports a more luxurious feel, and prevents the overall color scheme from becoming 'screechy'.
- Headline font: 'Belleza' (sans-serif), selected for its unique personality which will match well to art/design use-cases; for body text (if any is needed), the font choice is 'Alegreya' (serif).
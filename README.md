# Paper Marbling Palette

Create repeatable color recipes from a starting palette and compare their screen contrast against the paper color.

![Sample run from Paper Marbling Palette](docs/demo.webp)

## Run

Install Node.js 22 or newer. Run these commands from the repository root.

```sh
node app.mjs sample.json
```

Replace `sample.json` with a JSON file following the same structure. The app prints a JSON report to standard output.

Supply six-digit hex colors. Each recipe contains a nonnegative integer parts count per base color, with at least one positive part. The result reduces the recipe to its smallest integer ratio, averages sRGB channels, and compares relative luminance to paper. Actual pigments may mix differently.

## Verify

Run `python check.py` with Python 3.11 or newer after the build step when applicable. The check verifies the bundled scenario and confirms that an invalid input returns an error.

## Report field `passing_colors`

List distinct hex colors meeting the paper contrast target in first recipe order. JSON input supports UTF-8 with or without a byte order mark.

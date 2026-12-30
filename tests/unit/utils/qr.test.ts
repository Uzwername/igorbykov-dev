import { encode } from 'uqr';
import { traceQrCode, traceModulesPath } from '@/utils/qr';

describe('traceModulesPath', () => {
  it('draws each horizontal run of dark modules as one rectangle', () => {
    expect(
      traceModulesPath([
        [true, true, false, true],
        [false, true, true, false],
      ]),
    ).toBe('M0 0h2v1h-2zM3 0h1v1h-1zM1 1h2v1h-2z');
  });

  it('draws nothing for an all-light grid', () => {
    expect(traceModulesPath([[false, false]])).toBe('');
  });
});

describe('traceQrCode', () => {
  const TEXT = 'https://wa.me/34600000000';
  const { size, data } = encode(TEXT, { border: 4, ecc: 'H' });
  const code = traceQrCode(TEXT);

  // Every module the path draws, as "x,y", from its `M{x} {y}h{n}` runs.
  const drawn = new Set(
    [...code.path.matchAll(/M(\d+) (\d+)h(\d+)/g)].flatMap(([, x, y, n]) =>
      Array.from({ length: Number(n) }, (_, i) => `${Number(x) + i},${y}`),
    ),
  );

  it('matches the encoded size', () => {
    expect(code.size).toBe(size);
  });

  it('keeps a 4-module light quiet zone on every side', () => {
    const edges = [
      ...data.slice(0, 4),
      ...data.slice(-4),
      ...data.map((row) => [...row.slice(0, 4), ...row.slice(-4)]),
    ];

    expect(edges.flat().some(Boolean)).toBe(false);
  });

  it('puts the corner squares at the 3 corners inside the quiet zone', () => {
    const far = size - 4 - 7;

    expect(code.finders).toEqual([
      { x: 4, y: 4 },
      { x: far, y: 4 },
      { x: 4, y: far },
    ]);
  });

  it('leaves the corner squares out of the path', () => {
    const insideFinder = [...drawn].some((module) => {
      const [x = 0, y = 0] = module.split(',').map(Number);

      return code.finders.some(
        (finder) =>
          x >= finder.x &&
          x < finder.x + 7 &&
          y >= finder.y &&
          y < finder.y + 7,
      );
    });

    expect(insideFinder).toBe(false);
  });

  it('centres an odd-sized logo & draws no modules under it', () => {
    const { start, size: logoSize } = code.logo;

    expect(logoSize % 2).toBe(1);
    expect(start * 2 + logoSize).toBe(size);

    const underLogo = [...drawn].some((module) => {
      const [x = 0, y = 0] = module.split(',').map(Number);

      return (
        x >= start && x < start + logoSize && y >= start && y < start + logoSize
      );
    });

    expect(underLogo).toBe(false);
  });

  it('draws every other dark module', () => {
    const { start, size: logoSize } = code.logo;
    const isInside = (x: number, y: number, at: number, side: number) =>
      x >= at && x < at + side && y >= at && y < at + side;

    const missing = data.some((row, y) =>
      row.some(
        (isDark, x) =>
          isDark &&
          !drawn.has(`${x},${y}`) &&
          !isInside(x, y, start, logoSize) &&
          !code.finders.some(
            (finder) =>
              x >= finder.x &&
              x < finder.x + 7 &&
              y >= finder.y &&
              y < finder.y + 7,
          ),
      ),
    );

    expect(missing).toBe(false);
  });
});

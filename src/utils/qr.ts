import { QrCodeDataType, encode } from 'uqr';

/** The spec's quiet zone, in modules. */
const QR_BORDER = 4;
/** The three corner squares are 7×7 modules. */
const FINDER_SIZE = 7;
/**
 * The logo's share of the code's width. Error correction H restores up to
 * 30% of the data; decoding the WhatsApp code with jsQR worked with a logo
 * hiding ~15% of it (13 of 33 modules wide) and failed at ~21% (15).
 */
const LOGO_RATIO = 0.36;

/**
 * One SVG path for every dark module: each horizontal run of them becomes a
 * rectangle, 1 unit per module, so the path is drawn in a `size`-wide viewBox.
 */
export const traceModulesPath = (modules: boolean[][]) =>
  modules
    .flatMap((row, y) => {
      const runs: string[] = [];
      let start = -1;

      // One step past the end closes a run that reaches the edge.
      for (let x = 0; x <= row.length; x++) {
        const isDark = row[x] === true;

        if (isDark && start === -1) {
          start = x;
        }

        if (!isDark && start !== -1) {
          runs.push(`M${start} ${y}h${x - start}v1h-${x - start}z`);
          start = -1;
        }
      }

      return runs;
    })
    .join('');

/**
 * Odd, like every QR code's size, so the logo sits centred on whole modules.
 */
const pickLogoSize = (codeSize: number) => {
  const logoSize = Math.round(codeSize * LOGO_RATIO);

  return logoSize % 2 === 0 ? logoSize + 1 : logoSize;
};

/**
 * A QR code for `text`, with the quiet zone included. `path` leaves out the
 * corner squares (`finders`, the top-left corner of each, drawn separately so
 * they can be rounded) and the square the `logo` covers.
 */
export const traceQrCode = (text: string) => {
  const { size, data, types } = encode(text, { border: QR_BORDER, ecc: 'H' });
  const logoSize = pickLogoSize(size - 2 * QR_BORDER);
  const logoStart = (size - logoSize) / 2;

  const isUnderLogo = (x: number, y: number) =>
    x >= logoStart &&
    x < logoStart + logoSize &&
    y >= logoStart &&
    y < logoStart + logoSize;

  const modules = data.map((row, y) =>
    row.map(
      (isDark, x) =>
        isDark &&
        types[y]?.[x] !== QrCodeDataType.Position &&
        !isUnderLogo(x, y),
    ),
  );

  const farEdge = size - QR_BORDER - FINDER_SIZE;

  return {
    size,
    path: traceModulesPath(modules),
    finders: [
      { x: QR_BORDER, y: QR_BORDER },
      { x: farEdge, y: QR_BORDER },
      { x: QR_BORDER, y: farEdge },
    ],
    logo: { start: logoStart, size: logoSize },
  };
};

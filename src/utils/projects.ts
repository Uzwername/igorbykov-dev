import type { ImageMetadata } from 'astro';

const IMAGES_DIRECTORY = '/src/assets/projects/';

// Every file here reaches `dist/`, shown or not: Astro only drops an
// original once a page has transformed it. Fine once /projects/ shows them all.
const images = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/projects/*',
  { eager: true },
);

/** The image a project names in projects.json. Throws if the file is missing. */
export const getProjectImage = (fileName: string) => {
  const image = images[`${IMAGES_DIRECTORY}${fileName}`];
  if (!image) {
    throw new Error(`No project image "${fileName}" in ${IMAGES_DIRECTORY}`);
  }

  return image.default;
};

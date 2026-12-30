import cv from '@/data/cv/structured/cv.json';

/** The CV's phone number, as wa.me wants it: digits only. */
export const WHATSAPP_URL = `https://wa.me/${cv.profile.contact.phone.replaceAll(/\D/g, '')}`;

import "server-only";

import DOMPurify, { type WindowLike } from "dompurify";
import { JSDOM } from "jsdom";
import { allowedTipTapAttributes, allowedTipTapTags } from "./sanitize-config";

const dom = new JSDOM("");
const purify = DOMPurify(dom.window as unknown as WindowLike);

export const sanitizeServerHtml = (html: string): string =>
  purify.sanitize(html, {
    ALLOWED_TAGS: allowedTipTapTags,
    ALLOWED_ATTR: allowedTipTapAttributes,
    ALLOW_DATA_ATTR: false,
  });

export const sanitizeHtml = sanitizeServerHtml;

export const htmlToText = (html: string): string => {
  const clean = sanitizeServerHtml(html);
  const document = new JSDOM(clean).window.document;
  return (document.body.textContent ?? "").replace(/\s+/g, " ").trim();
};

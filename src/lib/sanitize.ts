"use client";

import DOMPurify from "dompurify";
import { allowedTipTapAttributes, allowedTipTapTags } from "./sanitize-config";

export { allowedTipTapAttributes, allowedTipTapTags } from "./sanitize-config";

export const sanitizeClientHtml = (html: string): string =>
  DOMPurify.sanitize(html, {
    ALLOWED_TAGS: allowedTipTapTags,
    ALLOWED_ATTR: allowedTipTapAttributes,
    ALLOW_DATA_ATTR: false,
  });

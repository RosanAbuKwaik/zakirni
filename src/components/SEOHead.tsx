import { useEffect } from "react";

interface SEOHeadProps {
  title?: string;
  description?: string;
  path?: string;
}

const BASE_URL = "https://attentive-organizer.lovable.app";
const DEFAULT_TITLE = "ذكّرني - أنجز مهامك بذكاء واحصل على مكافآت";
const DEFAULT_DESC = "تطبيق إدارة المهام التفاعلي الذي يحفزك على الإنجاز من خلال نظام النقاط والقلوب والمستويات.";

export function SEOHead({ title, description, path = "/" }: SEOHeadProps) {
  const fullTitle = title ? `${title} | ذكّرني` : DEFAULT_TITLE;
  const desc = description || DEFAULT_DESC;
  const url = `${BASE_URL}${path}`;

  useEffect(() => {
    document.title = fullTitle;

    const setMeta = (attr: string, key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    setMeta("name", "description", desc);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", desc);
    setMeta("property", "og:url", url);
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", desc);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (canonical) canonical.href = url;
  }, [fullTitle, desc, url]);

  return null;
}

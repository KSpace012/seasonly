import { useEffect } from 'react';

interface SeoMetaProps {
  title: string;
  description?: string;
}

export function SeoMeta({ title, description }: SeoMetaProps) {
  useEffect(() => {
    document.title = title.includes('SEASONLY') ? title : `${title} | SEASONLY`;
    if (description) {
      let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.content = description;
    }
  }, [title, description]);

  return null;
}

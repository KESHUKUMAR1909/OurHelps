import React from 'react';

interface AdMediaProps {
  videoUrl?: string;
  imageUrl?: string;
  title: string;
  className?: string;
}

function getEmbedUrl(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.toLowerCase();

    if (host.includes('youtube.com')) {
      if (u.pathname.startsWith('/embed/')) return rawUrl;
      const v = u.searchParams.get('v');
      if (v) {
        return `https://www.youtube.com/embed/${v}?autoplay=1&mute=1&loop=1&playlist=${v}&rel=0`;
      }
      const shortsMatch = u.pathname.match(/\/shorts\/([^/?]+)/);
      if (shortsMatch?.[1]) {
        const id = shortsMatch[1];
        return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&rel=0`;
      }
    }

    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      if (id) {
        return `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&rel=0`;
      }
    }

    if (host.includes('vimeo.com') && !host.includes('player.vimeo.com')) {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      if (id && /^\d+$/.test(id)) {
        return `https://player.vimeo.com/video/${id}?autoplay=1&muted=1&loop=1`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export const AdMedia: React.FC<AdMediaProps> = ({
  videoUrl,
  imageUrl,
  title,
  className = 'h-48 w-full',
}) => {
  const cleanVideo = videoUrl?.trim() || '';
  const cleanImage = imageUrl?.trim() || '';

  if (cleanVideo) {
    const embedUrl = getEmbedUrl(cleanVideo);
    if (embedUrl) {
      return (
        <div className={`relative overflow-hidden bg-stone-950 ${className}`}>
          <iframe
            src={embedUrl}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
      );
    }

    return (
      <div className={`relative overflow-hidden bg-stone-950 ${className}`}>
        <video
          key={cleanVideo}
          src={cleanVideo}
          poster={cleanImage || undefined}
          autoPlay
          muted
          loop
          playsInline
          controls
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (cleanImage) {
    return (
      <div className={`relative overflow-hidden bg-stone-900 ${className}`}>
        <img
          src={cleanImage}
          alt={title}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return null;
};

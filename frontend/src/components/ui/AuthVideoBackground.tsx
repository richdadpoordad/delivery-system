'use client';

const heroVideos = [
  { src: '/videos/hero/hero-1.webm', label: 'Delivery analytics' },
  { src: '/videos/hero/hero-2.webm', label: 'Ordering experience' },
];

export default function AuthVideoBackground() {
  const scrollingVideos = [...heroVideos, ...heroVideos, ...heroVideos, ...heroVideos];
  return (
    <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="auth-video-marquee flex h-full">
        {scrollingVideos.map((video, i) => (
          <div key={`${video.src}-${i}`} className="relative h-full w-[85vw] flex-none sm:w-[70vw] lg:w-[55vw]">
            <video
              className="h-full w-full object-cover"
              src={video.src}
              autoPlay
              muted
              loop
              playsInline
              preload={i < 2 ? 'metadata' : 'none'}
            />
            <div className="absolute inset-0 bg-[#031d2d]/20" />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#031d2d]/75 via-[#031d2d]/55 to-[#031d2d]/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#031d2d]/60 via-transparent to-[#031d2d]/30" />
      <style jsx>{`
        .auth-video-marquee {
          width: max-content;
          animation: auth-video-scroll 45s linear infinite;
          will-change: transform;
        }
        @keyframes auth-video-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .auth-video-marquee { animation: none; }
        }
      `}</style>
    </div>
  );
}

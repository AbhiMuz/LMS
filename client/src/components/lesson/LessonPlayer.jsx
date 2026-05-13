import { useEffect, useRef } from 'react';

const LessonPlayer = ({ lesson }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    return () => {
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.src = '';
        videoRef.current.load();
      }
    };
  }, []);

  const getEmbedUrl = (url) => {
    if (!url) return null;
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    return url;
  };

  const renderMedia = () => {
    if (!lesson.videoUrl) {
      return (
        <div className="aspect-video bg-gray-100 rounded-xl flex items-center justify-center">
          <p className="text-gray-400">No video available for this lesson</p>
        </div>
      );
    }

    if (lesson.fileType === 'video') {
      return (
        <div className="aspect-video bg-black rounded-xl overflow-hidden">
          <video
            ref={videoRef}
            src={lesson.videoUrl}
            controls
            controlsList="nodownload"
            className="w-full h-full"
          />
        </div>
      );
    }

    if (lesson.fileType === 'pdf') {
      return (
        <div className="w-full rounded-xl overflow-hidden border border-gray-200" style={{ height: '700px' }}>
          <iframe
            src={lesson.videoUrl}
            title={lesson.title}
            className="w-full h-full"
          />
        </div>
      );
    }

    // embed (YouTube / Vimeo)
    const embedUrl = getEmbedUrl(lesson.videoUrl);
    return (
      <div className="aspect-video bg-black rounded-xl overflow-hidden">
        <iframe
          src={embedUrl}
          title={lesson.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full"
        />
      </div>
    );
  };

  return (
    <div>
      {renderMedia()}
      {lesson.content && (
        <div className="mt-6 card p-6">
          <h3 className="font-semibold text-gray-900 mb-3">Lesson Notes</h3>
          <div className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">{lesson.content}</div>
        </div>
      )}
    </div>
  );
};

export default LessonPlayer;

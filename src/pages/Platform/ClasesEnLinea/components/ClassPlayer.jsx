import React from "react";
import PropTypes from "prop-types";
import ui from "../index.module.css";
import { buildEmbedUrl, formatDate, formatDuration } from "../utils";

const ClassPlayer = ({ videoClass }) => {
  const embedUrl = buildEmbedUrl(videoClass.vimeo_url);
  const duration = formatDuration(videoClass.duration_seconds);
  const publishedAt = formatDate(videoClass.register_date);

  return (
    <article className={ui.playerCard}>
      <div className={ui.playerFrame}>
        {embedUrl ? (
          <iframe
            key={videoClass.video_class_id}
            src={embedUrl}
            title={videoClass.video_class_title}
            frameBorder="0"
            allow="autoplay; fullscreen; picture-in-picture; clipboard-write"
            allowFullScreen
          />
        ) : (
          <div className={ui.playerError}>
            <p className="regular-parraf-14">No pudimos cargar el video de esta clase. Intenta con otra o vuelve más tarde.</p>
          </div>
        )}
      </div>
      <div className={ui.classInfo}>
        <h2>{videoClass.video_class_title}</h2>
        {(publishedAt || duration) && (
          <p className={ui.classMeta}>
            {publishedAt && <span>Publicada el {publishedAt}</span>}
            {publishedAt && duration && <span aria-hidden="true"> · </span>}
            {duration && <span>Duración {duration}</span>}
          </p>
        )}
        <p className={ui.classDescription}>{videoClass.video_class_description}</p>
      </div>
    </article>
  );
};

ClassPlayer.propTypes = {
  videoClass: PropTypes.shape({
    video_class_id: PropTypes.number,
    video_class_title: PropTypes.string,
    video_class_description: PropTypes.string,
    vimeo_url: PropTypes.string,
    duration_seconds: PropTypes.number,
    register_date: PropTypes.string,
  }).isRequired,
};

export default ClassPlayer;

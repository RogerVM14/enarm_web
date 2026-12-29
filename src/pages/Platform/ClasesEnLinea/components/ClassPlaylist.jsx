import React from "react";
import PropTypes from "prop-types";
import { FaPlay } from "react-icons/fa";
import ui from "../index.module.css";
import { formatDate, formatDuration } from "../utils";

const ClassPlaylist = ({ videoClasses, selectedId, onSelect }) => {
  return (
    <aside className={ui.playlist} aria-label="Lista de clases en línea">
      <h3 className={ui.playlistTitle}>Todas las clases ({videoClasses.length})</h3>
      <ul className={ui.playlistList}>
        {videoClasses.map((videoClass) => {
          const isSelected = videoClass.video_class_id === selectedId;
          const duration = formatDuration(videoClass.duration_seconds);
          const publishedAt = formatDate(videoClass.register_date);

          return (
            <li key={videoClass.video_class_id}>
              <button
                type="button"
                className={isSelected ? `${ui.playlistItem} ${ui.playlistItemSelected}` : ui.playlistItem}
                onClick={() => onSelect(videoClass)}
                aria-current={isSelected ? "true" : undefined}
              >
                <span className={ui.thumbnail}>
                  {videoClass.thumbnail_url ? (
                    <img src={videoClass.thumbnail_url} alt="" loading="lazy" />
                  ) : (
                    <FaPlay aria-hidden="true" />
                  )}
                  {duration && <span className={ui.thumbnailDuration}>{duration}</span>}
                </span>
                <span className={ui.playlistText}>
                  <span className={ui.playlistItemTitle}>{videoClass.video_class_title}</span>
                  {publishedAt && <span className={ui.playlistItemDate}>{publishedAt}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
};

ClassPlaylist.propTypes = {
  videoClasses: PropTypes.arrayOf(
    PropTypes.shape({
      video_class_id: PropTypes.number.isRequired,
      video_class_title: PropTypes.string,
      thumbnail_url: PropTypes.string,
      duration_seconds: PropTypes.number,
      register_date: PropTypes.string,
    })
  ).isRequired,
  selectedId: PropTypes.number,
  onSelect: PropTypes.func.isRequired,
};

export default ClassPlaylist;

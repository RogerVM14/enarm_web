import axios from "axios";
import toast from "react-hot-toast";
import { getHeaders } from "../../utils/auth/cookieSession";
import { removeSession } from "../../hooks/removeSession";

const { REACT_APP_ENARM_API_GATEWAY_URL: url } = process.env;

const PAGE_SIZE = 100;
// Tope de seguridad para no encadenar peticiones sin fin si el API responde algo inesperado.
const MAX_PAGES = 20;

export const VIDEO_CLASSES_ERRORS = {
  SUBSCRIPTION_INACTIVE: "SUBSCRIPTION_INACTIVE",
  FORBIDDEN: "FORBIDDEN",
  SESSION_EXPIRED: "SESSION_EXPIRED",
  GENERIC: "GENERIC",
};

const fetchPage = (page) =>
  axios.get(`${url}video-classes-online/get-student-video-classes`, {
    ...getHeaders(),
    params: { page, page_size: PAGE_SIZE },
  });

const isListResponse = (data, status) =>
  status === 200 &&
  ["there are video classes", "there aren't video classes"].includes(data?.status_Message) &&
  Array.isArray(data?.video_class_list);

const createError = (code) => {
  const error = new Error(code);
  error.code = code;
  return error;
};

/**
 * Devuelve TODAS las clases en linea activas (mas recientes primero),
 * pidiendo las paginas que hagan falta.
 */
export const getStudentVideoClasses = async (dispatch, navigate) => {
  try {
    const first = await fetchPage(1);
    if (!isListResponse(first.data, first.status)) throw createError(VIDEO_CLASSES_ERRORS.GENERIC);

    let videoClasses = [...first.data.video_class_list];
    const totalPages = Math.min(Number(first.data.total_pages) || 1, MAX_PAGES);

    for (let page = 2; page <= totalPages; page += 1) {
      const next = await fetchPage(page);
      if (!isListResponse(next.data, next.status)) throw createError(VIDEO_CLASSES_ERRORS.GENERIC);
      videoClasses = videoClasses.concat(next.data.video_class_list);
    }

    return videoClasses;
  } catch (error) {
    if (error?.code) throw error;

    const status = error?.response?.status;
    const message = error?.response?.data?.status_Message;

    if (status === 401) {
      removeSession(dispatch, navigate);
      toast.error("Hemos detectado una sesión activa, cerraremos esta sesión", {
        position: "bottom-right",
        duration: 3500,
      });
      throw createError(VIDEO_CLASSES_ERRORS.SESSION_EXPIRED);
    }
    if (status === 403 && message === "subscription is not active") {
      throw createError(VIDEO_CLASSES_ERRORS.SUBSCRIPTION_INACTIVE);
    }
    if (status === 403) throw createError(VIDEO_CLASSES_ERRORS.FORBIDDEN);

    throw createError(VIDEO_CLASSES_ERRORS.GENERIC);
  }
};

import React, { useContext, useEffect, useRef } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useQuery } from "react-query";
import DashboardLayout from "../../Layouts/Dashboard";
import ClassPlayer from "./components/ClassPlayer";
import ClassPlaylist from "./components/ClassPlaylist";
import ui from "./index.module.css";
import { GeneralContext } from "../../../contexts/GeneralContext";
import { ROUTES } from "../../../constants/routes";
import { selectIsGuestUserRole } from "../../../store/reducers/user/UserInformationSlice";
import { getStudentVideoClasses, VIDEO_CLASSES_ERRORS } from "../../../apis/videoClassesOnline";

// Posicion de "Clases en línea" en el menu lateral (ver Layouts/Dashboard/Aside).
const MENU_POSITION = 2;

const MESSAGES = {
  [VIDEO_CLASSES_ERRORS.SUBSCRIPTION_INACTIVE]:
    "Tu suscripción no está activa. Renueva tu plan para ver las clases en línea.",
  [VIDEO_CLASSES_ERRORS.FORBIDDEN]: "No tienes acceso a las clases en línea.",
  [VIDEO_CLASSES_ERRORS.GENERIC]: "No pudimos cargar las clases en línea. Intenta de nuevo.",
};

const ClasesEnLineaPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isGuestUser = useSelector(selectIsGuestUserRole);
  const { setGlobalMenuSelected } = useContext(GeneralContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const playerRef = useRef(null);

  useEffect(() => {
    setGlobalMenuSelected(MENU_POSITION);
  }, [setGlobalMenuSelected]);

  const {
    data: videoClasses,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery(["video-classes-online"], () => getStudentVideoClasses(dispatch, navigate), {
    enabled: !isGuestUser,
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  // Los invitados no tienen acceso a las clases en línea.
  if (isGuestUser) return <Navigate to={ROUTES.PLATAFORMA_DASHBOARD} replace />;

  const list = videoClasses || [];
  const requestedId = Number(searchParams.get("clase"));
  const selectedClass = list.find((item) => item.video_class_id === requestedId) || list[0] || null;

  const handleSelect = (videoClass) => {
    setSearchParams({ clase: String(videoClass.video_class_id) }, { replace: true });
    playerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderBody = () => {
    if (isLoading) {
      return (
        <div className={ui.state} role="status">
          <p className="regular-parraf-14">Cargando clases...</p>
        </div>
      );
    }

    if (isError) {
      const message = MESSAGES[error?.code] || MESSAGES[VIDEO_CLASSES_ERRORS.GENERIC];
      const canRetry = error?.code === VIDEO_CLASSES_ERRORS.GENERIC;
      return (
        <div className={ui.state} role="alert">
          <p className="regular-parraf-14">{message}</p>
          {canRetry && (
            <button type="button" className={ui.retryButton} onClick={() => refetch()}>
              Reintentar
            </button>
          )}
        </div>
      );
    }

    if (!selectedClass) {
      return (
        <div className={ui.state}>
          <p className="regular-parraf-14">Aún no hay clases en línea disponibles. Vuelve pronto.</p>
        </div>
      );
    }

    return (
      <div className={ui.content}>
        <div ref={playerRef} className={ui.playerColumn}>
          <ClassPlayer videoClass={selectedClass} />
        </div>
        <ClassPlaylist videoClasses={list} selectedId={selectedClass.video_class_id} onSelect={handleSelect} />
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className={ui.wrapper}>
        <section>
          <header>
            <div className={ui.containerHeader}>
              <div className={ui.headerTitle}>
                <h5>Clases en línea</h5>
                <p className="regular-parraf">Revive nuestras clases en vivo cuando quieras</p>
              </div>
            </div>
          </header>
          <div className={ui.containerBody}>{renderBody()}</div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default ClasesEnLineaPage;

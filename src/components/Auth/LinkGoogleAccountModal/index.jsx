import React, { useState, useEffect } from "react";
import {
  closeUserRemoteSession,
  linkGoogleToEnarmAccount,
  loginUser,
} from "../../../apis/auth/authApi";
import { encryptPassword } from "../../../utils/auth";
import showToast from "../../../utils/toasts/commonToasts";

const getLinkErrorMessage = (data, providerDisplayName = "Google") => {
  const sm = String(data?.status_Message || "");
  const description = String(data?.description || "");
  const p = providerDisplayName;

  if (sm === "auth token not found" || sm === "Invalid token" || sm === "Token expired") {
    return `Tu sesión ya no es válida. Inicia sesión de nuevo para vincular ${p}.`;
  }
  if (sm === "re-login is required") {
    return `Necesitas volver a iniciar sesión para poder vincular ${p}.`;
  }
  if (sm === "Firebase token expired") {
    return `Tu sesión de ${p} expiró. Intenta iniciar con ${p} nuevamente.`;
  }
  if (sm === "incorrect role for firebase link") {
    return `Tu tipo de cuenta no puede vincular ${p}.`;
  }
  if (sm === "email mismatch") {
    return `El correo de ${p} no coincide con el de tu cuenta.`;
  }
  if (sm === "firebase sub in use") {
    return `Esta cuenta de ${p} ya está vinculada a otro usuario.`;
  }
  if (sm === "account already linked") {
    return `Tu cuenta ya estaba vinculada con ${p}.`;
  }
  if (sm === "user not found") {
    return "No encontramos tu usuario para completar la vinculación.";
  }
  if (sm === "firebase_token is required") {
    return `Falta el token de ${p}. Cierra e intenta vincular de nuevo.`;
  }
  if (sm === "Unsupported Firebase sign-in provider") {
    return `Este inicio de sesión con ${p} no es compatible para vincular.`;
  }
  if (sm === "provider not found") {
    return "No se pudo identificar el proveedor de inicio de sesión.";
  }
  if (sm === "Invalid Firebase token") {
    return `No se pudo validar tu token de ${p}. Intenta nuevamente.`;
  }
  if (sm === "Firebase email not verified") {
    return `Tu correo de ${p} no está verificado.`;
  }
  if (sm === "Firebase token without sub/uid") {
    return `Tu cuenta de ${p} no devolvió un identificador válido.`;
  }
  if (sm === "firebase link failed") {
    if (description === "email_mismatch") return `El correo de ${p} no coincide con el de tu cuenta.`;
    if (description === "firebase_sub_in_use") return `Esta cuenta de ${p} ya está vinculada a otro usuario.`;
    if (description === "account_already_linked") return `Tu cuenta ya estaba vinculada con ${p}.`;
    if (description === "user_not_found") return "No encontramos tu usuario para completar la vinculación.";
    return `No se pudo vincular tu cuenta con ${p}. Intenta nuevamente.`;
  }
  if (sm.startsWith("MySQL")) {
    return `Ocurrió un error interno al vincular ${p}. Intenta más tarde.`;
  }
  return `No se pudo vincular tu cuenta con ${p}.`;
};

const linkErrorToast = (data, httpStatus, providerDisplayName = "Google") => {
  showToast.error(getLinkErrorMessage(data, providerDisplayName));
};

const LinkGoogleAccountModal = ({
  isOpen,
  onClose,
  enarmEmail,
  firebaseIdTokenRef,
  onLinkedSuccess,
  signOutFirebaseAuth,
  providerDisplayName = "Google",
}) => {
  const [step, setStep] = useState(1);
  const [linkPassword, setLinkPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setLinkPassword("");
      setShowPassword(false);
      setBusy(false);
    }
  }, [isOpen]);

  const handleCancel = () => {
    onClose();
  };

  const linkWithSession = (idToken, passwordSession) =>
    linkGoogleToEnarmAccount(idToken, passwordSession.auth_token)
      .then((linkRes) => {
        if (linkRes.data?.status_Message !== "firebase linked") {
          linkErrorToast(linkRes.data, linkRes.status, providerDisplayName);
          return;
        }
        signOutFirebaseAuth().catch(() => {});
        showToast.success(`Tu cuenta quedó vinculada con ${providerDisplayName}.`);
        onLinkedSuccess(passwordSession);
      })
      .catch((err) => {
        const st = err.response?.status;
        const data = err.response?.data;
        if (data) linkErrorToast(data, st, providerDisplayName);
        else
          showToast.error(`No se pudo vincular ${providerDisplayName}. Intenta de nuevo.`);
      });

  const handleCloseRemoteSessionAndLink = () => {
    const idToken = firebaseIdTokenRef?.current;
    if (!idToken) {
      showToast.error(
        `La sesión de ${providerDisplayName} expiró. Intenta de nuevo con el botón de ${providerDisplayName}.`,
      );
      onClose();
      return;
    }

    setBusy(true);
    closeUserRemoteSession({
      user_email: enarmEmail,
      user_password: encryptPassword(linkPassword),
      environment: "platform",
    })
      .then((res) => {
        const { status_Message, ...passwordSession } = res.data;
        if (status_Message !== "session closed remotely" || !passwordSession.auth_token) {
          showToast.error("No se pudo cerrar la otra sesión. Intenta de nuevo.");
          return;
        }
        return linkWithSession(idToken, passwordSession);
      })
      .catch(() => {
        showToast.error("Hubo un error al cerrar la otra sesión, intenta nuevamente.");
      })
      .finally(() => setBusy(false));
  };

  const handleVincular = () => {
    if (!linkPassword.trim()) {
      showToast.error("Ingresa tu contraseña de ENARM.");
      return;
    }
    const idToken = firebaseIdTokenRef?.current;
    if (!idToken) {
      showToast.error(
        `La sesión de ${providerDisplayName} expiró. Intenta de nuevo con el botón de ${providerDisplayName}.`,
      );
      onClose();
      return;
    }

    setBusy(true);
    loginUser({
      new_user_email: enarmEmail,
      new_user_password: encryptPassword(linkPassword),
      environment: "platform",
    })
      .then((res) => {
        const { status_Message, ...passwordSession } = res.data;
        if (status_Message === "invalid user") {
          showToast.error("Contraseña incorrecta.");
          return;
        }
        if (status_Message === "user logged") {
          setStep(3);
          return;
        }
        if (status_Message === "problems with last session" || status_Message === "problems with last jwt") {
          showToast.error("No pudimos validar tu sesión. Intenta de nuevo.");
          return;
        }
        if (status_Message !== "valid user" || !passwordSession.auth_token) {
          showToast.error("No pudimos verificar tu cuenta. Intenta de nuevo.");
          return;
        }

        return linkWithSession(idToken, passwordSession);
      })
      .catch((err) => {
        const data = err.response?.data;
        if (data?.status_Message === "Firebase email not verified") {
          showToast.error(`Verifica tu correo en ${providerDisplayName} antes de continuar.`);
        } else if (data?.status_Message === "Firebase token without sub/uid") {
          showToast.error(`No pudimos validar tu cuenta de ${providerDisplayName}.`);
        } else {
          showToast.error("Error al iniciar sesión. Revisa tu contraseña.");
        }
      })
      .finally(() => setBusy(false));
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[2100] flex items-center justify-center overflow-y-auto p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="link-social-modal-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/50"
        aria-label="Cerrar"
        onClick={handleCancel}
      />
      <div className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl text-left text-gray-900">
        <h2 id="link-social-modal-title" className="text-lg font-semibold text-gray-900 mb-4">
          Conecta tu cuenta con {providerDisplayName}
        </h2>

        {step === 1 ? (
          <>
            <p className="text-sm text-gray-600 mb-3 leading-relaxed">
              Ya tienes una cuenta con tu correo.
            </p>
            <p className="text-sm text-gray-600 mb-4 leading-relaxed">
              Puedes vincularla con {providerDisplayName} para iniciar sesión más rápido con un solo
              clic.
            </p>
            <p className="text-sm font-semibold text-gray-900 mb-5 leading-relaxed rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5">
              Seguirás pudiendo entrar con tu correo y contraseña como siempre.
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
                onClick={handleCancel}
                disabled={busy}
              >
                Ahora no
              </button>
              <button
                type="button"
                className="rounded-lg bg-[#05B2FA] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0397d6] disabled:opacity-60"
                onClick={() => setStep(2)}
                disabled={busy}
              >
                Continuar
              </button>
            </div>
          </>
        ) : step === 3 ? (
          <>
            <p className="text-sm text-gray-600 mb-4 leading-relaxed">
              Tu cuenta tiene una sesión activa en otro dispositivo. ¿Deseas cerrarla y vincular tu cuenta
              con {providerDisplayName} aquí?
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
                onClick={handleCancel}
                disabled={busy}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="rounded-lg bg-[#05B2FA] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0397d6] disabled:opacity-60 flex items-center justify-center gap-2"
                onClick={handleCloseRemoteSessionAndLink}
                disabled={busy}
              >
                {busy ? (
                  <>
                    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Vinculando…
                  </>
                ) : (
                  "Cerrar sesión remota y vincular"
                )}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-gray-600 mb-3">
              Confirma tu identidad con la <strong>contraseña de ENARM</strong> de esta cuenta.
            </p>
            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="link-google-pass">
              Contraseña
            </label>
            <input
              id="link-google-pass"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm mb-4"
              value={linkPassword}
              onChange={(e) => setLinkPassword(e.target.value)}
              disabled={busy}
            />
            <label className="flex items-center gap-2 text-sm text-gray-600 mb-4">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
              />
              Mostrar contraseña
            </label>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
                onClick={() => setStep(1)}
                disabled={busy}
              >
                Volver
              </button>
              <button
                type="button"
                className="rounded-lg bg-[#05B2FA] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0397d6] disabled:opacity-60 flex items-center justify-center gap-2"
                onClick={handleVincular}
                disabled={busy}
              >
                {busy ? (
                  <>
                    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Vinculando…
                  </>
                ) : (
                  "Vincular cuenta"
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LinkGoogleAccountModal;

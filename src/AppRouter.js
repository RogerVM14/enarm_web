import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
/* Landing Pages*/
import HomePage from "./pages/Landing/Home";
import UsPage from "./pages/Landing/Us";
import AboutPage from "./pages/Landing/About";
// import BlogEntryPage from "./pages/Landing/Blog/Entry";
// import TestPage from "./pages/Landing/Test";
import ContactPage from "./pages/Landing/Contact";
import PrivacyPage from "./pages/Landing/Privacy";
import AccountDeletionPage from "./pages/Landing/AccountDeletion";
import FreeTrialPage from "./pages/Landing/FreeTrial";
import LoginPage from "./pages/Auth/Login";
import RegisterPage from "./pages/Auth/Register";
import CheckoutPage from "./pages/CheckoutPage";
import CheckoutPageGratification from "./pages/CheckoutPageGratification";
import VerifyEmailCodePage from "./pages/VerifyEmailCodePage";
/* Platform */
import DashboardPage from "./pages/Platform/Dashboard";
import ResourcesPage from "./pages/Platform/Resources";
import SimulatorsPage from "./pages/Platform/Simulators";
import ClasesEnLineaPage from "./pages/Platform/ClasesEnLinea";
import AdvicePage from "./pages/Platform/Advice";
import PlanMonthPage from "./pages/Platform/PlanMonth";
import StudyGuidePage from "./pages/Platform/StudyGuide";
import AcademicProgramPage from "./pages/Platform/AcademicProgram";
import SimulatorCoursePage from "./pages/Platform/SimulatorCourse";
import CoursePage from "./pages/Platform/Course";
import ResultsPage from "./pages/Platform/Results";
import FeedbackPage from "./pages/Platform/Feedback";
import AccountPage from "./pages/Platform/Account";
/* Contexts */
import AuthProvider from "./contexts/AuthContext";
import GeneralProvider from "./contexts/GeneralContext";
import WidthProvider from "./contexts/WidthContext";
import LandingProvider from "./contexts/LandingContext";
/* Utils */
import { ROUTES } from "./constants/routes";
// import BlogPage from "./pages/Landing/Blog";
import "./css/App.css";
import CheckoutPaymentFailed from "./pages/CheckoutPaymentFailed";
import PlatformPrivateRoute from "./routes/PlatformPrivateRoute";
import { useSelector } from "react-redux";
import {
  selectEffectiveCheckoutUserId,
  selectUserCheckoutEmail,
} from "./store/reducers/user/UserInformationSlice";
import RenderComponenteIf from "./routes/RenderComponentIf";
// import PageNotFound from "./pages/PageNotFound";
import PublicRoutes from "./routes/PublicRoutes";
import ForgotPassword from "./pages/Auth/ForgoPassword";
import OTPVerification from "./pages/Auth/OTPVerification";
import PasswordReset from "./pages/Auth/PasswordReset";
import { selectIsGuestUser } from "./store/reducers/general/general";

const AppRouter = () => {
  useEffect(() => {
    function spinAround() {
      let spins = document.querySelectorAll("div.spin");

      for (let i = 0; i < spins.length; i++) {
        let windowHeight = window.innerHeight;
        let elementTop = spins[i].getBoundingClientRect().top;
        let elementVisible = 150;

        if (elementTop < windowHeight - elementVisible) {
          spins[i].classList.add("spin-around");
        } else {
          spins[i].classList.remove("spin-around");
        }
      }
    }

    function reveal() {
      let reveals = document.querySelectorAll(".reveal");

      for (let i = 0; i < reveals.length; i++) {
        let windowHeight = window.innerHeight;
        let elementTop = reveals[i].getBoundingClientRect().top;
        let elementVisible = 150;

        if (elementTop < windowHeight - elementVisible) {
          reveals[i].classList.add("active");
        } else {
          reveals[i].classList.remove("active");
        }
      }
    }

    window.addEventListener(
      "scroll",
      () => {
        reveal();
        spinAround();
      },
      { capture: true }
    );

    window.addEventListener(
      "touchmove",
      () => {
        reveal();
      },
      { capture: true }
    );
  }, []);

  const checkoutUserId = useSelector(selectEffectiveCheckoutUserId);
  const email_checkout = useSelector(selectUserCheckoutEmail);
  const isIdOnCheckout =
    checkoutUserId !== null && checkoutUserId !== undefined && checkoutUserId !== "";
  const isEmailOnCheckout = email_checkout !== null && email_checkout !== undefined && email_checkout !== "";
  const isGuestUser = useSelector(selectIsGuestUser)

  return (
    <LandingProvider>
      <AuthProvider>
        <WidthProvider>
          <GeneralProvider>
            <Routes>
              <Route
                path={ROUTES.HOME}
                index={true}
                element={
                  <PublicRoutes>
                    <HomePage />
                  </PublicRoutes>
                }
              />
              <Route
                path={ROUTES.NOSOTROS}
                element={
                  <PublicRoutes>
                    <UsPage />
                  </PublicRoutes>
                }
              />
              <Route
                path={ROUTES.SOBRE_EL_CURSO}
                element={
                  <PublicRoutes>
                    <AboutPage />
                  </PublicRoutes>
                }
              />
              {/* <Route
                    path={ROUTES.BLOG}
                    element={
                      <PublicRoutes>
                        <BlogPage />
                      </PublicRoutes>
                    }
                  />
                  <Route
                    path={ROUTES.BLOG_ENTRADA}
                    element={
                      <PublicRoutes>
                        <BlogEntryPage />
                      </PublicRoutes>
                    }
                  /> */}
              {/* <Route
                  path={ROUTES.PRUEBA}
                  element={
                    <PublicRoutes>
                      <TestPage />
                    </PublicRoutes>
                  }
                /> */}
              <Route
                path={ROUTES.CONTACTO}
                element={
                  <PublicRoutes>
                    <ContactPage />
                  </PublicRoutes>
                }
              />
              <Route
                path={ROUTES.POLITICA_PRIVACIDAD}
                element={
                  <PublicRoutes>
                    <PrivacyPage />
                  </PublicRoutes>
                }
              />
              <Route
                path={ROUTES.ELIMINACION_CUENTA}
                element={
                  <PublicRoutes>
                    <AccountDeletionPage />
                  </PublicRoutes>
                }
              />
              <Route
                path={ROUTES.LOGIN}
                element={
                  <PublicRoutes>
                    <LoginPage />
                  </PublicRoutes>
                }
              />
              <Route
                path={ROUTES.REGISTRO}
                element={
                  <PublicRoutes>
                    <RegisterPage />
                  </PublicRoutes>
                }
              />
              <Route
                path={ROUTES.REGISTRO_PRUEBA_ENARM}
                element={
                  <PublicRoutes>
                    <FreeTrialPage />
                  </PublicRoutes>
                }
              />
              <Route
                path={ROUTES.CHECKOUT}
                element={
                  <RenderComponenteIf condition={isIdOnCheckout || isGuestUser} redirectTo={ROUTES.REGISTRO}>
                    <CheckoutPage />
                  </RenderComponenteIf>
                }
              />
              <Route
                path={ROUTES.CHECKOUT_SUCCESS}
                element={
                  <RenderComponenteIf condition={isIdOnCheckout} redirectTo={ROUTES.REGISTRO}>
                    <CheckoutPageGratification />
                  </RenderComponenteIf>
                }
              />
              <Route
                path={ROUTES.CHECKOUT_FAILED}
                element={
                  <RenderComponenteIf condition={isIdOnCheckout} redirectTo={ROUTES.REGISTRO}>
                    <CheckoutPaymentFailed />
                  </RenderComponenteIf>
                }
              />
              <Route
                path={ROUTES.VERIFY_EMAIL_CODE}
                element={
                  <RenderComponenteIf condition={isEmailOnCheckout && isIdOnCheckout} redirectTo={ROUTES.REGISTRO}>
                    <VerifyEmailCodePage />
                  </RenderComponenteIf>
                }
              />
              {/* Platform */}
              <Route
                path={ROUTES.PLATAFORMA_DASHBOARD}
                element={
                  <PlatformPrivateRoute>
                    <DashboardPage />
                  </PlatformPrivateRoute>
                }
              />
              <Route
                path={ROUTES.PLATAFORMA_PLANES_ID}
                element={
                  <PlatformPrivateRoute>
                    <PlanMonthPage />
                  </PlatformPrivateRoute>
                }
              />
              <Route
                path={ROUTES.PLATAFORMA_PLANES_CONTENIDO}
                element={
                  <PlatformPrivateRoute>
                    <CoursePage />
                  </PlatformPrivateRoute>
                }
              />
              <Route
                path={ROUTES.PLATAFORMA_PLANES_RESULTADOS}
                element={
                  <PlatformPrivateRoute>
                    <ResultsPage />
                  </PlatformPrivateRoute>
                }
              />
              <Route
                path={ROUTES.PLATAFORMA_PLANES_SIMULADOR}
                element={
                  <PlatformPrivateRoute>
                    <SimulatorCoursePage />
                  </PlatformPrivateRoute>
                }
              />
              <Route
                path={ROUTES.PLATAFORMA_PLANES_RETROALIMENTACION}
                element={
                  <PlatformPrivateRoute>
                    <FeedbackPage />
                  </PlatformPrivateRoute>
                }
              />
              <Route
                path={ROUTES.PLATAFORMA_AVISO_NOVEDADES}
                element={
                  <PlatformPrivateRoute>
                    <AdvicePage />
                  </PlatformPrivateRoute>
                }
              />
              <Route
                path={ROUTES.PLATAFORMA_RECURSOS}
                element={
                  <PlatformPrivateRoute>
                    <ResourcesPage />
                  </PlatformPrivateRoute>
                }
              />
              <Route
                path={ROUTES.PLATAFORMA_SIMULADOR}
                element={
                  <PlatformPrivateRoute>
                    <SimulatorsPage />
                  </PlatformPrivateRoute>
                }
              />
              <Route
                path={ROUTES.PLATAFORMA_CLASES_EN_LINEA}
                element={
                  <PlatformPrivateRoute>
                    <ClasesEnLineaPage />
                  </PlatformPrivateRoute>
                }
              />
              <Route
                path={ROUTES.PLATAFORMA_DOCUMENTOS}
                element={
                  <PlatformPrivateRoute>
                    <StudyGuidePage />
                  </PlatformPrivateRoute>
                }
              />
              <Route
                path={ROUTES.PLATAFORMA_CUENTA}
                element={
                  <PlatformPrivateRoute>
                    <AccountPage />
                  </PlatformPrivateRoute>
                }
              />
              <Route
                path={ROUTES.PLATAFORMA_DOCUMENTOS_GUIA}
                element={
                  <PlatformPrivateRoute>
                    <StudyGuidePage />
                  </PlatformPrivateRoute>
                }
              />
              <Route
                path={ROUTES.PLATAFORMA_AVISOS_ENARM}
                element={
                  <PlatformPrivateRoute>
                    <AcademicProgramPage />
                  </PlatformPrivateRoute>
                }
              />
              <Route
                path={ROUTES.VERIFICAR_CORREO}
                element={
                  <RenderComponenteIf condition={isEmailOnCheckout} redirectTo={ROUTES.REGISTRO}>
                    <VerifyEmailCodePage />
                  </RenderComponenteIf>
                }
              />
              {/* <Route path="*" element={<PageNotFound />} /> */}
              <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
              <Route path={ROUTES.OTP_VERIFICATION} element={<OTPVerification />} />
              <Route path={ROUTES.RESTABLISH_PASSWORD} element={<PasswordReset />} />

              <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
            </Routes>
          </GeneralProvider>
        </WidthProvider>
      </AuthProvider>
    </LandingProvider>
  );
};

export default AppRouter;

/**
 * Trang Đăng nhập ứng với route "/login".
 * Nếu người dùng đã đăng nhập rồi thì tự động chuyển về trang trước đó (hoặc "/").
 */
import { Navigate, useLocation } from "react-router-dom";
import LoginForm from "../components/auth/LoginForm";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { user } = useAuth();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  // Chuyển hướng ngay nếu đã có phiên đăng nhập hiện hành
  if (user) return <Navigate to={redirectTo} replace />;

  return (
    <section className="py-8">
      <LoginForm />
    </section>
  );
}

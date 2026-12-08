/**
 * Trang Đăng nhập ứng với route "/login".
 * Nếu người dùng đã đăng nhập rồi thì tự động chuyển hướng về trang chủ ("/")
 * để tránh việc mở lại form đăng nhập thừa.
 */
import { Navigate } from "react-router-dom";
import LoginForm from "../components/auth/LoginForm";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { user } = useAuth();

  // Chặn truy cập trang login khi đã có phiên đăng nhập hiện hành
  if (user) return <Navigate to="/" replace />;

  return (
    <section className="py-8">
      <LoginForm />
    </section>
  );
}

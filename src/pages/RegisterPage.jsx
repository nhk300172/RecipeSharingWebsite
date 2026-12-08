/**
 * Trang Đăng ký tài khoản ứng với route "/register".
 * Tự động chuyển về trang chủ ("/") nếu người dùng hiện đã đăng nhập.
 */
import { Navigate } from "react-router-dom";
import RegisterForm from "../components/auth/RegisterForm";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { user } = useAuth();

  // Chuyển hướng ngay về trang chủ nếu đã đăng nhập
  if (user) return <Navigate to="/" replace />;

  return (
    <section className="py-8">
      <RegisterForm />
    </section>
  );
}

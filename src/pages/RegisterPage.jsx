import { Navigate } from "react-router-dom";
import RegisterForm from "../components/auth/RegisterForm";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { user } = useAuth();
  if (user) return <Navigate to="/" replace />;

  return (
    <section className="py-8">
      <RegisterForm />
    </section>
  );
}

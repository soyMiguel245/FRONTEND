import AuthFrame from "@/components/auth/AuthFrame";
import VerificationForm from "./VerificationForm";
export default function VerifyPage() { return <AuthFrame title="Verificar identidad" subtitle="Ingresa el código de 6 dígitos enviado a tu correo registrado."><VerificationForm/></AuthFrame>; }

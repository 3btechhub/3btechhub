import { Navigate } from "react-router-dom";
export function DefaultRoute({ to="/" }) { return <Navigate to={to} replace />; }
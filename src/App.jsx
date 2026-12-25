import Root from "./pages/Root.jsx";
import { AuthProvider } from "./auth/Auth.jsx";

export default function App() {
  return (
    <AuthProvider>
      <Root />
    </AuthProvider>
  );
}

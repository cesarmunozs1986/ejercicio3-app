import { useEffect, useState } from "react";
import Login from "./components/Login";
import Panel from "./components/Panel";
import { escucharSesion } from "./services/authService";

function App() {
  const [usuario, setUsuario] = useState(null);
  const [verificando, setVerificando] = useState(true);

  // Revisa si hay una sesion activa al abrir la app
  useEffect(() => {
    const desuscribir = escucharSesion((usuarioActual) => {
      setUsuario(usuarioActual);
      setVerificando(false);
    });
    return () => desuscribir();
  }, []);

  if (verificando) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  // Sin sesion se muestra el login, con sesion el panel
  return usuario ? <Panel usuario={usuario} /> : <Login />;
}

export default App;

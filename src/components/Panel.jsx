import { useEffect, useState } from "react";
import BarraNavegacion from "./BarraNavegacion";
import FormularioCliente from "./FormularioCliente";
import ListaClientes from "./ListaClientes";
import { cerrarSesion } from "../services/authService";
import { guardarCliente, escucharClientes } from "../services/clientesService";

// Vista principal para el usuario con sesion iniciada
function Panel({ usuario }) {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Carga los registros del usuario desde Firestore
  useEffect(() => {
    const desuscribir = escucharClientes(
      usuario.uid,
      (lista) => {
        setClientes(lista);
        setCargando(false);
      },
      () => {
        setError("No se pudieron cargar los registros.");
        setCargando(false);
      }
    );
    return () => desuscribir();
  }, [usuario.uid]);

  const manejarGuardar = (datos, foto) => guardarCliente(usuario, datos, foto);

  return (
    <>
      <BarraNavegacion email={usuario.email} onCerrarSesion={cerrarSesion} />

      <div className="container py-4">
        <div className="row g-4">
          <div className="col-12 col-lg-7">
            <FormularioCliente onGuardar={manejarGuardar} />
          </div>
          <div className="col-12 col-lg-5">
            <ListaClientes clientes={clientes} cargando={cargando} error={error} />
          </div>
        </div>
      </div>
    </>
  );
}

export default Panel;

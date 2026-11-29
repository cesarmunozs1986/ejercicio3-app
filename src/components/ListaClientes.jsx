const formatearFecha = (ms) =>
  new Date(ms).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });

// Tarjetas con los clientes registrados por el usuario
function ListaClientes({ clientes, cargando, error }) {
  return (
    <div className="card shadow-sm border-0">
      <div className="card-body">
        <h2 className="h5 card-title mb-3">
          Mis registros <span className="badge bg-primary">{clientes.length}</span>
        </h2>

        {cargando ? (
          <div className="text-center py-3">
            <div className="spinner-border spinner-border-sm text-primary" />
          </div>
        ) : error ? (
          <div className="alert alert-danger">{error}</div>
        ) : clientes.length === 0 ? (
          <p className="text-muted fst-italic mb-0">Aún no tienes registros.</p>
        ) : (
          clientes.map((cliente) => (
            <div key={cliente.id} className="card mb-3">
              <div className="row g-0">
                <div className="col-4">
                  <img
                    src={cliente.fotoUrl}
                    alt={cliente.nombre}
                    className="foto-cliente rounded-start"
                  />
                </div>
                <div className="col-8">
                  <div className="card-body py-2">
                    <h3 className="h6 card-title mb-1">{cliente.nombre}</h3>
                    <p className="card-text small mb-1">{cliente.correo}</p>
                    <p className="card-text small mb-1">
                      <span className="badge text-bg-light">{cliente.region}</span>{" "}
                      {cliente.edad} años
                    </p>
                    <p className="card-text">
                      <small className="text-muted">{formatearFecha(cliente.creado)}</small>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ListaClientes;

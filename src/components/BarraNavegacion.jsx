// Barra superior con el usuario conectado
function BarraNavegacion({ email, onCerrarSesion }) {
  return (
    <nav className="navbar navbar-dark bg-primary shadow-sm">
      <div className="container">
        <span className="navbar-brand mb-0 h1">Registro de Clientes</span>
        <div className="d-flex align-items-center gap-2">
          <span className="text-white small d-none d-sm-inline">{email}</span>
          <button className="btn btn-outline-light btn-sm" onClick={onCerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </nav>
  );
}

export default BarraNavegacion;

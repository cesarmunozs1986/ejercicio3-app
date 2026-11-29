import { Component } from "react";
import SimpleReactValidator from "simple-react-validator";
import { registrarUsuario, iniciarSesion, traducirErrorAuth } from "../services/authService";

// Pantalla para iniciar sesion o crear una cuenta
class Login extends Component {
  constructor(props) {
    super(props);
    this.state = {
      modo: "ingresar",
      email: "",
      password: "",
      confirmar: "",
      enviando: false,
      error: ""
    };

    this.validator = new SimpleReactValidator({
      autoForceUpdate: this,
      element: (mensaje) => <div className="invalid-feedback d-block">{mensaje}</div>,
      messages: {
        required: "Este campo es obligatorio.",
        email: "Ingresa un correo electrónico válido."
      },
      validators: {
        igual_password: {
          message: "Las contraseñas no coinciden.",
          rule: (val) => val === this.state.password
        }
      }
    });
  }

  manejarCambio = (e) => {
    this.setState({ [e.target.name]: e.target.value, error: "" });
  };

  // Alterna entre iniciar sesion y registrarse
  cambiarModo = () => {
    this.validator.hideMessages();
    this.validator.purgeFields();
    this.setState({
      modo: this.state.modo === "ingresar" ? "registrar" : "ingresar",
      confirmar: "",
      error: ""
    });
  };

  manejarSubmit = async (e) => {
    e.preventDefault();

    if (!this.validator.allValid()) {
      this.validator.showMessages();
      return;
    }

    const { modo, email, password } = this.state;
    this.setState({ enviando: true, error: "" });

    try {
      if (modo === "ingresar") {
        await iniciarSesion(email.trim(), password);
      } else {
        await registrarUsuario(email.trim(), password);
      }
    } catch (err) {
      this.setState({ enviando: false, error: traducirErrorAuth(err.code) });
    }
  };

  render() {
    const { modo, email, password, confirmar, enviando, error } = this.state;
    const esRegistro = modo === "registrar";

    const errorEmail = this.validator.message("email", email, "required|email");
    const errorPassword = this.validator.message("password", password, "required|min:6", {
      messages: { min: "La contraseña debe tener al menos 6 caracteres." }
    });
    const errorConfirmar = esRegistro
      ? this.validator.message("confirmar", confirmar, "required|igual_password")
      : null;

    return (
      <div className="container">
        <div className="row justify-content-center align-items-center min-vh-100 py-4">
          <div className="col-12 col-sm-10 col-md-7 col-lg-5">
            <div className="card shadow-sm border-0">
              <div className="card-body p-4">
                <h1 className="h3 text-center text-primary mb-1">Registro de Clientes</h1>
                <p className="text-center text-muted mb-4">
                  {esRegistro ? "Crea tu cuenta" : "Inicia sesión para continuar"}
                </p>

                <form onSubmit={this.manejarSubmit} noValidate>
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label">Correo electrónico</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      className={`form-control ${errorEmail ? "is-invalid" : ""}`}
                      value={email}
                      onChange={this.manejarCambio}
                      onBlur={() => this.validator.showMessageFor("email")}
                    />
                    {errorEmail}
                  </div>

                  <div className="mb-3">
                    <label htmlFor="password" className="form-label">Contraseña</label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      className={`form-control ${errorPassword ? "is-invalid" : ""}`}
                      value={password}
                      onChange={this.manejarCambio}
                      onBlur={() => this.validator.showMessageFor("password")}
                    />
                    {errorPassword}
                  </div>

                  {esRegistro && (
                    <div className="mb-3">
                      <label htmlFor="confirmar" className="form-label">Confirmar contraseña</label>
                      <input
                        id="confirmar"
                        name="confirmar"
                        type="password"
                        className={`form-control ${errorConfirmar ? "is-invalid" : ""}`}
                        value={confirmar}
                        onChange={this.manejarCambio}
                        onBlur={() => this.validator.showMessageFor("confirmar")}
                      />
                      {errorConfirmar}
                    </div>
                  )}

                  {error && <div className="alert alert-danger py-2">{error}</div>}

                  <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
                    {enviando && <span className="spinner-border spinner-border-sm me-2" />}
                    {esRegistro ? "Crear cuenta" : "Ingresar"}
                  </button>
                </form>

                <p className="text-center mt-3 mb-0">
                  {esRegistro ? "¿Ya tienes cuenta?" : "¿No tienes cuenta?"}{" "}
                  <button type="button" className="btn btn-link p-0" onClick={this.cambiarModo}>
                    {esRegistro ? "Inicia sesión" : "Regístrate"}
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default Login;

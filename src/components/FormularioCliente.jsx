import { Component } from "react";
import SimpleReactValidator from "simple-react-validator";
import regiones from "../data/regiones";

const CAMPOS_INICIALES = {
  nombre: "",
  correo: "",
  telefono: "",
  edad: "",
  region: "",
  mensaje: "",
  terminos: false,
  foto: null,
  vistaPrevia: ""
};

const TAMANO_MAXIMO = 2 * 1024 * 1024;

// Formulario de cliente con validaciones, estilos Bootstrap y foto
class FormularioCliente extends Component {
  constructor(props) {
    super(props);
    this.state = {
      ...CAMPOS_INICIALES,
      claveArchivo: 0,
      enviando: false,
      exito: "",
      error: ""
    };

    this.validator = new SimpleReactValidator({
      autoForceUpdate: this,
      element: (mensaje) => <div className="invalid-feedback d-block">{mensaje}</div>,
      messages: {
        required: "Este campo es obligatorio.",
        email: "Ingresa un correo electrónico válido.",
        integer: "Debe ser un número entero.",
        accepted: "Debes aceptar los términos y condiciones."
      },
      validators: {
        solo_letras: {
          message: "Solo se permiten letras y espacios.",
          rule: (val) => /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/.test(val)
        },
        telefono_cl: {
          message: "Ingresa un celular válido, por ejemplo +56912345678.",
          rule: (val) => /^(\+?56)?\s?9\s?\d{4}\s?\d{4}$/.test(val.trim())
        },
        imagen: {
          message: "El archivo debe ser una imagen (JPG, PNG o WEBP).",
          rule: (val) => val instanceof File && val.type.startsWith("image/")
        },
        max_2mb: {
          message: "La imagen no puede superar los 2 MB.",
          rule: (val) => val instanceof File && val.size <= TAMANO_MAXIMO
        }
      }
    });
  }

  // Libera la vista previa al desmontar el componente
  componentWillUnmount() {
    if (this.state.vistaPrevia) URL.revokeObjectURL(this.state.vistaPrevia);
  }

  manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;
    this.setState({ [name]: type === "checkbox" ? checked : value, exito: "" });
  };

  // Guarda el archivo elegido y genera la vista previa
  manejarFoto = (e) => {
    const archivo = e.target.files[0] || null;
    if (this.state.vistaPrevia) URL.revokeObjectURL(this.state.vistaPrevia);

    this.setState({
      foto: archivo,
      vistaPrevia: archivo && archivo.type.startsWith("image/") ? URL.createObjectURL(archivo) : "",
      exito: ""
    });
    this.validator.showMessageFor("foto");
  };

  manejarBlur = (e) => {
    this.validator.showMessageFor(e.target.name);
  };

  manejarSubmit = async (e) => {
    e.preventDefault();

    if (!this.validator.allValid()) {
      this.validator.showMessages();
      return;
    }

    const { nombre, correo, telefono, edad, region, mensaje, foto, vistaPrevia } = this.state;
    this.setState({ enviando: true, exito: "", error: "" });

    try {
      await this.props.onGuardar(
        {
          nombre: nombre.trim(),
          correo: correo.trim().toLowerCase(),
          telefono: telefono.trim(),
          edad: Number(edad),
          region,
          mensaje: mensaje.trim()
        },
        foto
      );

      if (vistaPrevia) URL.revokeObjectURL(vistaPrevia);
      this.validator.hideMessages();
      this.setState({
        ...CAMPOS_INICIALES,
        claveArchivo: this.state.claveArchivo + 1,
        enviando: false,
        exito: "Registro guardado correctamente."
      });
    } catch {
      this.setState({
        enviando: false,
        error: "No se pudo guardar el registro. Intenta nuevamente."
      });
    }
  };

  // Agrega la clase de error de Bootstrap si el campo no es valido
  clase = (base, error) => `${base} ${error ? "is-invalid" : ""}`;

  render() {
    const { nombre, correo, telefono, edad, region, mensaje, terminos, foto, vistaPrevia } =
      this.state;
    const { claveArchivo, enviando, exito, error } = this.state;
    const v = this.validator;

    const errores = {
      nombre: v.message("nombre", nombre, "required|solo_letras|min:3|max:50", {
        messages: {
          min: "El nombre debe tener al menos 3 caracteres.",
          max: "El nombre no puede superar los 50 caracteres."
        }
      }),
      correo: v.message("correo", correo, "required|email"),
      telefono: v.message("telefono", telefono, "required|telefono_cl"),
      edad: v.message("edad", edad, "required|integer|min:18,num|max:99,num", {
        messages: { min: "Debes ser mayor de 18 años.", max: "Ingresa una edad válida." }
      }),
      region: v.message("region", region, "required", {
        messages: { required: "Selecciona una región." }
      }),
      mensaje: v.message("mensaje", mensaje, "required|min:10|max:300", {
        messages: {
          min: "El mensaje debe tener al menos 10 caracteres.",
          max: "El mensaje no puede superar los 300 caracteres."
        }
      }),
      foto: v.message("foto", foto, "required|imagen|max_2mb", {
        messages: { required: "Debes seleccionar una foto." }
      }),
      terminos: v.message("terminos", terminos, "accepted")
    };

    return (
      <div className="card shadow-sm border-0">
        <div className="card-body p-4">
          <h2 className="h5 card-title mb-3">Nuevo cliente</h2>

          <form onSubmit={this.manejarSubmit} noValidate>
            <div className="row g-3">
              <div className="col-12">
                <label htmlFor="nombre" className="form-label">Nombre completo</label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  className={this.clase("form-control", errores.nombre)}
                  value={nombre}
                  onChange={this.manejarCambio}
                  onBlur={this.manejarBlur}
                />
                {errores.nombre}
              </div>

              <div className="col-12">
                <label htmlFor="correo" className="form-label">Correo electrónico</label>
                <input
                  id="correo"
                  name="correo"
                  type="email"
                  className={this.clase("form-control", errores.correo)}
                  value={correo}
                  onChange={this.manejarCambio}
                  onBlur={this.manejarBlur}
                />
                {errores.correo}
              </div>

              <div className="col-12 col-md-7">
                <label htmlFor="telefono" className="form-label">Celular</label>
                <input
                  id="telefono"
                  name="telefono"
                  type="tel"
                  placeholder="+56912345678"
                  className={this.clase("form-control", errores.telefono)}
                  value={telefono}
                  onChange={this.manejarCambio}
                  onBlur={this.manejarBlur}
                />
                {errores.telefono}
              </div>

              <div className="col-12 col-md-5">
                <label htmlFor="edad" className="form-label">Edad</label>
                <input
                  id="edad"
                  name="edad"
                  type="number"
                  className={this.clase("form-control", errores.edad)}
                  value={edad}
                  onChange={this.manejarCambio}
                  onBlur={this.manejarBlur}
                />
                {errores.edad}
              </div>

              <div className="col-12">
                <label htmlFor="region" className="form-label">Región</label>
                <select
                  id="region"
                  name="region"
                  className={this.clase("form-select", errores.region)}
                  value={region}
                  onChange={this.manejarCambio}
                  onBlur={this.manejarBlur}
                >
                  <option value="">Selecciona una región</option>
                  {regiones.map((nombreRegion) => (
                    <option key={nombreRegion} value={nombreRegion}>
                      {nombreRegion}
                    </option>
                  ))}
                </select>
                {errores.region}
              </div>

              <div className="col-12">
                <label htmlFor="mensaje" className="form-label">Mensaje</label>
                <textarea
                  id="mensaje"
                  name="mensaje"
                  rows="3"
                  className={this.clase("form-control", errores.mensaje)}
                  value={mensaje}
                  onChange={this.manejarCambio}
                  onBlur={this.manejarBlur}
                />
                <div className="form-text text-end">{mensaje.length}/300</div>
                {errores.mensaje}
              </div>

              <div className="col-12">
                <label htmlFor="foto" className="form-label">Foto del cliente</label>
                <div className="d-flex align-items-center gap-3">
                  {vistaPrevia && (
                    <img src={vistaPrevia} alt="Vista previa" className="vista-previa rounded border" />
                  )}
                  <input
                    key={claveArchivo}
                    id="foto"
                    name="foto"
                    type="file"
                    accept="image/*"
                    className={this.clase("form-control", errores.foto)}
                    onChange={this.manejarFoto}
                  />
                </div>
                <div className="form-text">Formato JPG, PNG o WEBP, máximo 2 MB.</div>
                {errores.foto}
              </div>

              <div className="col-12">
                <div className="form-check">
                  <input
                    id="terminos"
                    name="terminos"
                    type="checkbox"
                    className={this.clase("form-check-input", errores.terminos)}
                    checked={terminos}
                    onChange={this.manejarCambio}
                  />
                  <label htmlFor="terminos" className="form-check-label">
                    Acepto los términos y condiciones
                  </label>
                  {errores.terminos}
                </div>
              </div>

              <div className="col-12">
                <button type="submit" className="btn btn-primary w-100" disabled={enviando}>
                  {enviando && <span className="spinner-border spinner-border-sm me-2" />}
                  {enviando ? "Subiendo foto y guardando..." : "Guardar cliente"}
                </button>
              </div>
            </div>
          </form>

          {exito && <div className="alert alert-success mt-3 mb-0">{exito}</div>}
          {error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}
        </div>
      </div>
    );
  }
}

export default FormularioCliente;

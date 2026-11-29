import {
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase";

const clientesRef = collection(db, "clientes");

// Sube la foto a Storage y guarda el registro en Firestore
export const guardarCliente = async (usuario, datos, foto) => {
  const nombreArchivo = foto.name.replace(/[^\w.-]/g, "_");
  const ruta = `fotos/${usuario.uid}/${Date.now()}_${nombreArchivo}`;
  const archivoRef = ref(storage, ruta);

  await uploadBytes(archivoRef, foto, { contentType: foto.type });
  const fotoUrl = await getDownloadURL(archivoRef);

  return addDoc(clientesRef, {
    ...datos,
    fotoUrl,
    fotoRuta: ruta,
    uid: usuario.uid,
    usuarioEmail: usuario.email,
    creado: Date.now(),
    fechaServidor: serverTimestamp()
  });
};

// Escucha solo los registros del usuario conectado
export const escucharClientes = (uid, onDatos, onError) => {
  const q = query(clientesRef, where("uid", "==", uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const lista = snapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => b.creado - a.creado);
      onDatos(lista);
    },
    onError
  );
};

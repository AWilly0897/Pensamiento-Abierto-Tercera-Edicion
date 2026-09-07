
document.addEventListener("submit", async function (e) {
  if (!e.target || e.target.id !== "formulario-comentario") return;
  e.preventDefault();

  const nombre = (document.getElementById("nombre")?.value || "Anónimo").trim();
  const comentario = (document.getElementById("comentario")?.value || "").trim();
  if (!comentario) return alert("Escribí un comentario");

  const fecha = new Date().toISOString();
  const articulo = document.body.dataset.articuloId || "articulo-sin-id";
  const nuevo = { fecha, nombre, articulo, comentario };

  try {
    const arr = JSON.parse(localStorage.getItem("comentariosPublicados") || "[]");
    arr.push(nuevo);
    localStorage.setItem("comentariosPublicados", JSON.stringify(arr));
  } catch (err) {
    console.error("Error guardando en localStorage:", err);
  }

  // Intento de envío al backend si existe (no obligatorio para demo)
  try {
    await fetch("/api/nuevo-comentario", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, comentario, articulo })
    });
  } catch (err) {
    // silencioso: demo local sin backend no debe romper la experiencia
    console.warn("No se pudo enviar al backend:", err);
  }

  renderComentarios();
  e.target.reset();
});

function renderComentarios() {
  const lista = document.getElementById("lista-publicados");
  if (!lista) return;
  let arr = [];
  try { 
    arr = JSON.parse(localStorage.getItem("comentariosPublicados") || "[]"); 
  } catch {}
  
  const articulo = document.body.dataset.articuloId || "articulo-sin-id";
  const publicados = arr
    .filter(c => c.articulo === articulo)
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  if (publicados.length) {
    lista.innerHTML = publicados.map(c => `
      <li>
        <div class="comentario-meta">
          <strong>${escapeHtml(c.nombre)}</strong> 
          (${new Date(c.fecha).toLocaleString()})
        </div>
        <div class="comentario-texto">${escapeHtml(c.comentario)}</div>
      </li>
    `).join('');
  } else {
    lista.innerHTML = `
      <li class="sin-comentarios">
        <div class="placeholder">
          <!-- Bocadillo de chat vacío en SVG -->
          <svg width="80" height="80" viewBox="0 0 24 24" fill="#ccc" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 4h16v12H5.17L4 17.17V4zm0-2c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2H4z"/>
          </svg>
          <p style="color:#666; font-style:italic;">¡Sé el primero en comentar!</p>
        </div>
      </li>
    `;
  }
}

function escapeHtml(s) { 
  return String(s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#039;'); 
}

document.addEventListener("DOMContentLoaded", renderComentarios);


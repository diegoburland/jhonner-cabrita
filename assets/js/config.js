/* =====================================================================
   CONTENIDO EDITABLE DEL SITIO
   Todo lo que cambia con el tiempo (puntos de venta, videos, contacto)
   se edita aquí, sin tocar el HTML.
   ===================================================================== */
window.SITE = {

  /* Puntos de venta. Añade uno por línea:
     { nombre: 'Tienda', nota: 'Tapa blanda', url: 'https://…', logo: 'assets/img/logo-….svg' }
     El logo es opcional (sin él se muestra el nombre en texto).
     Mientras la lista esté vacía, la sección invita a pedir el libro por contacto. */
  compra: [
    { nombre: 'Amazon', nota: 'Tapa blanda · 144 páginas', url: 'https://www.amazon.com/dp/6280276678',
      logo: 'assets/img/logo-amazon.svg' },
    { nombre: 'Mercado Libre', nota: 'Tapa blanda · Colombia', url: 'https://www.mercadolibre.com.co/las-matematicas-el-lenguaje-de-dios/up/MCOU6153707861',
      logo: 'assets/img/logo-mercadolibre.webp' }
  ],

  /* Videos. Pega el ID de YouTube (lo que va después de "v=" en el enlace).
     Un video sin ID se muestra como espacio reservado («Próximamente»). */
  videos: [
    { tipo: 'Presentación', titulo: 'Presentación del libro', youtube: '' },
    { tipo: 'Entrevista',   titulo: 'Entrevista con el autor', youtube: '' },
    { tipo: 'Conferencia',  titulo: 'Conferencia', youtube: '' }
  ],

  /* Contacto. El formulario envía por correo (email) o, si no hay correo,
     por WhatsApp. whatsapp: número con código de país, solo dígitos. */
  contacto: {
    email: '',
    whatsapp: '',
    instagram: '',
    facebook: '',
    youtube: '',
    tiktok: ''
  }
};

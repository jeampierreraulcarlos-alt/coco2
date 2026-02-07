import React, { useState, useEffect } from 'react';
import './App.css';

// URL de tu API
const API_URL = "https://script.google.com/macros/s/AKfycbz1OSfmHheCOVzKpKEyzE_0pzvvh7-vtlBR7-6yejYqix0Iv4gMZA8_fJ4v-7HcdRj3/exec"; 

export default function App() {
  const [productos, setProductos] = useState([]);
  const [carrito, setCarrito] = useState({});
  const [busqueda, setBusqueda] = useState('');
  const [cat, setCat] = useState('Todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [procesando, setProcesando] = useState(false);
  
  const [form, setForm] = useState({ nombre: '', email: '', dir: '', zona: 0, notas: '' });

  useEffect(() => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => { setProductos(data); setLoading(false); })
      .catch(e => console.error("Error:", e));
  }, []);

  const sumar = (prod, delta) => {
    setCarrito(prev => {
      const q = (prev[prod.nombre]?.q || 0) + delta;
      if (delta > 0 && q > prod.stock) { alert("¡Sin stock suficiente!"); return prev; }
      if (q < 0) return prev;
      return { ...prev, [prod.nombre]: { q, p: prod.precio } };
    });
  };

  const itemsCarrito = Object.keys(carrito).filter(k => carrito[k].q > 0);
  const total = itemsCarrito.reduce((acc, k) => acc + (carrito[k].q * carrito[k].p), 0);
  const count = itemsCarrito.reduce((acc, k) => acc + carrito[k].q, 0);

  const enviar = async () => {
    if(!form.nombre || !form.email || !form.dir || form.zona == 0) return alert("Completa todos los datos.");
    
    setProcesando(true);
    const pedido = {
      nombre: form.nombre, email: form.email, direccion: form.dir, zona: form.zona, notas: form.notas,
      total: total + parseInt(form.zona),
      items: itemsCarrito.map(k => ({ n: `${carrito[k].q}x ${k}`, p: carrito[k].q * carrito[k].p }))
    };

    try {
      const res = await fetch(API_URL, { method: 'POST', body: JSON.stringify(pedido) });
      const data = await res.json();
      window.open(data.whatsappUrl, '_blank');
      window.location.reload();
    } catch (e) {
      alert("Error enviando. Revisa tu conexión.");
    } finally {
      setProcesando(false);
    }
  };

  const prodsFiltrados = productos.filter(p => 
    p.nombre.toLowerCase().includes(busqueda.toLowerCase()) && 
    (cat === 'Todos' || p.cat === cat)
  );

  return (
    <div className="app">
       <div className="banner">🍦 ¡Hoy 15% OFF en Sabores Premium! 🍦</div>
       
       <header>
         <h1 className="logo">Coco Baby</h1>
         <input className="search" placeholder="¿Qué dulce buscás hoy?" onChange={e => setBusqueda(e.target.value)}/>
       </header>

       <div className="tabs">
         {['Todos', 'Helados', 'Bebidas', 'Kiosco'].map(c => 
           <button key={c} className={`tab ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>
         )}
       </div>

       {/* GRILLA UNIFICADA (DISEÑO PROFESIONAL) */}
       <div className="grid">
        {loading ? (
          <p style={{ gridColumn: 'span 2', textAlign: 'center', padding: '50px 0' }}>Preparando el helado...</p>
        ) : (
          prodsFiltrados.map((p) => (
            <div className="card" key={p.nombre}>
              <img src={p.img} alt={p.nombre} />
              <div className="card-content">
                <h3>{p.nombre}</h3>
                <p className="card-price">${p.precio}</p>
                <div className="controls">
                  <button onClick={() => sumar(p, -1)}>-</button>
                  <span>{carrito[p.nombre]?.q || 0}</span>
                  <button onClick={() => sumar(p, 1)}>+</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

       {count > 0 && (
         <button className="float-btn" onClick={() => setModalOpen(true)}>
           <span>Ver Pedido ({count})</span>
           <span>${total}</span>
         </button>
       )}

       {modalOpen && (
         <div className="modal-overlay">
           <div className="modal">
             <div className="modal-header">
                <h2>Finalizar Compra</h2>
                <button onClick={() => setModalOpen(false)}>X</button>
             </div>
             
             <div className="resumen">
                {itemsCarrito.map(k => (
                  <div key={k} className="item-row">
                    <span>{carrito[k].q}x {k}</span>
                    <span>${carrito[k].q * carrito[k].p}</span>
                  </div>
                ))}
             </div>
             
             <hr/>
             <select className="field" onChange={e => setForm({...form, zona: e.target.value})}>
               <option value="0">Seleccioná Zona de Envío</option>
               <option value="500">Zona 1 ($500)</option>
               <option value="900">Zona 2 ($900)</option>
             </select>
             
             <input className="field" placeholder="Tu Nombre" onChange={e => setForm({...form, nombre: e.target.value})}/>
             <input className="field" placeholder="Tu Email" onChange={e => setForm({...form, email: e.target.value})}/>
             <input className="field" placeholder="Dirección exacta" onChange={e => setForm({...form, dir: e.target.value})}/>
             <textarea className="field" placeholder="Notas (sabores, timbre...)" onChange={e => setForm({...form, notas: e.target.value})}/>
             
             <h3 style={{textAlign:'right', color:'#E91E63'}}>Total Final: ${total + parseInt(form.zona)}</h3>
             
             <button className="btn-confirm" onClick={enviar} disabled={procesando}>
               {procesando ? 'PROCESANDO...' : 'CONFIRMAR POR WHATSAPP'}
             </button>
           </div>
         </div>
       )}
    </div>
  );
}
let tablaActual = "";
let clavePrimaria = "";
let entidadesDisponibles = [];
let moduloActual = "";

const entidadesPorModulo = {
  ventas: ["ventas", "detalleventas", "tiendas", "bicicletas"],
  rrhh: ["mecanicos"],
  facturacion: ["ventas", "detalleventas"],
  compras: ["fabricantes", "recambios", "bicicletas"]
};

fetch("../data/config.php")
.then(respuesta => respuesta.json())
.then(datos => {
  document.querySelector("h1").textContent = datos.nombre;
  document.documentElement.style.setProperty('--color_corporativo', datos.color);
});

fetch("../api/superapi.php?ruta=modulos")
.then(respuesta => respuesta.json())
.then(datos => {
  let menu = document.querySelector("#modulos");
  datos.forEach(dato => {
    let enlace = document.createElement("a");
    enlace.href = "#";
    enlace.textContent = dato;
    enlace.onclick = function(evento){
      evento.preventDefault();
      document.querySelectorAll("#modulos a").forEach(a => a.classList.remove("activo"));
      enlace.classList.add("activo");
      moduloActual = dato;
      mostrarEntidades(dato);
    };
    menu.appendChild(enlace);
  });
});

fetch("../api/superapi.php?ruta=entidades")
.then(respuesta => respuesta.json())
.then(datos => {
  entidadesDisponibles = datos;
  mostrarEntidades(moduloActual);
});

function mostrarEntidades(modulo){
  let menu = document.querySelector("#entidades");
  let entidades = modulo
    ? entidadesPorModulo[modulo]?.filter(entidad => entidadesDisponibles.includes(entidad)) ?? []
    : entidadesDisponibles;
  menu.replaceChildren();
  tablaActual = "";
  datosTabla = null;
  buscadorGlobal.value = "";
  buscadorGlobal.disabled = true;
  document.querySelector("section").innerHTML = modulo
    ? '<div class="vacio">Módulo '+escapar(modulo)+'. Selecciona una entidad para consultar sus datos.</div>'
    : '<div class="vacio">Selecciona un módulo o una entidad</div>';

  entidades.forEach(dato => {
    let enlace = document.createElement("a");
    enlace.href = "#";
    enlace.textContent = dato;
    enlace.onclick = function(evento){
      evento.preventDefault();
      document.querySelectorAll("#entidades a").forEach(a => a.classList.remove("activo"));
      enlace.classList.add("activo");
      cargarTabla(dato);
    };
    menu.appendChild(enlace);
  });
}

function cargarTabla(tabla){
  tablaActual = tabla;
  fetch("../api/superapi.php?ruta=tabla&tabla="+encodeURIComponent(tabla))
  .then(respuesta => respuesta.json())
  .then(datos => {
    clavePrimaria = datos.clavePrimaria;
    pintarTabla(datos);
  });
}

/* ===== ESTADO DE LAS EXTENSIONES ===== */
let datosTabla = null, filtro = "", orden = {col:null,dir:1}, pagina = 1, porPagina = 5;
const buscadorGlobal = document.querySelector("#buscadorGlobal");
buscadorGlobal.addEventListener("input", () => buscar(buscadorGlobal.value));

function unidadColumna(nombre){
  if(["precio", "precio_unitario", "total", "salario"].includes(nombre)) return "€";
  if(nombre == "peso") return "kg";
  if(nombre == "autonomia") return "km";
  return "";
}

function formatearValor(nombre, valor){
  if(valor === null || valor === undefined || valor === "") return "";
  let texto = String(valor).trim(), unidad = unidadColumna(nombre);
  let yaTieneUnidad = unidad == "€" && /€\s*$/.test(texto) || unidad == "kg" && /kg\s*$/i.test(texto) || unidad == "km" && /km\s*$/i.test(texto);
  let numeroTexto = yaTieneUnidad ? texto.replace(/\s*(?:€|kg|km)\s*$/i,"").trim() : texto;
  let numero = Number(numeroTexto);
  if(!Number.isFinite(numero) && numeroTexto.includes(",")) numero = Number(numeroTexto.replace(/\./g,"").replace(",","."));
  if(!Number.isFinite(numero)) return yaTieneUnidad ? texto : unidad ? valor+" "+unidad : String(valor);
  if(unidad == "€") return new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(numero);
  let valorLocalizado = numero.toLocaleString("es-ES",{maximumFractionDigits:2});
  return unidad ? valorLocalizado+" "+unidad : valorLocalizado;
}

function nombreColumnaVisible(nombre){
  let unidad = unidadColumna(nombre);
  return unidad ? nombre+" ("+unidad+")" : nombre;
}

function pintarTabla(datos){
  datosTabla = datos; filtro = ""; orden = {col:null,dir:1}; pagina = 1;
  buscadorGlobal.value = "";
  buscadorGlobal.disabled = false;
  let seccion = document.querySelector("section");
  let html = '<div class="barra"><div><small>ENTIDAD</small><h2>'+escapar(tablaActual)+'</h2></div><button onclick="nuevoRegistro()">+ Nuevo registro</button></div>';

  if(datos.columnas.length == 0){ seccion.innerHTML = html + '<p>No hay columnas.</p>'; return; }

  html += '<div class="kpis" id="kpis"></div>';
  html += '<div class="herramientas">';
  html += '<select id="porPagina" onchange="cambiarPorPagina(this.value)"><option>5</option><option>10</option><option>25</option><option>100</option></select>';
  ['csv','html','md','json','sql'].forEach(f => html += '<button class="secundario" onclick="exportar(\''+f+'\')">⬇ '+f.toUpperCase()+'</button>');
  html += '<button class="secundario" onclick="window.print()">🖨 Imprimir</button><button onclick="alternarGrafica()">📊 Gráfica</button></div>';
  html += '<div class="grafica" id="panelGrafica" hidden><select id="tipoGrafica" onchange="dibujarGrafica()"><option value="barras">Barras</option><option value="horizontal">Barras horizontales</option><option value="lineas">Líneas</option><option value="area">Área</option><option value="circular">Circular</option></select> ';
  html += '<select id="colGrafica" onchange="dibujarGrafica()">'+columnasNumericas().map(c => '<option>'+escapar(c)+'</option>').join('')+'</select><canvas id="lienzo" width="700" height="320"></canvas></div>';
  html += '<div id="zonaTabla"></div>';
  seccion.innerHTML = html;
  actualizarTabla();
}

/* ===== FILTRADO, ORDEN Y PAGINACIÓN ===== */
function filas(){
  let r = datosTabla.registros.filter(x => Object.values(x).join(' ').toLowerCase().includes(filtro.toLowerCase()));
  if(orden.col) r = [...r].sort((a,b) => {
    let x = a[orden.col], y = b[orden.col];
    return (!isNaN(x) && !isNaN(y) && x!=='' && y!=='' ? x - y : String(x).localeCompare(String(y))) * orden.dir;
  });
  return r;
}
function buscar(v){ if(!datosTabla) return; filtro = v; pagina = 1; actualizarTabla(); }
function ordenar(col){ orden = {col:col, dir: orden.col==col ? -orden.dir : 1}; actualizarTabla(); }
function cambiarPorPagina(v){ porPagina = Number(v); pagina = 1; actualizarTabla(); }
function irPagina(p){ pagina = p; actualizarTabla(); }

function actualizarTabla(){
  let datos = datosTabla, f = filas(), paginas = Math.max(1, Math.ceil(f.length/porPagina));
  if(pagina > paginas) pagina = paginas;
  let visibles = f.slice((pagina-1)*porPagina, pagina*porPagina);

  let html = '<div class="tabla-contenedor"><table><thead><tr>';
  datos.columnas.forEach(columna => {
    let flecha = orden.col == columna.name ? (orden.dir==1 ? ' ▲' : ' ▼') : '';
    html += '<th class="ordenable" onclick="ordenar(\''+escaparAtributo(columna.name)+'\')">'+escapar(nombreColumnaVisible(columna.name))+flecha+'</th>';
  });
  html += '<th class="acciones">Acciones</th></tr></thead><tbody>';

  visibles.forEach(registro => {
    html += '<tr>';
    datos.columnas.forEach(columna => {
      let v = registro[columna.name] ?? '';
      if(columna.name == 'estado'){
        let clase = String(v).toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');
        html += '<td><span class="insignia e-'+clase+'">'+escapar(v)+'</span></td>';
      } else html += '<td>'+escapar(formatearValor(columna.name,v))+'</td>';
    });
    let id = registro[datos.clavePrimaria];
    html += '<td class="acciones"><button class="editar" onclick=\'editarRegistro('+JSON.stringify(JSON.stringify(registro))+')\'>Editar</button> ';
    html += '<button class="eliminar" onclick=\'eliminarRegistro('+JSON.stringify(id)+')\'>Eliminar</button></td></tr>';
  });
  html += '</tbody></table></div>';
  if(f.length == 0) html += '<p class="vacio">'+(datos.registros.length ? 'Ningún resultado para la búsqueda.' : 'Todavía no hay registros.')+'</p>';
  html += '<div class="paginacion"><span>'+f.length+' registros · página '+pagina+' de '+paginas+'</span><span>';
  html += '<button class="secundario" onclick="irPagina(1)" '+(pagina==1?'disabled':'')+'>«</button><button class="secundario" onclick="irPagina('+(pagina-1)+')" '+(pagina==1?'disabled':'')+'>‹</button>';
  html += '<button class="secundario" onclick="irPagina('+(pagina+1)+')" '+(pagina==paginas?'disabled':'')+'>›</button><button class="secundario" onclick="irPagina('+paginas+')" '+(pagina==paginas?'disabled':'')+'>»</button></span></div>';
  document.querySelector("#zonaTabla").innerHTML = html;
  pintarKpis(f);
  if(!document.querySelector("#panelGrafica").hidden) dibujarGrafica();
}

function pintarKpis(f){
  let num = columnasNumericas()[0], html = '';
  html += '<div class="kpi"><small>Registros</small><b>'+datosTabla.registros.length+'</b></div>';
  html += '<div class="kpi"><small>Mostrando</small><b>'+f.length+'</b></div>';
  html += '<div class="kpi"><small>Columnas</small><b>'+datosTabla.columnas.length+'</b></div>';
  if(num && f.length){
    let s = f.reduce((a,r) => a + Number(r[num]), 0);
    html += '<div class="kpi"><small>Suma '+escapar(nombreColumnaVisible(num))+'</small><b>'+escapar(formatearValor(num,s))+'</b></div>';
    html += '<div class="kpi"><small>Media '+escapar(nombreColumnaVisible(num))+'</small><b>'+escapar(formatearValor(num,s/f.length))+'</b></div>';
  }
  document.querySelector("#kpis").innerHTML = html;
}

/* ===== EXTENSIONES FUNCIONALES: EXPORTAR ===== */
function descargar(nombre, contenido, mime){
  let a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([contenido],{type:mime+';charset=utf-8'}));
  a.download = nombre; a.click(); URL.revokeObjectURL(a.href);
}
function exportar(formato){
  let cols = datosTabla.columnas.map(c => c.name), r = filas(), n = tablaActual, s = v => String(v ?? ''), c;
  if(formato == 'csv'){
    c = '\ufeff' + [cols, ...r.map(x => cols.map(k => x[k]))].map(l => l.map(v => '"'+s(v).replaceAll('"','""')+'"').join(';')).join('\n');
    descargar(n+'.csv', c, 'text/csv');
  } else if(formato == 'html'){
    c = '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>'+escapar(n)+'</title><style>table{border-collapse:collapse}td,th{border:1px solid #999;padding:6px}th{background:#eee}</style></head><body><h1>'+escapar(n)+'</h1><table><tr>'+cols.map(k => '<th>'+escapar(k)+'</th>').join('')+'</tr>'+r.map(x => '<tr>'+cols.map(k => '<td>'+escapar(s(x[k]))+'</td>').join('')+'</tr>').join('')+'</table></body></html>';
    descargar(n+'.html', c, 'text/html');
  } else if(formato == 'md'){
    c = '# '+n+'\n\n| '+cols.join(' | ')+' |\n|'+cols.map(() => '---').join('|')+'|\n'+r.map(x => '| '+cols.map(k => s(x[k]).replaceAll('|','\\|')).join(' | ')+' |').join('\n');
    descargar(n+'.md', c, 'text/markdown');
  } else if(formato == 'json'){
    descargar(n+'.json', JSON.stringify(r,null,2), 'application/json');
  } else if(formato == 'sql'){
    let datosCols = cols.filter(k => k != datosTabla.clavePrimaria);
    c = r.map(x => 'INSERT INTO '+n+' ('+datosCols.join(', ')+') VALUES ('+datosCols.map(k => "'"+s(x[k]).replaceAll("'","''")+"'").join(', ')+');').join('\n');
    descargar(n+'.sql', c, 'text/plain');
  }
  aviso('Exportado '+r.length+' registros a '+formato.toUpperCase());
}

/* ===== EXTENSIONES VISUALES: GRÁFICAS EN CANVAS ===== */
function columnasNumericas(){
  if(!datosTabla || !datosTabla.registros.length) return [];
  return datosTabla.columnas.filter(c => !c.pk && !c.name.endsWith('_id') && c.name!='telefono' &&
    datosTabla.registros.every(r => r[c.name]!==null && r[c.name]!=='' && !isNaN(r[c.name]))).map(c => c.name);
}
function alternarGrafica(){
  let p = document.querySelector("#panelGrafica"); p.hidden = !p.hidden;
  if(!p.hidden) dibujarGrafica();
}
function indicesEtiquetasVisibles(etiquetas, posiciones, contexto){
  let indices = [], anterior = -1, anchoAnterior = 0;
  etiquetas.forEach((etiqueta,i) => {
    let ancho = contexto.measureText(etiqueta).width;
    if(anterior == -1 || posiciones[i]-posiciones[anterior] >= (anchoAnterior+ancho)/2+6){
      indices.push(i); anterior = i; anchoAnterior = ancho;
    }
  });
  return indices;
}
function dibujarGrafica(){
  let cv = document.querySelector("#lienzo"), g = cv.getContext('2d'), W = cv.width, H = cv.height;
  let tipo = document.querySelector("#tipoGrafica").value, col = document.querySelector("#colGrafica").value;
  g.clearRect(0,0,W,H); g.font = '12px Arial';
  let oscuro = document.body.classList.contains('oscuro'), txt = oscuro ? '#ddd' : '#333';
  let color = getComputedStyle(document.documentElement).getPropertyValue('--color_corporativo').trim() || '#222';
  g.fillStyle = txt; g.strokeStyle = txt;
  if(!col){ g.fillText('No hay columnas numéricas en esta entidad',20,30); return; }
  let cEt = (datosTabla.columnas.find(c => /fecha|date/i.test(c.name)) || datosTabla.columnas.find(c => !c.pk && c.type=='TEXT') || {name:datosTabla.clavePrimaria}).name;
  let r = filas().slice(0,12), v = r.map(x => Number(x[col])), valoresEtiqueta = r.map(x => String(x[cEt])), n = v.length;
  let sonFechas = valoresEtiqueta.every(x => /^\d{4}-\d{2}-\d{2}$/.test(x));
  let variosAnios = sonFechas && new Set(valoresEtiqueta.map(x => x.slice(0,4))).size > 1;
  let l = valoresEtiqueta.map(x => sonFechas ? x.slice(8,10)+'/'+x.slice(5,7)+(variosAnios ? '/'+x.slice(2,4) : '') : x.slice(0,10));
  if(!n){ g.fillText('Sin datos',20,30); return; }
  let max = Math.max(...v,1), m = 50, w = W-m-20, h = H-m-20, pal = i => 'hsl('+(i*47)%360+',60%,50%)';

  if(tipo == 'circular'){
    let tot = v.reduce((a,b) => a+b,0) || 1, ang = -Math.PI/2;
    v.forEach((x,i) => {
      let a = x/tot*2*Math.PI; g.beginPath(); g.moveTo(170,H/2); g.arc(170,H/2,130,ang,ang+a); g.fillStyle = pal(i); g.fill(); ang += a;
      g.fillRect(350,20+i*22,12,12); g.fillStyle = txt; g.fillText(l[i]+' ('+formatearValor(col,x)+' · '+(x/tot*100).toFixed(1)+'%)',370,31+i*22);
    });
  } else if(tipo == 'horizontal'){
    let bh = h/n, mm = 90, ww = W-mm-30;
    v.forEach((x,i) => { g.fillStyle = color; g.fillRect(mm,10+i*bh+3,x/max*ww,bh-6); g.fillStyle = txt; g.fillText(l[i],5,10+i*bh+bh/2+4); g.fillText(formatearValor(col,x),mm+x/max*ww+5,10+i*bh+bh/2+4); });
  } else if(tipo == 'barras'){
    let bw = w/n; g.beginPath(); g.moveTo(m,10); g.lineTo(m,H-m); g.lineTo(W-10,H-m); g.stroke();
    v.forEach((x,i) => { let bh = x/max*h; g.fillStyle = color; g.fillRect(m+i*bw+4,H-m-bh,bw-8,bh); g.fillStyle = txt; g.fillText(formatearValor(col,x),m+i*bw+4,H-m-bh-5); });
    let posiciones = v.map((x,i) => m+i*bw+bw/2);
    g.textAlign = 'center';
    indicesEtiquetasVisibles(l,posiciones,g).forEach(i => g.fillText(l[i],posiciones[i],H-m+16));
    g.textAlign = 'left';
  } else {
    let px = i => m+(n>1 ? i*w/(n-1) : w/2), py = x => H-m-x/max*h;
    g.beginPath(); g.moveTo(m,10); g.lineTo(m,H-m); g.lineTo(W-10,H-m); g.stroke();
    g.beginPath(); v.forEach((x,i) => i ? g.lineTo(px(i),py(x)) : g.moveTo(px(i),py(x)));
    if(tipo == 'area'){ g.lineTo(px(n-1),H-m); g.lineTo(px(0),H-m); g.closePath(); g.globalAlpha = .25; g.fillStyle = color; g.fill(); g.globalAlpha = 1; g.beginPath(); v.forEach((x,i) => i ? g.lineTo(px(i),py(x)) : g.moveTo(px(i),py(x))); }
    g.strokeStyle = color; g.lineWidth = 3; g.stroke(); g.lineWidth = 1;
    v.forEach((x,i) => { g.beginPath(); g.arc(px(i),py(x),4,0,7); g.fillStyle = color; g.fill(); });
    let posiciones = v.map((x,i) => px(i));
    g.fillStyle = txt; g.textAlign = 'center';
    indicesEtiquetasVisibles(l,posiciones,g).forEach(i => g.fillText(l[i],posiciones[i],H-m+16));
    g.textAlign = 'left';
  }
}

/* ===== TEMA OSCURO Y AVISOS ===== */
function aviso(texto){
  let a = document.querySelector("#aviso"); a.textContent = texto; a.classList.add('ver');
  setTimeout(() => a.classList.remove('ver'), 2500);
}
function aplicarTema(oscuro){
  document.body.classList.toggle('oscuro', oscuro);
  document.querySelector("#tema").textContent = oscuro ? '☀️' : '🌙';
  try{ localStorage.setItem('tema', oscuro ? 'oscuro' : 'claro'); }catch(e){}
  if(datosTabla && document.querySelector("#panelGrafica") && !document.querySelector("#panelGrafica").hidden) dibujarGrafica();
}
document.querySelector("#tema").onclick = () => aplicarTema(!document.body.classList.contains('oscuro'));
try{ aplicarTema(localStorage.getItem('tema') == 'oscuro'); }catch(e){}

/* ===== NAVEGACIÓN LATERAL REDIMENSIONABLE ===== */
const sidebarToggle = document.querySelector("#alternarSidebar");
const resizeHandle = document.querySelector("#resizeHandle");
const anchoSidebarInicial = 270;

function cambiarAnchoSidebar(ancho, guardar = true){
  let maximo = Math.min(420, Math.max(180, window.innerWidth * .45));
  let anchoFinal = Math.round(Math.max(180, Math.min(maximo, ancho)));
  document.documentElement.style.setProperty("--sidebar-width", anchoFinal+"px");
  resizeHandle.setAttribute("aria-valuemax", Math.round(maximo));
  resizeHandle.setAttribute("aria-valuenow", anchoFinal);
  if(guardar){
    try{ localStorage.setItem("anchoSidebar", String(anchoFinal)); }catch(e){}
  }
}

function alternarSidebar(contraido){
  let contraer = typeof contraido == "boolean"
    ? contraido
    : !document.body.classList.contains("sidebar-contraido");
  document.body.classList.toggle("sidebar-contraido", contraer);
  sidebarToggle.setAttribute("aria-expanded", String(!contraer));
  sidebarToggle.setAttribute("aria-label", contraer ? "Expandir menú" : "Contraer menú");
  sidebarToggle.title = contraer ? "Expandir menú" : "Contraer menú";
  try{ localStorage.setItem("sidebarContraido", String(contraer)); }catch(e){}
}

window.addEventListener("resize", () => {
 let anchoActual = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--sidebar-width"),10);
 cambiarAnchoSidebar(anchoActual,false);
});
sidebarToggle.addEventListener("click", () => alternarSidebar());
resizeHandle.addEventListener("pointerdown", evento => {
  if(evento.button !== 0) return;
  evento.preventDefault();
  document.body.classList.add("redimensionando");
  resizeHandle.setPointerCapture(evento.pointerId);
  cambiarAnchoSidebar(evento.clientX);
});
resizeHandle.addEventListener("pointermove", evento => {
  if(document.body.classList.contains("redimensionando")) cambiarAnchoSidebar(evento.clientX);
});
function terminarRedimensionado(evento){
  if(resizeHandle.hasPointerCapture(evento.pointerId)) resizeHandle.releasePointerCapture(evento.pointerId);
  document.body.classList.remove("redimensionando");
}
resizeHandle.addEventListener("pointerup", terminarRedimensionado);
resizeHandle.addEventListener("pointercancel", terminarRedimensionado);
resizeHandle.addEventListener("keydown", evento => {
  if(evento.key == "ArrowLeft" || evento.key == "ArrowRight"){
    evento.preventDefault();
    let anchoActual = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--sidebar-width"),10);
    cambiarAnchoSidebar(anchoActual + (evento.key == "ArrowRight" ? 20 : -20));
  } else if(evento.key == "Home"){
    evento.preventDefault();
    cambiarAnchoSidebar(anchoSidebarInicial);
  } else if(evento.key == "Enter"){
    evento.preventDefault();
    alternarSidebar();
  }
});
cambiarAnchoSidebar(anchoSidebarInicial,false);
try{
  let anchoGuardado = localStorage.getItem("anchoSidebar");
  if(anchoGuardado !== null && Number.isFinite(Number(anchoGuardado))) cambiarAnchoSidebar(Number(anchoGuardado),false);
  alternarSidebar(localStorage.getItem("sidebarContraido") == "true");
}catch(e){}

/* ===== CRUD ORIGINAL ===== */
function nuevoRegistro(){ cargarFormulario(null); }
function editarRegistro(registroJSON){ cargarFormulario(JSON.parse(registroJSON)); }

function cargarFormulario(registro){
  buscadorGlobal.disabled = true;
  buscadorGlobal.value = "";
  fetch("../api/superapi.php?ruta=estructura&tabla="+encodeURIComponent(tablaActual))
  .then(respuesta => respuesta.json())
  .then(datos => {
    let editando = registro !== null;
    let html = '<div class="barra"><div><small>'+ (editando?'EDITAR':'CREAR') +'</small><h2>'+escapar(tablaActual)+'</h2></div><button class="secundario" onclick="cargarTabla(tablaActual)">← Volver</button></div>';
    html += '<form id="formulario">';
    datos.columnas.forEach(columna => {
      if(columna.pk) return;
      let valor = editando ? (registro[columna.name] ?? '') : '';
      html += '<label>'+escapar(nombreColumnaVisible(columna.name))+'<input name="'+escaparAtributo(columna.name)+'" value="'+escaparAtributo(valor)+'"></label>';
    });
    html += '<button type="submit">'+(editando?'Guardar cambios':'Crear registro')+'</button></form>';
    document.querySelector("section").innerHTML = html;
    document.querySelector("#formulario").onsubmit = function(evento){
      evento.preventDefault();
      guardarRegistro(new FormData(this), editando ? registro[datos.clavePrimaria] : null);
    };
  });
}

function guardarRegistro(formData,id){
  let datos = Object.fromEntries(formData.entries());
  fetch("../api/superapi.php?ruta="+(id===null?'crear':'actualizar'),{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({tabla:tablaActual,id:id,datos:datos})
  }).then(r => r.json()).then(respuesta => {
    if(!respuesta.ok) return alert(respuesta.error || "Error");
    aviso(id===null ? 'Registro creado' : 'Cambios guardados');
    cargarTabla(tablaActual);
  });
}

function eliminarRegistro(id){
  if(!confirm("¿Eliminar este registro?")) return;
  fetch("../api/superapi.php?ruta=eliminar",{
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({tabla:tablaActual,id:id})
  }).then(r => r.json()).then(respuesta => {
    if(!respuesta.ok) return alert(respuesta.error || "Error");
    aviso('Registro eliminado');
    cargarTabla(tablaActual);
  });
}

function escapar(valor){ let d=document.createElement('div'); d.textContent=String(valor); return d.innerHTML; }
function escaparAtributo(valor){ return escapar(valor).replaceAll('"','&quot;'); }
import React, { useEffect, useMemo, useState } from 'react';
import { LayoutDashboard, ShoppingCart, Package, Users, Wallet, Plus, Trash2, Store, Menu, X, TrendingUp, AlertTriangle, Search, Download, FileText } from 'lucide-react';

const initialProducts = [
  {id:1,name:'Coque iPhone 11',category:'Accessoires',stock:25,buyPrice:7000,price:15000},
  {id:2,name:'Coque iPhone 8',category:'Accessoires',stock:18,buyPrice:4500,price:10000},
  {id:3,name:'Écouteurs Bluetooth',category:'Électronique',stock:8,buyPrice:14000,price:25000}
];
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const money = n => new Intl.NumberFormat('fr-FR').format(Number(n)||0) + ' Ar';
const today = () => new Date().toISOString().slice(0,10);

export default function App() {
  const [products,setProducts] = useState(()=>load('msm-products',initialProducts));
  const [sales,setSales] = useState(()=>load('msm-sales',[]));
  const [clients,setClients] = useState(()=>load('msm-clients',[]));
  const [expenses,setExpenses] = useState(()=>load('msm-expenses',[]));
  const [page,setPage] = useState('dashboard');
  const [mobileMenu,setMobileMenu] = useState(false);
  const [query,setQuery] = useState('');
  const [productForm,setProductForm] = useState({name:'',category:'Accessoires',stock:'',buyPrice:'',price:''});
  const [saleForm,setSaleForm] = useState({productId:'',quantity:'1',client:'',date:today()});
  const [clientName,setClientName] = useState('');
  const [expenseForm,setExpenseForm] = useState({label:'',amount:'',date:today()});
  const [notice,setNotice] = useState('');
  useEffect(()=>localStorage.setItem('msm-products',JSON.stringify(products)),[products]);
  useEffect(()=>localStorage.setItem('msm-sales',JSON.stringify(sales)),[sales]);
  useEffect(()=>localStorage.setItem('msm-clients',JSON.stringify(clients)),[clients]);
  useEffect(()=>localStorage.setItem('msm-expenses',JSON.stringify(expenses)),[expenses]);

  const revenue = sales.reduce((s,x)=>s+x.total,0);
  const cogs = sales.reduce((s,x)=>s+x.buyPrice*x.quantity,0);
  const expenseTotal = expenses.reduce((s,x)=>s+x.amount,0);
  const profit = revenue-cogs-expenseTotal;
  const stockValue = products.reduce((s,p)=>s+p.buyPrice*p.stock,0);
  const nav = [
    ['dashboard','Tableau de bord',LayoutDashboard],['sales','Ventes',ShoppingCart],
    ['products','Produits & stocks',Package],['clients','Clients',Users],['finance','Finances',Wallet]
  ];
  const flash = msg => { setNotice(msg); window.setTimeout(()=>setNotice(''),2600); };
  const addProduct = e => {
    e.preventDefault();
    const p={...productForm,id:Date.now(),stock:Number(productForm.stock),buyPrice:Number(productForm.buyPrice),price:Number(productForm.price)};
    setProducts(old=>[p,...old]); setProductForm({name:'',category:'Accessoires',stock:'',buyPrice:'',price:''}); flash('Produit ajouté.');
  };
  const addSale = e => {
    e.preventDefault();
    const p=products.find(x=>x.id===Number(saleForm.productId)), qty=Number(saleForm.quantity);
    if(!p || qty<1 || qty>p.stock) return flash('Stock insuffisant ou produit invalide.');
    const sale={id:Date.now(),productId:p.id,product:p.name,quantity:qty,unitPrice:p.price,buyPrice:p.buyPrice,total:p.price*qty,client:saleForm.client||'Client comptoir',date:saleForm.date};
    setSales(old=>[sale,...old]); setProducts(old=>old.map(x=>x.id===p.id?{...x,stock:x.stock-qty}:x));
    setSaleForm({productId:'',quantity:'1',client:'',date:today()}); flash('Vente enregistrée et stock mis à jour.');
  };
  const addExpense = e => { e.preventDefault(); setExpenses(old=>[{...expenseForm,id:Date.now(),amount:Number(expenseForm.amount)},...old]); setExpenseForm({label:'',amount:'',date:today()}); flash('Dépense enregistrée.'); };
  const addClient = e => { e.preventDefault(); if(!clientName.trim()) return; setClients(old=>[{id:Date.now(),name:clientName.trim()},...old]); setClientName(''); flash('Client ajouté.'); };
  const exportData = () => {
    const data={exportedAt:new Date().toISOString(),products,sales,clients,expenses};
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='mala-store-backup.json'; a.click(); URL.revokeObjectURL(url);
  };
  const filteredProducts=products.filter(p=>(p.name+' '+p.category).toLowerCase().includes(query.toLowerCase()));
  const title=nav.find(x=>x[0]===page)?.[1] || 'Tableau de bord';

  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu?'open':''}`}>
      <div className="brand"><div className="brand-icon"><Store size={23}/></div><div><strong>MALA' STORE</strong><small>MANAGER</small></div><button className="mobile-close" onClick={()=>setMobileMenu(false)}><X/></button></div>
      <div className="side-label">MENU PRINCIPAL</div>
      <nav>{nav.map(([id,label,Icon])=><button key={id} className={page===id?'nav-item active':'nav-item'} onClick={()=>{setPage(id);setMobileMenu(false)}}><Icon size={19}/><span>{label}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="status-dot"/> Application locale <span>v1.0</span></div>
    </aside>
    {mobileMenu&&<div className="scrim" onClick={()=>setMobileMenu(false)}/>}
    <main className="main">
      <header className="topbar"><button className="mobile-toggle" onClick={()=>setMobileMenu(true)}><Menu/></button><div><span className="eyebrow">ESPACE DE GESTION</span><h1>{title}</h1></div><div className="top-actions"><span className="online"><i/> Système actif</span><button className="icon-btn" title="Exporter les données" onClick={exportData}><Download size={18}/></button></div></header>
      {notice&&<div className="toast">{notice}</div>}
      {page==='dashboard'&&<section className="content">
        <div className="welcome"><div><span className="eyebrow gold">VUE D'ENSEMBLE</span><h2>Bonjour, bienvenue 👋</h2><p>Voici le résumé de votre activité commerciale.</p></div><button className="btn btn-outline" onClick={exportData}><Download size={16}/> Sauvegarder</button></div>
        <div className="stats-grid">
          <Stat icon={TrendingUp} label="Chiffre d'affaires" value={money(revenue)} sub={`${sales.length} vente(s)`}/>
          <Stat icon={Wallet} label="Bénéfice estimé" value={money(profit)} sub="Après coût produit et dépenses"/>
          <Stat icon={Package} label="Produits en stock" value={products.reduce((s,p)=>s+p.stock,0)} sub={`${products.length} références`}/>
          <Stat icon={Users} label="Clients" value={clients.length} sub="Clients enregistrés"/>
        </div>
        <div className="dashboard-grid"><div className="panel"><div className="panel-head"><div><h3>Activité récente</h3><p>Dernières ventes enregistrées</p></div><button className="text-btn" onClick={()=>setPage('sales')}>Voir tout →</button></div>
          {sales.length===0?<Empty text="Aucune vente pour le moment."/>:<div className="table-wrap"><table><thead><tr><th>Produit</th><th>Client</th><th>Date</th><th>Total</th></tr></thead><tbody>{sales.slice(0,5).map(s=><tr key={s.id}><td>{s.product}</td><td>{s.client}</td><td>{s.date}</td><td className="positive">{money(s.total)}</td></tr>)}</tbody></table></div>}
        </div><div className="panel"><div className="panel-head"><div><h3>État du stock</h3><p>Produits à surveiller</p></div><button className="text-btn" onClick={()=>setPage('products')}>Gérer →</button></div>
          {products.filter(p=>p.stock<=10).length===0?<Empty text="Tous les stocks sont suffisants."/>:products.filter(p=>p.stock<=10).map(p=><div className="stock-alert" key={p.id}><AlertTriangle size={17}/><div><b>{p.name}</b><small>Stock restant : {p.stock}</small></div></div>)}
        </div></div>
        <div className="panel financial-strip"><div><small>VALEUR DU STOCK (AU PRIX D'ACHAT)</small><strong>{money(stockValue)}</strong></div><div><small>DÉPENSES ENREGISTRÉES</small><strong>{money(expenseTotal)}</strong></div><div><small>COÛT DES PRODUITS VENDUS</small><strong>{money(cogs)}</strong></div></div>
      </section>}
      {page==='products'&&<section className="content"><div className="section-heading"><div><h2>Catalogue produits</h2><p>Gérez vos articles, prix et quantités disponibles.</p></div></div>
        <div className="panel"><h3 className="form-title">Ajouter un produit</h3><form className="form-grid" onSubmit={addProduct}>
          <Field label="Nom du produit"><input required value={productForm.name} onChange={e=>setProductForm({...productForm,name:e.target.value})} placeholder="Ex. Coque iPhone 13"/></Field>
          <Field label="Catégorie"><select value={productForm.category} onChange={e=>setProductForm({...productForm,category:e.target.value})}><option>Accessoires</option><option>Électronique</option><option>Mode</option><option>Maison</option><option>Divers</option></select></Field>
          <Field label="Prix d'achat (Ar)"><input required type="number" min="0" value={productForm.buyPrice} onChange={e=>setProductForm({...productForm,buyPrice:e.target.value})}/></Field>
          <Field label="Prix de vente (Ar)"><input required type="number" min="1" value={productForm.price} onChange={e=>setProductForm({...productForm,price:e.target.value})}/></Field>
          <Field label="Quantité initiale"><input required type="number" min="0" value={productForm.stock} onChange={e=>setProductForm({...productForm,stock:e.target.value})}/></Field>
          <div className="field submit-field"><label>&nbsp;</label><button className="btn btn-primary"><Plus size={17}/> Ajouter le produit</button></div>
        </form></div>
        <div className="panel"><div className="panel-head"><div><h3>Inventaire</h3><p>{products.length} référence(s)</p></div><div className="search"><Search size={16}/><input placeholder="Rechercher..." value={query} onChange={e=>setQuery(e.target.value)}/></div></div>
          <div className="table-wrap"><table><thead><tr><th>Produit</th><th>Catégorie</th><th>Prix achat</th><th>Prix vente</th><th>Stock</th><th></th></tr></thead><tbody>{filteredProducts.map(p=><tr key={p.id}><td><b>{p.name}</b></td><td>{p.category}</td><td>{money(p.buyPrice)}</td><td>{money(p.price)}</td><td><span className={p.stock<=10?'pill warning':'pill success'}>{p.stock}</span></td><td><button className="delete-btn" title="Supprimer" onClick={()=>{if(confirm('Supprimer ce produit ?'))setProducts(old=>old.filter(x=>x.id!==p.id))}}><Trash2 size={16}/></button></td></tr>)}</tbody></table>{filteredProducts.length===0&&<Empty text="Aucun produit trouvé."/>}</div>
        </div></section>}
      {page==='sales'&&<section className="content"><div className="section-heading"><div><h2>Enregistrer une vente</h2><p>La quantité sera automatiquement déduite du stock.</p></div></div>
        <div className="panel"><form className="form-grid" onSubmit={addSale}>
          <Field label="Produit"><select required value={saleForm.productId} onChange={e=>setSaleForm({...saleForm,productId:e.target.value})}><option value="">Choisir un produit</option>{products.filter(p=>p.stock>0).map(p=><option value={p.id} key={p.id}>{p.name} — {p.stock} disponible(s)</option>)}</select></Field>
          <Field label="Quantité"><input required type="number" min="1" value={saleForm.quantity} onChange={e=>setSaleForm({...saleForm,quantity:e.target.value})}/></Field>
          <Field label="Nom du client"><input list="client-options" value={saleForm.client} onChange={e=>setSaleForm({...saleForm,client:e.target.value})} placeholder="Client comptoir"/><datalist id="client-options">{clients.map(c=><option key={c.id} value={c.name}/>)}</datalist></Field>
          <Field label="Date"><input type="date" required value={saleForm.date} onChange={e=>setSaleForm({...saleForm,date:e.target.value})}/></Field>
          <div className="field submit-field"><label>&nbsp;</label><button className="btn btn-primary"><ShoppingCart size={17}/> Valider la vente</button></div>
        </form></div>
        <div className="panel"><div className="panel-head"><div><h3>Historique des ventes</h3><p>{sales.length} transaction(s)</p></div></div><div className="table-wrap"><table><thead><tr><th>Date</th><th>Produit</th><th>Client</th><th>Qté</th><th>Total</th><th></th></tr></thead><tbody>{sales.map(s=><tr key={s.id}><td>{s.date}</td><td>{s.product}</td><td>{s.client}</td><td>{s.quantity}</td><td className="positive">{money(s.total)}</td><td><button className="delete-btn" title="Supprimer la vente (ne restaure pas le stock)" onClick={()=>{if(confirm('Supprimer cette ligne de vente ? Le stock ne sera pas restauré automatiquement.'))setSales(old=>old.filter(x=>x.id!==s.id))}}><Trash2 size={16}/></button></td></tr>)}</tbody></table>{sales.length===0&&<Empty text="Aucune vente enregistrée."/>}</div></div></section>}
      {page==='clients'&&<section className="content"><div className="section-heading"><div><h2>Répertoire clients</h2><p>Centralisez les informations de vos clients.</p></div></div><div className="panel"><form className="inline-form" onSubmit={addClient}><Field label="Nom du client"><input required value={clientName} onChange={e=>setClientName(e.target.value)} placeholder="Nom complet"/></Field><button className="btn btn-primary"><Plus size={17}/> Ajouter</button></form></div><div className="panel"><div className="panel-head"><div><h3>Clients enregistrés</h3><p>{clients.length} client(s)</p></div></div>{clients.length===0?<Empty text="Aucun client enregistré."/>:clients.map(c=><div className="client-row" key={c.id}><div className="avatar">{c.name.slice(0,1).toUpperCase()}</div><b>{c.name}</b><button className="delete-btn" onClick={()=>setClients(old=>old.filter(x=>x.id!==c.id))}><Trash2 size={16}/></button></div>)}</div></section>}
      {page==='finance'&&<section className="content"><div className="section-heading"><div><h2>Suivi financier</h2><p>Consultez recettes, coûts et dépenses de l'activité.</p></div></div><div className="stats-grid"><Stat label="Recettes" value={money(revenue)}/><Stat label="Coût des marchandises vendues" value={money(cogs)}/><Stat label="Dépenses" value={money(expenseTotal)}/><Stat label="Bénéfice estimé" value={money(profit)}/></div><div className="panel"><h3 className="form-title">Enregistrer une dépense</h3><form className="form-grid" onSubmit={addExpense}><Field label="Description"><input required value={expenseForm.label} onChange={e=>setExpenseForm({...expenseForm,label:e.target.value})} placeholder="Ex. Transport, emballage"/></Field><Field label="Montant (Ar)"><input required type="number" min="1" value={expenseForm.amount} onChange={e=>setExpenseForm({...expenseForm,amount:e.target.value})}/></Field><Field label="Date"><input type="date" value={expenseForm.date} onChange={e=>setExpenseForm({...expenseForm,date:e.target.value})}/></Field><div className="field submit-field"><label>&nbsp;</label><button className="btn btn-primary"><Plus size={17}/> Ajouter dépense</button></div></form></div><div className="panel"><div className="panel-head"><div><h3>Journal des dépenses</h3><p>{expenses.length} dépense(s)</p></div></div>{expenses.length===0?<Empty text="Aucune dépense enregistrée."/>:expenses.map(x=><div className="expense-row" key={x.id}><div><b>{x.label}</b><small>{x.date}</small></div><strong>{money(x.amount)}</strong><button className="delete-btn" onClick={()=>setExpenses(old=>old.filter(e=>e.id!==x.id))}><Trash2 size={16}/></button></div>)}</div></section>}
      <footer>© {new Date().getFullYear()} Mala' Store Manager <span>•</span> Gestion commerciale</footer>
    </main>
  </div>;
}
function Stat({icon:Icon=Wallet,label,value,sub}) { return <div className="stat-card"><div className="stat-icon"><Icon size={19}/></div><span>{label}</span><strong>{value}</strong>{sub&&<small>{sub}</small>}</div>; }
function Field({label,children}) { return <div className="field"><label>{label}</label>{children}</div>; }
function Empty({text}) { return <div className="empty"><FileText size={25}/><span>{text}</span></div>; }
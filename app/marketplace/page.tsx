"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

type Shop = { id:string; owner_id:string; shop_name:string; owner_name:string|null; description:string|null; phone:string; whatsapp_phone:string|null; email:string|null; address:string; city:string; state:string; opening_hours:string|null; logo_url:string|null };
type Product = { id:string; shop_id:string; owner_id:string; product_name:string; description:string|null; category:string|null; price:number; image_url:string|null; availability:string; shop_profiles:Shop|null };

const states=["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"];

export default function MarketplacePage(){
 const [db,setDb]=useState<SupabaseClient|null>(null);
 const [user,setUser]=useState<any>(null);
 const [shop,setShop]=useState<Shop|null>(null);
 const [products,setProducts]=useState<Product[]>([]);
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const [search,setSearch]=useState("");
 const [stateFilter,setStateFilter]=useState("All states");
 const [showShopForm,setShowShopForm]=useState(false);
 const [showProductForm,setShowProductForm]=useState(false);
 const [shopForm,setShopForm]=useState({shop_name:"",owner_name:"",description:"",phone:"",whatsapp_phone:"",email:"",address:"",city:"",state:"Lagos",opening_hours:"",logo_url:""});
 const [productForm,setProductForm]=useState({product_name:"",description:"",category:"",price:"",image_url:"",availability:"In stock"});
 const [shopPhoto,setShopPhoto]=useState<File|null>(null);
 const [productPhoto,setProductPhoto]=useState<File|null>(null);

 async function load(client:SupabaseClient,uid?:string){
   const [{data:shopData},{data:productData}] = await Promise.all([
     uid ? client.from("shop_profiles").select("*").eq("owner_id",uid).maybeSingle() : Promise.resolve({data:null}),
     client.from("shop_products").select("*,shop_profiles(*)").eq("status","published").order("created_at",{ascending:false}).limit(200)
   ]);
   if(shopData){setShop(shopData as Shop);setShopForm({shop_name:shopData.shop_name||"",owner_name:shopData.owner_name||"",description:shopData.description||"",phone:shopData.phone||"",whatsapp_phone:shopData.whatsapp_phone||"",email:shopData.email||"",address:shopData.address||"",city:shopData.city||"",state:shopData.state||"Lagos",opening_hours:shopData.opening_hours||"",logo_url:shopData.logo_url||""});}
   setProducts((productData||[]) as Product[]);
 }
 useEffect(()=>{
   const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
   if(!url||!key){setMessage("Marketplace is temporarily unavailable. Please try again later.");return;}
   const client=createClient(url,key);setDb(client);
   client.auth.getUser().then(({data})=>{setUser(data.user);void load(client,data.user?.id);});
   const {data:listener}=client.auth.onAuthStateChange((_event,session)=>{setUser(session?.user??null);void load(client,session?.user?.id);});
   return ()=>listener.subscription.unsubscribe();
 },[]);
 async function uploadImage(file:File,folder:"shops"|"products"){
   if(!db||!user)throw new Error("Please sign in before uploading an image.");
   if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw new Error("Choose a JPG, PNG or WebP image.");
   if(file.size>5*1024*1024)throw new Error("Each image must be 5 MB or smaller.");
   const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
   const path=`${user.id}/${folder}/${crypto.randomUUID()}.${ext}`;
   const {error}=await db.storage.from("marketplace-images").upload(path,file,{contentType:file.type,upsert:false});
   if(error)throw error;
   return db.storage.from("marketplace-images").getPublicUrl(path).data.publicUrl;
 }
 const changeShop=(key:string,value:string)=>setShopForm(old=>({...old,[key]:value}));
 const changeProduct=(key:string,value:string)=>setProductForm(old=>({...old,[key]:value}));

 async function saveShop(e:FormEvent){
   e.preventDefault();if(!db||!user)return setMessage("Please sign in to create your shop.");
   setBusy(true);setMessage("");
   try{
    const logoUrl=shopPhoto?await uploadImage(shopPhoto,"shops"):shopForm.logo_url||null;
    const payload={owner_id:user.id,...shopForm,owner_name:shopForm.owner_name||null,description:shopForm.description||null,whatsapp_phone:shopForm.whatsapp_phone||null,email:shopForm.email||null,opening_hours:shopForm.opening_hours||null,logo_url:logoUrl};
    const {data,error}=await db.from("shop_profiles").upsert(payload,{onConflict:"owner_id"}).select("*").single();
    if(error)throw error;
    setShop(data as Shop);setShopPhoto(null);setShowShopForm(false);setMessage("Your shop details have been saved and published.");await load(db,user.id);
   }catch(error:any){setMessage(error.message||"Could not upload the shop photo.");}
   setBusy(false);
 }
 async function addProduct(e:FormEvent){
   e.preventDefault();if(!db||!user||!shop)return setMessage("Create your shop profile first.");
   setBusy(true);setMessage("");
   try{
    const imageUrl=productPhoto?await uploadImage(productPhoto,"products"):null;
    const {error}=await db.from("shop_products").insert({shop_id:shop.id,owner_id:user.id,product_name:productForm.product_name,description:productForm.description||null,category:productForm.category||null,price:Number(productForm.price),image_url:imageUrl,availability:productForm.availability});
    if(error)throw error;
    setProductForm({product_name:"",description:"",category:"",price:"",image_url:"",availability:"In stock"});setProductPhoto(null);setShowProductForm(false);setMessage("Product added to your shop.");await load(db,user.id);
   }catch(error:any){setMessage(error.message||"Could not upload the product photo.");}
   setBusy(false);
 }
 async function toggleProduct(p:Product){
   if(!db)return;const next=p.availability==="Out of stock"?"In stock":"Out of stock";
   const {error}=await db.from("shop_products").update({availability:next}).eq("id",p.id);
   if(error)setMessage(error.message);else await load(db,user?.id);
 }
 const visible=products.filter(p=>{const s=p.shop_profiles;const text=[p.product_name,p.description,p.category,s?.shop_name,s?.city,s?.state].filter(Boolean).join(" ").toLowerCase();return text.includes(search.toLowerCase())&&(stateFilter==="All states"||s?.state===stateFilter);});
 const money=(value:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:2}).format(Number(value));

 return <main style={{minHeight:"100vh",background:"#f6f8f5",color:"#18352b",fontFamily:"Arial,sans-serif"}}>
  <header style={{background:"#fff",borderBottom:"1px solid #e3eae5",padding:"18px max(5vw,20px)",display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,flexWrap:"wrap"}}>
   <Link href="/" style={{fontWeight:800,fontSize:22,color:"#174c38",textDecoration:"none"}}>NaijaLink</Link>
   <nav style={{display:"flex",gap:18,flexWrap:"wrap",alignItems:"center"}}><Link href="/" style={{color:"#315447"}}>Home</Link><Link href="/#jobs" style={{color:"#315447"}}>Jobs</Link><Link href="/#businesses" style={{color:"#315447"}}>Businesses</Link><Link href="/#explore" style={{color:"#315447"}}>Services</Link><strong>Marketplace</strong></nav>
  </header>
  <section style={{background:"linear-gradient(120deg,#123f31,#21704d)",color:"white",padding:"52px max(5vw,20px)"}}>
   <p style={{letterSpacing:2,fontSize:12,fontWeight:700}}>SHOP LOCAL • DISCOVER PRODUCTS</p><h1 style={{fontSize:"clamp(32px,5vw,52px)",margin:"10px 0"}}>NaijaLink Marketplace</h1>
   <p style={{maxWidth:680,lineHeight:1.7,color:"#e2f1e8"}}>Discover products from local shops across Nigeria. Browse items, check shop locations and contact sellers directly to ask questions or arrange a purchase.</p>
   <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:22}}><a href="#products" style={{background:"#d8f36a",color:"#173c2d",padding:"12px 18px",borderRadius:9,fontWeight:700,textDecoration:"none"}}>Explore products ↓</a><button onClick={()=>user?setShowShopForm(true):setMessage("Please sign in on the NaijaLink homepage before creating a shop.")} style={{padding:"12px 18px",borderRadius:9,border:"1px solid #cce5d6",background:"transparent",color:"white",fontWeight:700}}>＋ Open your shop</button></div>
  </section>
  <section style={{maxWidth:1120,margin:"30px auto",padding:"0 18px"}}>
   {message&&<p role="status" style={{background:"#edf7e9",padding:13,borderRadius:8}}>{message}</p>}
   {user&&<div style={{background:"white",padding:20,borderRadius:14,marginBottom:24,boxShadow:"0 5px 22px #163b2810"}}>
    <h2 style={{marginTop:0}}>Your shop</h2>{shop?<><strong>{shop.shop_name}</strong><p>{shop.address}, {shop.city}, {shop.state}</p><div style={{display:"flex",gap:10,flexWrap:"wrap"}}><button onClick={()=>setShowShopForm(true)} style={btn}>Edit shop details</button><button onClick={()=>setShowProductForm(true)} style={btn}>＋ Add a product</button></div></>:<><p>Create your shop profile first, then add products one at a time.</p><button onClick={()=>setShowShopForm(true)} style={btn}>Create shop profile</button></>}
    {showShopForm&&<form onSubmit={saveShop} style={formGrid}><h3 style={{gridColumn:"1/-1"}}>Shop information</h3>
     <Field label="Shop name *"><input required value={shopForm.shop_name} onChange={e=>changeShop("shop_name",e.target.value)} /></Field>
     <Field label="Owner / contact name"><input value={shopForm.owner_name} onChange={e=>changeShop("owner_name",e.target.value)} /></Field>
     <Field label="Phone number *"><input required type="tel" value={shopForm.phone} onChange={e=>changeShop("phone",e.target.value)} /></Field>
     <Field label="WhatsApp number"><input type="tel" value={shopForm.whatsapp_phone} onChange={e=>changeShop("whatsapp_phone",e.target.value)} /></Field>
     <Field label="Email"><input type="email" value={shopForm.email} onChange={e=>changeShop("email",e.target.value)} /></Field>
     <Field label="State *"><select value={shopForm.state} onChange={e=>changeShop("state",e.target.value)}>{states.map(s=><option key={s}>{s}</option>)}</select></Field>
     <Field label="City / area *"><input required value={shopForm.city} onChange={e=>changeShop("city",e.target.value)} placeholder="e.g. Ikorodu" /></Field>
     <Field label="Full shop address *"><input required value={shopForm.address} onChange={e=>changeShop("address",e.target.value)} /></Field>
     <Field label="Opening hours"><input value={shopForm.opening_hours} onChange={e=>changeShop("opening_hours",e.target.value)} placeholder="e.g. Mon–Sat, 8am–6pm" /></Field>
     <Field label="Shop logo/photo (JPG, PNG or WebP; max 5 MB)"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setShopPhoto(e.target.files?.[0]||null)} /></Field>
     <Field label="About the shop" wide><textarea value={shopForm.description} onChange={e=>changeShop("description",e.target.value)} rows={3}/></Field>
     <button disabled={busy} style={btn}>{busy?"Saving…":"Save and publish shop"}</button><button type="button" onClick={()=>setShowShopForm(false)} style={secondary}>Cancel</button>
    </form>}
    {showProductForm&&shop&&<form onSubmit={addProduct} style={formGrid}><h3 style={{gridColumn:"1/-1"}}>Add a product</h3>
     <Field label="Product name *"><input required value={productForm.product_name} onChange={e=>changeProduct("product_name",e.target.value)} /></Field>
     <Field label="Price in naira *"><input required type="number" min="0" step="0.01" value={productForm.price} onChange={e=>changeProduct("price",e.target.value)} /></Field>
     <Field label="Category"><input value={productForm.category} onChange={e=>changeProduct("category",e.target.value)} placeholder="e.g. Groceries, Fashion, Electronics" /></Field>
     <Field label="Availability"><select value={productForm.availability} onChange={e=>changeProduct("availability",e.target.value)}><option>In stock</option><option>Out of stock</option><option>Made to order</option></select></Field>
     <Field label="Product photo (JPG, PNG or WebP; max 5 MB)"><input required type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setProductPhoto(e.target.files?.[0]||null)} /></Field>
     <Field label="Description" wide><textarea rows={3} value={productForm.description} onChange={e=>changeProduct("description",e.target.value)} /></Field>
     <button disabled={busy} style={btn}>{busy?"Adding…":"Publish product"}</button><button type="button" onClick={()=>setShowProductForm(false)} style={secondary}>Cancel</button>
    </form>}
   </div>}
   {!user&&<p style={{background:"#fff",padding:16,borderRadius:10}}>Want to list your shop? <Link href="/#account" style={{color:"#176b48",fontWeight:700}}>Sign in or create a NaijaLink account</Link>, then return here.</p>}
   <section aria-labelledby="featured-shops" style={{margin:"34px 0 42px"}}>
    <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"end",flexWrap:"wrap"}}>
     <div><p style={{fontSize:12,fontWeight:700,letterSpacing:1,color:"#39815b"}}>DISCOVER ESTABLISHED RETAILERS</p><h2 id="featured-shops" style={{fontSize:30,margin:"5px 0"}}>Featured Nigerian shops</h2></div>
     <span style={{fontSize:12,color:"#65746b"}}>Independent shop directory</span>
    </div>
    <p style={{color:"#5c6d64",lineHeight:1.6,maxWidth:760}}>Explore these retailers' own websites and catalogues. These are independent directory references, not registered or endorsed NaijaLink sellers. Prices, stock and branch details are controlled by each retailer.</p>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(230px,1fr))",gap:16,marginTop:18}}>
     {[
      {name:"Technocrat",tag:"Computers, laptops & gadgets",area:"Ikeja and Ikorodu, Lagos",url:"https://www.technocrat.com.ng/",letter:"T",bg:"linear-gradient(135deg,#123f31,#3d9b70)",desc:"Computers, laptops, smartphones and tech accessories."},
      {name:"Made by Nigerians",tag:"Made-in-Nigeria products",area:"Lagos · check retailer for current branches",url:"https://mbn.ng/",letter:"M",bg:"linear-gradient(135deg,#8a3d21,#e7a34a)",desc:"Discover Nigerian brands, fashion, beauty and locally made goods."},
      {name:"LIAM MART",tag:"Retail & everyday shopping",area:"See official website for locations",url:"https://liammart.com/",letter:"L",bg:"linear-gradient(135deg,#254b86,#58a8d4)",desc:"Browse the retailer's current range and store information."},
      {name:"Cash 'N' Carry",tag:"Electronics & home appliances",area:"Multiple Lagos branches",url:"https://cncafrica.com/",letter:"C",bg:"linear-gradient(135deg,#693c19,#d48b35)",desc:"Televisions, refrigerators, air conditioners and household appliances."},
      {name:"MallMart",tag:"Supermarket & household shopping",area:"See official website for locations",url:"https://mallmartng.com/",letter:"MM",bg:"linear-gradient(135deg,#4d347e,#9b75c9)",desc:"Explore the retailer's website for its current products and details."}
     ].map(s=><article key={s.name} style={{background:"#fff",border:"1px solid #e4ece6",borderRadius:15,overflow:"hidden",boxShadow:"0 5px 20px #163b2810"}}>
      <div aria-hidden="true" style={{height:112,display:"grid",placeItems:"center",background:s.bg,color:"#fff",fontWeight:900,fontSize:36,letterSpacing:1}}>{s.letter}</div>
      <div style={{padding:17}}><small style={{color:"#43805e",fontWeight:700}}>{s.tag}</small><h3 style={{margin:"8px 0 5px",fontSize:20}}>{s.name}</h3><p style={{fontSize:13,color:"#65746b",margin:"0 0 10px"}}>📍 {s.area}</p><p style={{fontSize:14,lineHeight:1.55,color:"#5c6d64",minHeight:44}}>{s.desc}</p><a href={s.url} target="_blank" rel="noopener noreferrer" style={{...btn,display:"inline-block",textDecoration:"none"}}>Visit official website ↗</a></div>
     </article>)}
    </div>
    <p style={{fontSize:12,color:"#65746b",lineHeight:1.6,marginTop:14}}>The coloured lettermarks are original NaijaLink directory placeholders, not the retailers' official logos. Contact each retailer directly to confirm product availability, prices and branch details.</p>
   </section>
   <div id="products" style={{display:"flex",justifyContent:"space-between",gap:15,flexWrap:"wrap",alignItems:"end"}}><div><p style={{fontSize:12,fontWeight:700,letterSpacing:1,color:"#39815b"}}>FIND SOMETHING NEAR YOU</p><h2 style={{fontSize:30,margin:"5px 0"}}>Products from local shops</h2></div><span>{visible.length} products</span></div>
   <div style={{display:"flex",gap:10,margin:"18px 0 24px",flexWrap:"wrap"}}><input aria-label="Search products" placeholder="Search products or shops…" value={search} onChange={e=>setSearch(e.target.value)} style={{...inputStyle,flex:"1 1 240px"}}/><select value={stateFilter} onChange={e=>setStateFilter(e.target.value)} style={inputStyle}><option>All states</option>{states.map(s=><option key={s}>{s}</option>)}</select></div>
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(235px,1fr))",gap:18}}>
    {visible.map(p=><article key={p.id} style={{background:"white",borderRadius:14,overflow:"hidden",boxShadow:"0 5px 20px #163b2810"}}>
      {p.image_url?<img src={p.image_url} alt={p.product_name} style={{width:"100%",height:175,objectFit:"cover"}}/>:<div style={{height:130,display:"grid",placeItems:"center",background:"#e9f2eb",fontSize:42}}>🛍️</div>}
      <div style={{padding:16}}><small style={{color:"#43805e"}}>{p.category||"PRODUCT"}</small><h3 style={{margin:"7px 0"}}>{p.product_name}</h3><strong style={{fontSize:19,color:"#176b48"}}>{money(p.price)}</strong><p style={{fontSize:14,lineHeight:1.5,color:"#5c6d64"}}>{p.description||"Contact the shop for more details."}</p><p style={{fontSize:13}}>📍 {p.shop_profiles?.city}, {p.shop_profiles?.state}</p><p style={{fontSize:13,fontWeight:700}}>{p.availability}</p><strong>{p.shop_profiles?.shop_name}</strong><p style={{fontSize:13,color:"#63736b"}}>{p.shop_profiles?.address}</p>{p.shop_profiles?.phone&&<a href={`tel:${p.shop_profiles.phone}`} style={{...btn,display:"inline-block",textDecoration:"none",marginRight:7}}>Call shop</a>}{(p.shop_profiles?.whatsapp_phone||p.shop_profiles?.phone)&&<a href={`https://wa.me/${(p.shop_profiles.whatsapp_phone||p.shop_profiles.phone).replace(/\\D/g,"").replace(/^0/,"234")}`} target="_blank" rel="noreferrer" style={{...btn,display:"inline-block",textDecoration:"none",marginTop:8}}>WhatsApp shop</a>}{user?.id===p.owner_id&&<button onClick={()=>toggleProduct(p)} style={{...secondary,display:"block",marginTop:10}}>Mark {p.availability==="Out of stock"?"in stock":"out of stock"}</button>}</div>
    </article>)}
   </div>
   {visible.length===0&&<div style={{background:"white",padding:30,textAlign:"center",borderRadius:12}}>No products have been listed yet. Shop owners can sign in and add their first product.</div>}
   <p style={{fontSize:12,color:"#65746b",marginTop:28,lineHeight:1.6}}>NaijaLink helps customers discover shops and contact sellers. Shop and product photos are uploaded directly by shop owners. Product details, prices and availability are supplied by shop owners. Confirm details directly with the seller before making a purchase. NaijaLink does not process payments in this first release.</p>
  </section>
 </main>;
}

const inputStyle:React.CSSProperties={padding:12,border:"1px solid #d7e1da",borderRadius:8,background:"white",minWidth:150};
const btn:React.CSSProperties={padding:"11px 15px",border:0,borderRadius:8,background:"#176b48",color:"white",fontWeight:700,cursor:"pointer"};
const secondary:React.CSSProperties={padding:"11px 15px",border:"1px solid #cbd8cf",borderRadius:8,background:"white",color:"#315447",cursor:"pointer"};
const formGrid:React.CSSProperties={display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:20,borderTop:"1px solid #e5ece7",paddingTop:18};
function Field({label,children,wide}:{label:string;children:React.ReactNode;wide?:boolean}){return <label style={{display:"flex",flexDirection:"column",gap:6,fontSize:13,fontWeight:700,gridColumn:wide?"1/-1":undefined}}>{label}{children}</label>}

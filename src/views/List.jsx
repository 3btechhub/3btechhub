import { useEffect, useState } from "react";
const CATEGORIES={Service:"services",Product:"products",Technician:"technicians",Workshop:"workshops"};
export default function ListView(){
 const [category,setCategory]=useState("Service");
 const [items,setItems]=useState([]);
 useEffect(()=>{try{setItems(JSON.parse(localStorage.getItem("3btechhub:manager:"+CATEGORIES[category])||"[]"))}catch{setItems([])}},[category]);
 return <main style={{padding:24}}><h1>Content List</h1><label>Content Category <select value={category} onChange={e=>setCategory(e.target.value)}>{Object.keys(CATEGORIES).map(name=><option key={name}>{name}</option>)}</select></label><ul>{items.map(item=><li key={item.id}><a href={`#/home/detail?id=${encodeURIComponent(item.id)}&category=${encodeURIComponent(category)}`}>{item.name}</a></li>)}</ul>{!items.length&&<p>No items in this category.</p>}</main>;
}
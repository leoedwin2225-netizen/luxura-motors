import { createClient } from "@/lib/supabase/server";
import CarCard from "@/components/CarCard";
import type { Car } from "@/types/database";
export default async function Inventory({searchParams}:{searchParams:Promise<{q?:string}>}){
 const {q=""}=await searchParams; const supabase=await createClient(); let query=supabase.from("cars").select("*").eq("status","approved").order("created_at",{ascending:false});
 if(q) query=query.or(`title.ilike.%${q}%,brand.ilike.%${q}%,model.ilike.%${q}%`);
 const {data}=await query;
 return <main className="page container"><div className="page-head"><div className="eyebrow">THE COLLECTION</div><h1 className="page-title">Explore automobiles</h1><p className="muted">Discover exceptional vehicles from verified marketplace listings.</p></div><form className="filters"><input name="q" defaultValue={q} placeholder="Search make or model..."/><button className="btn">Search</button></form>{data?.length?<div className="grid">{(data as Car[]).map(car=><CarCard key={car.id} car={car}/>)}</div>:<div className="empty">No approved vehicles found. Try another search or check back soon.</div>}</main>;
}

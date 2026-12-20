
import React,{useState,useEffect} from "react";
import {ArrowLeft,RefreshCw,Users,CalendarDays,Wallet,CheckCircle2,Clock,XCircle} from "lucide-react";
import Config from "../config/Config";

export default function BrandApplications(){
const user=JSON.parse(localStorage.getItem("influnexa_user")||"null");
const brandEmail=(user?.email||user?.brandEmail||"").trim().toLowerCase();
const [applications,setApplications]=useState([]);
const [loading,setLoading]=useState(true);
const [error,setError]=useState("");
const [updating,setUpdating]=useState("");
const fetchApplications=async()=>{try{setLoading(true);const res=await fetch(`${Config.API_URL}/creator-campaign-applications/brand?brandEmail=${encodeURIComponent(brandEmail)}`);const data=await res.json();if(!res.ok)throw new Error(data.message||"Unable to load applications");setApplications(Array.isArray(data)?data:data.applications||[]);setError("");}catch(e){setError(e.message);}finally{setLoading(false);}};
useEffect(()=>{if(!brandEmail){setError("Brand email not found. Please login again.");setLoading(false);return;}fetchApplications();const timer=setInterval(fetchApplications,10000);return()=>clearInterval(timer);},[brandEmail]);
const updateStatus=async(id,status)=>{try{setUpdating(id);const res=await fetch(`${Config.API_URL}/creator-campaign-applications/${id}/status`,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({brandEmail,status})});const data=await res.json();if(!res.ok)throw new Error(data.message||"Status update failed");setApplications(prev=>prev.map(a=>a._id===id?{...a,status}:a));}catch(e){alert(e.message);}finally{setUpdating("");}};
return <div className="w-full min-h-[calc(100vh-70px)] bg-[#f7f8f5] p-4 sm:p-6 lg:p-8">
<div className="mx-auto max-w-[1400px] space-y-6">
<div className="flex flex-wrap items-center justify-between gap-4">
<div><h1 className="text-2xl font-black text-slate-900 sm:text-3xl">Creator Applications</h1><p className="mt-1 text-sm text-slate-500">Manage creators applying to your campaigns.</p></div>

</div>
<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
{[["Total Applications",applications.length,Users],["Under Review",applications.filter(a=>(a.status||"Under Review")==="Under Review").length,Clock],["Approved",applications.filter(a=>a.status==="Approved").length,CheckCircle2],["Rejected",applications.filter(a=>a.status==="Rejected").length,XCircle]].map(([label,value,Icon])=><div key={label} className="rounded-2xl border bg-white p-4 shadow-sm"><Icon className="mb-3 text-teal-700" size={20}/><p className="text-2xl font-black text-slate-900">{value}</p><p className="text-xs text-slate-500">{label}</p></div>)}
</div>
{loading?<div className="rounded-2xl bg-white p-12 text-center text-slate-400">Loading applications...</div>:error?<div className="rounded-2xl bg-white p-10 text-center text-red-500">{error}</div>:applications.length===0?<div className="rounded-2xl bg-white p-12 text-center"><Users className="mx-auto mb-3 text-slate-300" size={35}/><h3 className="font-bold text-slate-700">No applications yet</h3><p className="mt-1 text-sm text-slate-400">Creator applications will appear here.</p></div>:<div className="space-y-4">{applications.map(a=><div key={a._id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
<div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-base font-extrabold text-slate-900">{a.creatorName}</h2><p className="mt-1 text-xs text-slate-500">{a.creatorEmail}</p></div><span className={`rounded-full px-3 py-1.5 text-xs font-bold ${a.status==="Approved"?"bg-emerald-50 text-emerald-700":a.status==="On Hold"?"bg-amber-50 text-amber-700":a.status==="Rejected"?"bg-red-50 text-red-700":a.status==="Shortlisted"?"bg-blue-50 text-blue-700":"bg-slate-100 text-slate-600"}`}>{a.status||"Under Review"}</span></div>
<div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Applied Campaign</p><h3 className="mt-1 text-base font-bold text-slate-800">{a.campaignTitle}</h3><p className="mt-1 text-xs text-slate-500">{a.brandName||"Your Brand"}</p></div>
<div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{[["Platform",a.platform],["Category",a.category],["Budget",a.budgetLabel],["Deliverables",a.deliverables],["Applied Date",a.createdAt?new Date(a.createdAt).toLocaleDateString("en-IN"):"—"]].map(([label,value])=><div key={label}><p className="text-xs text-slate-400">{label}</p><p className="mt-1 text-sm font-semibold text-slate-700">{value||"Not specified"}</p></div>)}</div>
<div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4"><button disabled={updating===a._id} onClick={()=>updateStatus(a._id,"Shortlisted")} className="rounded-lg bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 disabled:opacity-50">Shortlist</button><button disabled={updating===a._id} onClick={()=>updateStatus(a._id,"Approved")} className="rounded-lg bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 disabled:opacity-50">Accept Creator</button><button disabled={updating===a._id} onClick={()=>updateStatus(a._id,"On Hold")} className="rounded-lg bg-amber-50 px-4 py-2 text-xs font-bold text-amber-700 disabled:opacity-50">On Hold</button><button disabled={updating===a._id} onClick={()=>updateStatus(a._id,"Rejected")} className="rounded-lg bg-red-50 px-4 py-2 text-xs font-bold text-red-700 disabled:opacity-50">Reject</button></div>
</div>)}</div>}
</div></div>;
}

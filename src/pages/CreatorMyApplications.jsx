
import React,{useState,useEffect} from "react";
import Config from "../config/Config";
import {Home,Megaphone,Bookmark,MessageCircle,Wallet,Bell,Search,Heart,Share2,MapPin,Users,SlidersHorizontal,ArrowRight,CheckCircle2,Eye,Star,Handshake,Clock,XCircle,Send} from "lucide-react";
import logo from "../assets/influnexa-logo.png";
const statuses=["All Applications","Under Review","Shortlisted","Approved","On Hold","Rejected"],colors={"Under Review":"bg-blue-50 text-blue-700","Shortlisted":"bg-violet-50 text-violet-700","Approved":"bg-emerald-50 text-emerald-700","On Hold":"bg-orange-50 text-orange-700","Rejected":"bg-red-50 text-red-700"};
export default function CreatorMyApplications(){
    const [applications,setApplications]=useState([]);
const [loading,setLoading]=useState(true);
useEffect(()=>{
  const fetchApplications=async()=>{
    try{
      const user=JSON.parse(localStorage.getItem("influnexa_user")||"null");

      if(!user?.id||user.accountType!=="creator"){
        setApplications([]);
        return;
      }

      const response=await fetch(`${Config.API_URL}/creator-campaign-applications/mine?creatorId=${encodeURIComponent(user.id)}`);

      if(!response.ok)throw new Error("Unable to fetch applications.");

      const result=await response.json();

      setApplications(result.map(a=>({
        ...a,
        id:a._id,
        title:a.campaignTitle,
        brand:a.brandName,
        date:new Date(a.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}),
        category:a.category,
        platform:a.platform,
        content:a.deliverables||"Not specified",
        payment:a.budgetLabel||"As per brand guidelines",
        img:a.image||"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=300"
      })));

    }catch(error){
      console.error("Applications fetch error:",error);
    }finally{
      setLoading(false);
    }
  };

  fetchApplications();
},[]);
const [tab,setTab]=useState("All Applications"),[search,setSearch]=useState(""),[category,setCategory]=useState("All Categories"),[platform,setPlatform]=useState("All Platforms"),[sort,setSort]=useState("Latest Applied"),[selected,setSelected]=useState(null);
const count=s=>s==="All Applications"?applications.length:applications.filter(a=>a.status===s).length;
const availableCategories=[...new Set(applications.map(a=>a.category).filter(Boolean))];
const availablePlatforms=[...new Set(applications.flatMap(a=>String(a.platform||"").split(",").map(p=>p.trim()).filter(Boolean)))];
const filtered=applications.filter(a=>(tab==="All Applications"||a.status===tab)&&(a.title+a.brand).toLowerCase().includes(search.toLowerCase())&&(category==="All Categories"||a.category===category)&&(platform==="All Platforms"||a.platform===platform)).sort((a,b)=>sort==="Campaign Name"?a.title.localeCompare(b.title):new Date(b.createdAt)-new Date(a.createdAt));

const stats=[["Total Applications",applications.length,Send,"text-blue-600 bg-blue-50"],["Under Review",count("Under Review"),Eye,"text-blue-600 bg-blue-50"],["Shortlisted",count("Shortlisted"),Star,"text-emerald-700 bg-emerald-50"],["Approved",count("Approved"),Handshake,"text-violet-700 bg-violet-50"],["On Hold",count("On Hold"),Clock,"text-orange-600 bg-orange-50"],["Rejected",count("Rejected"),XCircle,"text-red-600 bg-red-50"]];
const nav=[["Home",Home],["Campaigns",Megaphone],["Saved",Bookmark],["Messages",MessageCircle],["Earnings",Wallet]];
return <div className="min-h-screen bg-slate-50 pb-20 text-slate-900 lg:pb-5">
<header className="fixed top-0 z-50 flex h-[68px] w-full items-center justify-between bg-[#071326] px-4 text-white shadow"><a href="/creator/dashboard" className="flex items-center gap-2"><img src={logo} className="h-11 w-11 rounded-xl bg-black object-contain p-1"/><span><b className="text-xl">Influnexa</b><small className="block text-[8px] tracking-[2px]">INFLUENCE. CONNECT. GROW.</small></span></a><nav className="hidden gap-7 text-sm lg:flex">{nav.map(([n])=><a href={n==="Home"||n==="Campaigns"?"/creator/dashboard":`/creator/${n.toLowerCase()}`} className={n==="Campaigns"?"rounded-full bg-emerald-600 px-4 py-2":""}>{n}</a>)}</nav><div className="flex items-center gap-3"><Bell/><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100" className="h-10 w-10 rounded-full object-cover"/></div></header>
<aside className="fixed bottom-0 left-0 top-[68px] z-40 hidden w-[230px] space-y-4 overflow-y-auto bg-slate-50 p-3 lg:block"><section className="rounded-2xl bg-white p-5 text-center shadow"><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200" className="mx-auto h-24 w-24 rounded-full object-cover"/><h2 className="mt-2 font-black">Creator Name</h2><p className="text-xs text-slate-500">@yourusername</p><p className="my-3 text-xs text-emerald-700"><CheckCircle2 className="inline" size={15}/> Verified Creator</p><div className="grid grid-cols-3 text-xs"><span>24.8K<br/>Followers</span><span>6.2%<br/>Eng. Rate</span><span>Lifestyle<br/>Niche</span></div><a href="/creator/profile" className="mt-4 block rounded-xl border border-emerald-700 p-2 text-sm font-bold text-emerald-800">✎ Edit Profile</a></section>
<section className="rounded-2xl bg-white p-3 shadow">
{["Campaign Feed","My Applications","My Collaborations","Deliverables","Saved Campaigns","Interested","Earnings","Profile","Insights"].map((n,i)=><a key={n} href={i===0?"/creator/dashboard":i===1?"/creator/my-applications":i===2?"/creator/my-collaborations":i===3?"/creator/deliverables":i===7?"/creator/profile":`/creator/${n.toLowerCase().replaceAll(" ","-")}`} className={`mb-1 flex gap-3 rounded-xl p-3 text-sm font-semibold ${i===1?"bg-emerald-100 text-emerald-900":""}`}>{["⌂","▤","🤝","📁","♧","♡","₹","♙","▥"][i]} {n}</a>)}
</section>
<section className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-100 p-5"><div className="text-3xl">👑</div><h3 className="text-xl font-black">Get More Brand Deals</h3><p className="my-3 text-sm">✓ Complete your profile<br/>✓ Add your media kit<br/>✓ Keep your stats updated</p><a href="/creator/profile" className="block rounded-xl bg-emerald-800 p-3 text-center text-sm font-bold text-white">Complete Now →</a></section></aside>
<main className="min-w-0 px-3 pb-10 pt-20 sm:px-5 lg:ml-[230px] lg:mr-[250px] lg:px-6">
<div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-black sm:text-3xl">Creator My Applications</h1><p className="mt-1 text-sm text-slate-500">Track and manage all your campaign applications in one place.</p></div><span className="rounded-full bg-emerald-100 p-3 text-sm font-bold text-emerald-900">{applications.length} Applications</span></div>
<div className="my-5 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">{stats.map(([n,v,I,c])=><div key={n} className="rounded-xl border bg-white p-3"><div className={`mb-2 flex h-9 w-9 items-center justify-center rounded-full ${c}`}><I size={19}/></div><b className="text-2xl">{v}</b><p className="text-[11px] text-slate-500">{n}</p></div>)}</div>
<div className="flex gap-5 overflow-x-auto border-b">{statuses.map(s=><button key={s} onClick={()=>setTab(s)} className={`shrink-0 border-b-2 px-2 py-3 text-xs font-bold ${tab===s?"border-emerald-700 text-emerald-800":"border-transparent text-slate-500"}`}>{s} ({count(s)})</button>)}</div>
<div className="my-4 flex flex-wrap gap-2"><div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg border bg-white px-3"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search campaigns or brands..." className="w-full py-2.5 text-xs outline-none"/></div><select value={category} onChange={e=>setCategory(e.target.value)} className="rounded-lg border bg-white p-2 text-xs"><option value="All Categories">All Categories</option>{availableCategories.map(x=><option key={x} value={x}>{x}</option>)}</select><select value={platform} onChange={e=>setPlatform(e.target.value)} className="rounded-lg border bg-white p-2 text-xs"><option value="All Platforms">All Platforms</option>{availablePlatforms.map(x=><option key={x} value={x}>{x}</option>)}</select><select value={sort} onChange={e=>setSort(e.target.value)} className="rounded-lg border bg-white p-2 text-xs"><option>Latest Applied</option><option>Campaign Name</option></select></div>
<div className="space-y-3">{loading?<div className="rounded-xl border bg-white p-10 text-center text-sm text-gray-500">Loading applications...</div>:filtered.length===0?<div className="rounded-xl border bg-white p-10 text-center text-sm text-gray-500">No applications found.</div>:filtered.map(a=><article key={a.id} className="flex flex-wrap items-center gap-3 rounded-xl border bg-white p-3 shadow-sm sm:flex-nowrap sm:p-4"><img src={a.img} className="h-20 w-20 rounded-lg object-cover sm:h-24 sm:w-24"/><div className="min-w-0 flex-1"><b className="text-sm">{a.title}</b><p className="mt-1 text-xs font-semibold text-slate-600">{a.brand} <span className="text-blue-600">✓</span></p><p className="mt-2 text-[11px] text-slate-500">{a.platform} · {a.content}</p><span className="mt-2 inline-block rounded-md bg-emerald-50 px-2 py-1 text-[10px] text-emerald-800">{a.payment}</span></div><div className="min-w-[90px] text-xs text-slate-500">Applied on<br/><b className="text-slate-800">{a.date}</b></div><span className={`rounded-full px-3 py-2 text-[11px] font-bold ${colors[a.status]}`}>{a.status}</span><button onClick={()=>setSelected(a)} className="rounded-lg border px-4 py-2 text-xs font-bold hover:bg-slate-50">View</button></article>)}</div>
</main>
<aside className="hidden space-y-5 p-3 lg:fixed lg:right-0 lg:top-[68px] lg:block lg:h-[calc(100vh-68px)] lg:w-[250px] lg:overflow-y-auto"><section className="rounded-2xl bg-emerald-50 p-5"><h3 className="font-black text-emerald-900">🚀 Keep Going!</h3><p className="my-2 text-xs text-slate-600">Apply to more campaigns to increase your chances of collaboration.</p><a href="/creator/dashboard" className="block rounded-lg bg-emerald-800 p-3 text-center text-xs font-bold text-white">Discover New Campaigns →</a></section><section className="rounded-xl bg-white p-5 shadow-sm"><h3 className="font-black">Profile Strength</h3><b className="my-3 block text-3xl text-emerald-700">85%</b><p className="text-xs text-slate-500">✓ Profile Photo<br/><br/>✓ Social Accounts Connected<br/><br/>✓ Audience Insights Added<br/><br/>✓ Portfolio Updated</p></section><section className="rounded-xl bg-white p-5 shadow-sm"><h3 className="font-black">Tips to Get Selected</h3>{["Keep your profile updated","Personalize your application","Showcase relevant work","Respond quickly"].map(x=><p key={x} className="my-4 text-xs">✦ {x}</p>)}</section></aside>
{selected&&<div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"><div className="w-full max-w-md rounded-2xl bg-white p-5"><div className="flex justify-between"><h2 className="font-black">Application Details</h2><button onClick={()=>setSelected(null)}><XCircle/></button></div><img src={selected.img} className="mt-4 h-40 w-full rounded-xl object-cover"/><h3 className="mt-3 font-bold">{selected.title}</h3><p className="text-sm text-slate-500">{selected.brand}</p><p className="mt-3 text-sm">Status: <b>{selected.status}</b></p><p className="mt-2 text-sm">Applied on: {selected.date}</p><p className="mt-2 text-sm">Platform: {selected.platform}</p><button onClick={()=>setSelected(null)} className="mt-5 w-full rounded-lg bg-emerald-800 p-3 text-sm font-bold text-white">Close</button></div></div>}
<nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-around border-t bg-white px-1 py-2 shadow-lg lg:hidden">{nav.map(([n,Icon])=><a href={n==="Home"||n==="Campaigns"?"/creator/dashboard":`/creator/${n.toLowerCase()}`} className={`flex flex-col items-center gap-1 px-3 py-1 text-[10px] ${n==="Campaigns"?"rounded-xl bg-emerald-50 font-bold text-emerald-800":"text-slate-600"}`}><Icon size={21}/>{n}</a>)}</nav>
</div>;
}

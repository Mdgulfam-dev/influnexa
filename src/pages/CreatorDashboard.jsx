
import React,{useState,useEffect} from "react";
import {Home,Megaphone,Bookmark,MessageCircle,Wallet,Bell,Search,Heart,Share2,MapPin,Users,SlidersHorizontal,ArrowRight,CheckCircle2} from "lucide-react";
import {io} from "socket.io-client";
import Config from "../config/Config";
import logo from "../assets/influnexa-logo.png";
export default function CreatorDashboard(){
const [appliedCampaigns,setAppliedCampaigns]=useState([]);
useEffect(()=>{
  const loadAppliedCampaigns=async()=>{
    try{
      const user=JSON.parse(localStorage.getItem("influnexa_user")||"null");
      if(!user?.id||user.accountType!=="creator")return;
      const response=await fetch(`${Config.API_URL}/creator-campaign-applications/mine?creatorId=${encodeURIComponent(user.id)}`);
      if(!response.ok)throw new Error("Unable to load applications");
      const result=await response.json();
      setAppliedCampaigns(result.map(a=>String(a.campaignId)));
    }catch(error){
      console.error("Applied campaigns fetch error:",error);
    }
  };
  loadAppliedCampaigns();
},[]);
const applyToCampaign=async(campaign)=>{
  try{
    const user=JSON.parse(localStorage.getItem("influnexa_user")||"null");

    if(!user?.id||user.accountType!=="creator"){
      alert("Please login with your creator account first.");
      return;
    }

    const response=await fetch(`${Config.API_URL}/creator-campaign-applications`,{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        campaignId:campaign._id,
        creatorId:user.id
      })
    });

    const result=await response.json();

    if(!response.ok){
      throw new Error(result.message||"Unable to apply.");
    }

   setAppliedCampaigns(old=>old.includes(String(campaign._id))?old:[...old,String(campaign._id)]);
    alert("Application submitted successfully!");

  }catch(error){
    alert(error.message||"Unable to submit application.");
  }
};
const [tab,S]=useState("All Campaigns"),[search,Q]=useState(""),[saved,V]=useState([]),[liked,L]=useState([]),[filter,F]=useState(""),[show,M]=useState(false),[selectedPlatforms,setSelectedPlatforms]=useState([]),[appliedPlatforms,setAppliedPlatforms]=useState([]),[selectedFollowers,setSelectedFollowers]=useState("All"),[appliedFollowers,setAppliedFollowers]=useState("All");
const [published,setPublished]=useState([]);
useEffect(()=>{const fetchCampaigns=async()=>{try{const response=await fetch(`${Config.API_URL}/brand-campaigns/published`);if(!response.ok)throw new Error("Failed to fetch campaigns");setPublished(await response.json());}catch(error){console.error("Campaign fetch error:",error);}};fetchCampaigns();const socket=io(Config.API_URL.replace(/\/api$/,""));socket.on("brandCampaign:published",campaign=>setPublished(old=>old.some(item=>item._id===campaign._id)?old:[campaign,...old]));return()=>socket.disconnect();},[]);
const allCampaigns=published.map(c=>({...c,id:c._id,desc:c.description||"",type:c.type||"Paid",img:"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600",match:90,followers:c.minFollowers||"Any",category:c.category||"General",location:c.country==="India"?"Pan-India":c.country||"Pan-India",payout:c.budgetType==="Barter (Product)"?"Product Exchange":c.budgetType==="Range"?`₹${c.budgetMin} - ₹${c.budgetMax}`:c.budget?`₹${c.budget}`:"As per brand guidelines",likes:0}));
const followerCount=value=>{const n=parseFloat(String(value||"0").replace(/,/g,""));return /k/i.test(String(value))?n*1000:n||0;};
const availableCategories=[...new Set(allCampaigns.map(c=>c.category).filter(Boolean))];
const availablePlatforms=[...new Set(allCampaigns.flatMap(c=>Array.isArray(c.platforms)?c.platforms:[c.platform].filter(Boolean)).flatMap(p=>String(p).split(",").map(x=>x.trim())).filter(Boolean))];
const followerRanges=[{label:"Below 10K",min:0,max:9999},{label:"10K – 50K",min:10000,max:50000},{label:"50K – 100K",min:50001,max:100000},{label:"100K+",min:100001,max:Infinity}];
const availableFollowerRanges=followerRanges.filter(r=>allCampaigns.some(c=>{const n=followerCount(c.minFollowers);return n>=r.min&&n<=r.max;}));
const items=allCampaigns.filter(c=>{const platforms=Array.isArray(c.platforms)?c.platforms:[c.platform].filter(Boolean);const minFollowers=followerCount(c.minFollowers);const platformMatch=!appliedPlatforms.length||appliedPlatforms.some(p=>platforms.some(x=>String(x).toLowerCase()===p.toLowerCase()));const followerMatch=appliedFollowers==="All"||(appliedFollowers==="Below 10K"&&minFollowers<10000)||(appliedFollowers==="10K – 50K"&&minFollowers>=10000&&minFollowers<=50000)||(appliedFollowers==="50K – 100K"&&minFollowers>50000&&minFollowers<=100000)||(appliedFollowers==="100K+"&&minFollowers>100000);return (c.title+c.brand+c.desc).toLowerCase().includes(search.toLowerCase())&&(!filter||(c.category||"").toLowerCase().includes(filter.toLowerCase()))&&platformMatch&&followerMatch;});
const nav=[["Home",Home],["Campaigns",Megaphone],["Saved",Bookmark],["Messages",MessageCircle],["Earnings",Wallet]];
const filteredItems=items.filter(c=>{const deadline=c.deadline?new Date(c.deadline):null;const daysLeft=deadline?(deadline-new Date())/86400000:null;const payoutAmount=Number(String(c.budget||c.budgetMax||c.payout||"").replace(/[^\d.]/g,""))||0;const isNew=c.createdAt&&(Date.now()-new Date(c.createdAt).getTime())<=7*86400000;if(tab==="High Payout")return payoutAmount>=5000;if(tab==="New")return isNew;if(tab==="Closing Soon")return daysLeft!==null&&daysLeft>=0&&daysLeft<=3;return true;});
return <div className="min-h-screen bg-slate-50 pb-20 text-slate-900 lg:pb-5">
<header className="sticky top-0 z-40 flex h-[68px] items-center justify-between bg-[#071326] px-4 text-white shadow"><a href="/creator/dashboard" className="flex items-center gap-2"><img src={logo} className="h-11 w-11 rounded-xl bg-black object-contain p-1"/><span><b className="text-xl">Influnexa</b><small className="block text-[8px] tracking-[2px]">INFLUENCE. CONNECT. GROW.</small></span></a><nav className="hidden gap-7 text-sm lg:flex">{nav.map(([n])=><a href={n==="Home"||n==="Campaigns"?"/creator/dashboard":`/creator/${n.toLowerCase()}`} className={n==="Campaigns"?"rounded-full bg-emerald-600 px-4 py-2":""}>{n}</a>)}</nav><div className="flex items-center gap-3"><Bell/><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100" className="h-10 w-10 rounded-full object-cover"/></div></header>
<div className="mx-auto grid max-w-[1600px] gap-5 p-3 sm:p-5 lg:grid-cols-[230px_minmax(0,1fr)_250px]">
<aside className="hidden space-y-4 lg:block"><section className="rounded-2xl bg-white p-5 text-center shadow"><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200" className="mx-auto h-24 w-24 rounded-full object-cover"/><h2 className="mt-2 font-black">Creator Name</h2><p className="text-xs text-slate-500">@yourusername</p><p className="my-3 text-xs text-emerald-700"><CheckCircle2 className="inline" size={15}/> Verified Creator</p><div className="grid grid-cols-3 text-xs"><span>24.8K<br/>Followers</span><span>6.2%<br/>Eng. Rate</span><span>Lifestyle<br/>Niche</span></div><a href="/creator/profile" className="mt-4 block rounded-xl border border-emerald-700 p-2 text-sm font-bold text-emerald-800">✎ Edit Profile</a></section><section className="rounded-2xl bg-white p-3 shadow">{["Campaign Feed","My Applications","My Collaborations","Deliverables","Saved Campaigns","Interested","Earnings","Profile","Insights"].map((n,i)=><a href={i===0?"/creator/dashboard":i===1?"/creator/my-applications":i===2?"/creator/my-collaborations":i===3?"/creator/deliverables":i===7?"/creator/profile":`/creator/${n.toLowerCase().replaceAll(" ","-")}`} className={`mb-1 flex gap-3 rounded-xl p-3 text-sm font-semibold ${i===0?"bg-emerald-100 text-emerald-900":""}`}>{["⌂","▤","🤝","📁","♧","♡","₹","♙","▥"][i]} {n}</a>)}</section><section className="rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-100 p-5"><div className="text-3xl">👑</div><h3 className="text-xl font-black">Get More Brand Deals</h3><p className="my-3 text-sm">✓ Complete your profile<br/>✓ Add your media kit<br/>✓ Keep your stats updated</p><a href="/creator/profile" className="block rounded-xl bg-emerald-800 p-3 text-center text-sm font-bold text-white">Complete Now →</a></section></aside>
<main className="min-w-0"><div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-black sm:text-3xl">Campaigns for You ✨</h1><p className="mt-1 text-sm text-slate-500">Personalized campaigns based on your niche, audience and location.</p></div><div className="rounded-full bg-emerald-100 p-3 text-sm font-bold text-emerald-900">🎯 92% Match</div></div>
<div className="my-4 flex gap-2"><div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border bg-white px-3"><Search size={18}/><input value={search} onChange={e=>Q(e.target.value)} placeholder="Search campaigns..." className="w-full py-3 text-sm outline-none"/></div><button onClick={()=>M(!show)} className="rounded-xl border bg-white px-3 lg:hidden"><SlidersHorizontal size={19}/></button></div>
<div className="mb-4 flex gap-2 overflow-x-auto">{["All Campaigns","High Payout","New","Closing Soon"].map(n=><button onClick={()=>S(n)} className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-bold ${tab===n?"bg-emerald-800 text-white":"bg-white shadow"}`}>{n}</button>)}</div>
<div className="mb-5 flex items-center justify-between rounded-2xl bg-gradient-to-r from-emerald-100 to-teal-50 p-5"><div><h2 className="text-xl font-black">Hi, Creator! 👋</h2><p className="mt-1 text-xs sm:text-sm">Handpicked campaigns based on your profile and audience.</p></div><span className="hidden text-5xl sm:block">🤳</span><span className="text-xs font-bold text-emerald-900">✓ Lifestyle<br/>✓ 10K–50K<br/>✓ Pan-India</span></div>
{show&&<div className="mb-4 rounded-xl bg-white p-4 lg:hidden"><div className="flex flex-wrap gap-2">{availableCategories.map(n=><button key={n} onClick={()=>F(filter===n?"":n)} className={`rounded-full border px-3 py-2 text-xs ${filter===n?"bg-emerald-100":""}`}>{n}</button>)}</div><button onClick={()=>F("")} className="mt-3 text-xs font-bold text-emerald-800">Clear filters</button></div>}
{filteredItems.length===0?<div className="rounded-2xl border bg-white p-10 text-center"><h3 className="text-lg font-black">No Campaigns Available</h3><p className="mt-2 text-sm text-slate-500">New campaigns published by brands will appear here.</p></div>:<div className="space-y-5">{filteredItems.map(c=><article key={c.id} className="rounded-2xl border bg-white p-3 shadow-sm sm:p-4"><div className="grid grid-cols-[105px_minmax(0,1fr)] gap-3 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-5"><img src={c.img} className="h-36 w-full rounded-xl object-cover sm:h-48"/><div className="min-w-0"><div className="mb-2 flex flex-wrap gap-2 text-[10px] font-bold"><span className="rounded-full bg-emerald-100 px-2 py-1 text-emerald-800">✦ {c.match}% Match</span><span className="rounded-full bg-green-50 px-2 py-1 text-green-800">· {c.type}</span></div><h3 className="text-sm font-black sm:text-lg">{c.title}</h3><p className="mt-1 min-w-0 break-words [overflow-wrap:anywhere] text-[11px] text-slate-600 sm:text-sm">{c.desc}</p><div className="my-3 grid grid-cols-2 gap-2 text-[10px] sm:grid-cols-3 sm:text-xs"><span><Users className="mr-1 inline text-emerald-700" size={16}/>{c.followers} Followers</span><span>▦ {c.category}</span><span><MapPin className="mr-1 inline text-emerald-700" size={16}/>{c.location}</span></div><div className="rounded-lg bg-emerald-50 p-2 text-[11px] font-black text-emerald-900 sm:text-sm">₹ Payout: {c.payout}</div><div className="mt-3 flex flex-wrap gap-2"><button onClick={()=>L(old=>old.includes(c.id)?old.filter(x=>x!==c.id):[...old,c.id])} className="flex-1 rounded-lg border border-emerald-700 px-2 py-2 text-[10px] font-bold text-emerald-800 sm:flex-none sm:px-4">{liked.includes(c.id)?"✓ Interested":"♨ Show Interest"}</button><button onClick={()=>applyToCampaign(c)} disabled={appliedCampaigns.includes(String(c._id))} className="flex-1 rounded-lg bg-emerald-800 px-3 py-2 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:bg-gray-400 sm:flex-none sm:px-5">{appliedCampaigns.includes(String(c._id))?"Applied ✓":"Apply Now →"}</button></div></div></div><div className="mt-3 flex gap-5 border-t pt-3 text-xs text-slate-500"><span>♡ {c.likes}</span><button onClick={()=>V(old=>old.includes(c.id)?old.filter(x=>x!==c.id):[...old,c.id])} className={saved.includes(c.id)?"text-emerald-700":""}><Bookmark size={17} className="inline"/> {saved.includes(c.id)?"Saved":"Save"}</button><button onClick={()=>navigator.clipboard?.writeText(window.location.href)}><Share2 size={17} className="inline"/> Share</button></div></article>)}</div>}
</main>
<aside className="hidden space-y-5 lg:block"><section className="rounded-2xl bg-white p-5 shadow"><h3 className="font-black">◎ Your Match Insights</h3><strong className="mt-3 block text-3xl text-emerald-800">92%</strong><p className="text-xs">Profile Match</p><div className="my-3 h-2 rounded-full bg-slate-100"><div className="h-2 w-[92%] rounded-full bg-emerald-700"/></div>{["Lifestyle Niche","24.8K Followers","6.2% Engagement","India (Pan-India)"].map(n=><p className="my-3 text-xs">✓ {n}</p>)}</section><section className="rounded-2xl bg-white p-5 shadow"><div className="mb-4 flex justify-between"><h3 className="font-black">⚑ Filters</h3><button onClick={()=>{F("");setSelectedPlatforms([]);setAppliedPlatforms([]);setSelectedFollowers("All");setAppliedFollowers("All");}} className="text-xs">Clear All</button></div><h4 className="mb-2 text-sm font-bold">Category</h4>{availableCategories.map(n=><label key={n} className="mb-3 flex gap-2 text-xs"><input type="checkbox" checked={filter===n} onChange={()=>F(filter===n?"":n)} className="accent-emerald-700"/>{n}</label>)}<h4 className="mb-2 mt-4 text-sm font-bold">Platform</h4>{availablePlatforms.map(p=><label key={p} className="mb-3 flex gap-2 text-xs"><input type="checkbox" checked={selectedPlatforms.includes(p)} onChange={()=>setSelectedPlatforms(old=>old.includes(p)?old.filter(x=>x!==p):[...old,p])} className="accent-emerald-700"/>{p}</label>)}<h4 className="mb-2 mt-4 text-sm font-bold">Followers Range</h4><select value={selectedFollowers} onChange={e=>setSelectedFollowers(e.target.value)} className="w-full rounded-lg border p-2 text-xs">
<option value="All">All Followers</option>
{availableFollowerRanges.map(r=><option key={r.label} value={r.label}>{r.label}</option>)}
</select><button onClick={()=>{setAppliedPlatforms(selectedPlatforms);setAppliedFollowers(selectedFollowers);}} className="mt-5 w-full rounded-xl bg-emerald-800 p-3 text-sm font-bold text-white">Apply Filters</button></section></aside></div>
<nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-around border-t bg-white px-1 py-2 shadow-lg lg:hidden">{nav.map(([n,Icon])=><a href={n==="Home"||n==="Campaigns"?"/creator/dashboard":`/creator/${n.toLowerCase()}`} className={`flex flex-col items-center gap-1 px-3 py-1 text-[10px] ${n==="Campaigns"?"rounded-xl bg-emerald-50 font-bold text-emerald-800":"text-slate-600"}`}><Icon size={21}/>{n}</a>)}</nav>
</div>}

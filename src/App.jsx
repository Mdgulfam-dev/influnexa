import { useState } from "react";
import Home from "./pages/Home";
import AdminDashboard from "./pages/AdminDashboard";
import Blog from "./pages/Blog";
import RegisterBrand from "./pages/RegisterBrand";
import RegisterInfluencer from "./pages/RegisterInfluencer";
import About from "./pages/About";
import Careers from "./pages/Careers";
import JobDetail from "./pages/JobDetail";
import Industries from "./pages/Industries";
import ShareExperience from "./pages/ShareExperience";
import CreateBrandTicket from "./pages/CreateBrandTicket"
import AssignedTicketCreators from "./pages/AssignedTicketCreators";
import CreatorNetwork from "./pages/CreatorNetwork";
import TermPageCreator from "./pages/TermPageCreator";
import Login from "./pages/Login";
import LoginForm from "./pages/LoginForm";
import BrandDashboard from "./pages/BrandDashboard";
import CreateCampaign from "./pages/CreateCampaign";
import CreatorDashboard from "./pages/CreatorDashboard";
import CreatorMyApplications from "./pages/CreatorMyApplications";
import CreatorMyCollaborations from "./pages/CreatorMyCollaborations";
import CreatorDeliverables from "./pages/CreatorDeliverables";
import CreatorEarnings from "./pages/CreatorEarnings";
import CreatorProfile from "./pages/CreatorProfile";
import BrandMyCampaigns from "./pages/BrandMyCampaigns";
function App() {

    const [theme, setTheme] = useState(() => {
    return localStorage.getItem("influnexa-theme") || "light";
  });

  const onToggleTheme = () => {
    setTheme((currentTheme) => {
      const nextTheme =
        currentTheme === "dark" ? "light" : "dark";

      localStorage.setItem("influnexa-theme", nextTheme);

      return nextTheme;
    });
  };

  const path = window.location.pathname;
if (path === "/login") {
  return <Login />;
}

if (path === "/login/brand" || path === "/login/creator") {
  return <LoginForm />;
}
if (path === "/brand/dashboard" || path === "/brand/create-campaign") {
  const user = JSON.parse(localStorage.getItem("influnexa_user") || "null");
  if (!user || user.accountType !== "brand") {
    window.location.replace("/login/brand");
    return null;
  }
  return <BrandDashboard />;
}

 // CREATOR DASHBOARD ROUTE
  if (path === "/creator/dashboard") {
    const user = JSON.parse(localStorage.getItem("influnexa_user") || "null");
    if (!user || user.accountType !== "creator") {
      window.location.replace("/login/creator");
      return null;
    }
    return <CreatorDashboard />;
  }

  // CREATOR MY APPLICATIONS ROUTE
if (path === "/creator/my-applications") {
  const user = JSON.parse(localStorage.getItem("influnexa_user") || "null");
  if (!user || user.accountType !== "creator") {
    window.location.replace("/login/creator");
    return null;
  }
  return <CreatorMyApplications />;
}

// CREATOR MY COLLABORATIONS ROUTE
if (path === "/creator/my-collaborations") {
  const user = JSON.parse(localStorage.getItem("influnexa_user") || "null");
  if (!user || user.accountType !== "creator") {
    window.location.replace("/login/creator");
    return null;
  }
  return <CreatorMyCollaborations />;
}

// CREATOR DELIVERABLES ROUTE
if (path === "/creator/deliverables") {
  const user = JSON.parse(localStorage.getItem("influnexa_user") || "null");
  if (!user || user.accountType !== "creator") {
    window.location.replace("/login/creator");
    return null;
  }
  return <CreatorDeliverables />;
}
if(path==="/creator/profile"||path==="/creator/profile/edit"){
 const user=JSON.parse(localStorage.getItem("influnexa_user")||"null");
 if(!user||user.accountType!=="creator"){window.location.replace("/login/creator");return null;}
 return <CreatorProfile/>;
}

if(path==="/creator/earnings"){
 const user=JSON.parse(localStorage.getItem("influnexa_user")||"null");
 if(!user||user.accountType!=="creator"){window.location.replace("/login/creator");return null;}
 return <CreatorEarnings/>;
}

// BRAND DASHBOARD ROUTES
if (
  path === "/brand/dashboard" ||
  path === "/brand/create-campaign" ||
  path === "/brand/my-campaigns"
) {
  const user = JSON.parse(localStorage.getItem("influnexa_user") || "null");

  if (!user || user.accountType !== "brand") {
    window.location.replace("/login/brand");
    return null;
  }

  if (path === "/brand/my-campaigns") {
    return <BrandMyCampaigns />;
  }

  return <BrandDashboard />;
}
  if (path === "/register/influencer") {
    return <RegisterInfluencer />;
  }

  if (path === "/admin") {
    return <AdminDashboard />;
  }

  if (path === "/admin/tickets/create") {
  return <CreateBrandTicket />;
}

if (path === "/admin/tickets/creators") {
  return <AssignedTicketCreators />;
}

  if (path === "/about") {
    return <About />;
  }

  if (path === "/careers") {
    return <Careers />;
  }

  if (path.startsWith("/careers/")) {
    return <JobDetail />;
  }

  if(path === "/creators-roster"){
    return <CreatorNetwork/>
  }

  if (path === "/blog" || path.startsWith("/blog/")) {
    return <Blog />;
  }

  if(path === "/term-page-creator"){
    return <TermPageCreator/>
  }
  if (path === "/industries") {
  return  <Industries
        theme={theme}
      />;
}
 if (path === "/share-experience") {
  return <ShareExperience/>;
 }

  return <Home />;
}

export default App;

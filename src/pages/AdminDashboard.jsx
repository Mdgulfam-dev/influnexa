import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Config from "../config/Config";
import { FaSyncAlt } from "react-icons/fa";
import { FaHistory } from "react-icons/fa";
import Select from "react-select";
import { MdEdit } from "react-icons/md";
import { MdDeleteOutline } from "react-icons/md";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { FaEdit } from "react-icons/fa";
import { createPortal } from "react-dom";
import Papa from "papaparse";
import { saveAs } from "file-saver";

import {
  createBlogPost,
  createAdminUser,
  deleteAdminUser,
  deleteBlogPost,
  deleteTestimonial,
  getAdminDashboard,
  getAdminRegistrations,
  hasAdminSession,
  loginAdmin,
  logoutAdmin,
  updateAdminUser,
  updateBlogPost,
  updateOwnAdminPassword,
  updateRegistrationStatus,
  updateTestimonialStatus,
  createJob,
  updateJob,
  deleteJob,
  updateJobApplicationStatus,
  createBrandTicket,
  updateBrandTicket,
  deleteBrandTicket,
  getAdminLoginHistory,
  getBrandTickets,
  getAssignedCreators,
  getInfluencerFilterOptions,
  updateOwnBrandPassword,
  getCampaigns,
  saveCampaign,
  deleteCampaign,
} from "../lib/api";
import influnexaLogo from "../assets/influnexa-logo.png";
import CsvCreatorSection from "../components/CsvCreatorSection";
import UploadCreatorsCSV from "../components/UploadCreatorCSV";
import CsvBrandSection from "../components/CsvBrandSection";
import UploadBrandsCSV from "../components/UploadBrandsCSV";
import CreatorDataAvailability from "../pages/CreatorDataAvailability";
import LeadWorkflowSection from "../components/LeadWorkflowSection";
const brandStatuses = [
  "New",
  "Under Review",
  "Contacted",
  "Followup-1",
  "Followup-2",
  "Followup-3",
  "Meeting Scheduled",
  "Requirement Received",
  "Proposal Sent",
  "Negotiation",
  "Deal Won",
  "Campaign Started",
  "Campaign Completed",
  "Repeat Client",
  "No Response",
  "Lost",
  "Closed",
];
const influencerStatuses = ["new", "Reviewing", "Approved", "Rejected"];
const testimonialStatuses = ["pending", "approved", "rejected"];
const registrationPageSize = 25;

const legacyBrandStatusLabels = {
  new: "New",
  contacted: "Contacted",
  qualified: "Under Review",
  closed: "Closed",
};

const brandDetailFields = [
  ["Full Name", "fullName"],
  ["Email", "email", "email"],
  ["Phone", "phone"],
  ["Company Name", "companyName"],
  ["Website", "website", "url"],
  ["Country", "country"],
  ["Industry", "industry"],
  ["Product Name", "productName"],
  ["Product URL", "productUrl", "url"],
  ["Campaign Types", "campaignTypes"],
  ["Campaign Goals", "campaignGoals", "long"],
  ["Target Audience", "targetAudience", "long"],
  ["Target Countries", "targetCountries"],
  ["Preferred Platforms", "preferredPlatforms"],
  ["Creator Count", "creatorCount"],
  ["Budget Currency", "budgetCurrency"],
  ["Budget Range", "budgetRange"],
  ["Timeline", "timeline"],
  ["Product Shipping Ready", "productShippingReady"],
  ["Notes", "notes", "long"],
  ["Status", "status"],
  ["Created", "createdAt", "date"],
  ["Updated", "updatedAt", "date"],
];

const influencerDetailFields = [
  ["Full Name", "fullName"],
  ["Instagram Username", "instagramUsername"],
  ["Instagram Profile Link", "instagramProfileLink"],
  ["Instagram Follower Range", "instagramFollowersRange"],
  ["Exact Followers", "exactFollowers"],
   ["Instagram Average Views", "instagramAverageViews"],
  ["Phone Number", "phoneNumber"],
  ["WhatsApp Number", "whatsappNumber"],
  ["Email", "email"],
  ["Categories", "categories"],
   ["Engagement Rate", "engagementRate"],
  ["Campaign Type", "campaignType"],
  ["Influencer Type", "influencerType"],
  ["Gender", "gender"],
  ["Date of Birth", "dateOfBirth"],
  ["Languages", "languages"],
  ["Audience Country", "audienceCountry"],
  ["Past Work With Brands", "pastWorkWithBrands"],
  ["Full Address", "fullAddress"],
  ["Landmark", "landmark"],
  ["City", "city"],
  ["State", "state"],
  ["Country", "country"],
  ["Pincode", "pincode"],
  ["Youtube Username", "youtubeUsername"],
  ["Youtube Channel Link", "youtubeChannelLink"],
  ["Youtube Subscribers Range", "youtubeSubscribersRange"],
    ["Youtube Average Views", "youtubeAverageViews"],
  ["Commercials For 1 Instagram Reel", "commercialsFor1InstagramReel"],
  ["Profile Photo URL", "photoLink"],
  ["Commercials For 1 Instagram Story", "commercialsFor1InstagramStory"],
  ["Commercials For 1 Instagram Post", "commercialsFor1InstagramPost"],
  ["Commercials For 1 Dedicated YouTube Video", "commercialsFor1DedicatedYouTubeVideo"],
  ["Commercials For 1 Integrated YouTube Video", "commercialsFor1IntegratedYouTubeVideo"],
  ["Commercials For 1 Dedicated YouTube Shorts Video", "commercialsFor1DedicatedYouTubeShortsVideo"],
  ["Commercials For 1 Integrated YouTube Shorts Video", "commercialsFor1IntegratedYouTubeShortsVideo"],
  ["LinkedIn Username", "linkedinUsername"],

  ["LinkedIn Profile Link", "linkedinProfileLink"],

  ["LinkedIn Followers Range", "linkedinFollowersRange"],

  ["LinkedIn Average Views", "linkedinAverageViews"],



  ["Commercials For 1 LinkedIn Post", "commercialsFor1LinkedInPost"],
  ["Commercials For 1 LinkedIn Reel", "commercialsFor1LinkedInReel"],

   // Facebook fields
  ["Facebook Username", "facebookUsername"],
  ["Facebook Profile Link", "facebookProfileLink"],
  ["Facebook Followers Range", "facebookFollowersRange"],
  ["Facebook Average Views", "facebookAverageViews"],
  ["Commercials For 1 Facebook Post", "commercialsFor1FacebookPost"],
  ["Commercials For 1 Facebook Reel", "commercialsFor1FacebookReel"],
  ["What Kind Of Deal Do You Participate In", "whatKindOfDealDoYouParticipateIn"],
  ["Speaking Video Link", "speakingVideoLink"],
  ["Are you a TV/Film/OTT celebrity", "areYouATvMoviesOttCelebrity"],
  ["What all platforms are you available on", "whatAllPlatformsAreYouAvailableOn"],
  ["Type Of Celebrity", "typeOfCeleb"],
  ["How many Amazon reviews you do per month", "howManyAmazonReviewsYouDoPerMonth"],
  ["Platform", "platform"],
   ["Status", "status"],
  ["Timestamp", "timestamp"],
  ["Updated At", "updatedAt"],
  ["Bio", "bio"],
  ["InflunexaUserId", "InflunexaUserId"],
  ["Campaign", "campaignName"],
];

const QC_REMARK_REQUIRED = [
  "NEEDS_CORRECTION",
  "REJECTED",
  "NEEDS_UPDATE",
  "ON_HOLD",
];

const QC_STATUSES = [
  {
    value: "PENDING_QC",
    meaning: "Influencer data has not been checked",
  },
  {
    value: "IN_PROGRESS",
    meaning: "QC team is checking the profile",
  },
  {
    value: "VERIFIED",
    meaning: "All required fields have passed QC",
  },
  {
    value: "NEEDS_CORRECTION",
    meaning: "Some information needs correction",
  },
  {
    value: "REJECTED",
    meaning: "Influencer fails your quality criteria",
  },
  {
    value: "NEEDS_UPDATE",
    meaning: "Profile information is outdated",
  },
  {
    value: "ON_HOLD",
    meaning: "QC is blocked pending information",
  },
];

const QC_STATUS_COLORS = {
  PENDING_QC: "bg-slate-100 !text-slate-700",
        IN_PROGRESS: "bg-blue-100 !text-blue-700",
        VERIFIED: "bg-emerald-100 !text-emerald-700",
        NEEDS_CORRECTION: "bg-amber-100 !text-amber-700",
        REJECTED: "bg-red-100 !text-red-700",
        NEEDS_UPDATE: "bg-orange-100 !text-orange-700",
        ON_HOLD: "bg-gray-200 !text-gray-700",
};


const initialBlogForm = {
  title: "",
  category: "",
  excerpt: "",
  content: "",
  author: "Influnexa Team",
  readTime: "5 min read",
  coverImage: "",
  status: "published",
};

const initialUserForm = {
  name: "",
  email: "",
  password: "",
  role: "admin",
  status: "active",
};

const initialPasswordForm = {
  currentPassword: "",
  password: "",
  confirmPassword: "",
};
const initialJobForm = { jobId: "", title: "", department: "", type: "Full-time", location: "", experience: "", summary: "", description: "", responsibilities: "", requirements: "", status: "open" };
const applicationStatuses = ["Review", "Shortlisted", "Selected", "Rejected", "On Hold"];
const candidatePageSize = 25;
const ticketStatuses = ["Draft", "Planned", "Active", "On Hold", "Completed", "Cancelled"];
const initialTicketForm = { brandName: "", campaignName: "", fullName: "", contactEmail: "", objective: "", platforms: "", startDate: "", endDate: "", budget: "", currency: "USD", status: "Draft", notes: "", metrics: { creators: "", posts: "", reach: "", impressions: "", engagements: "", clicks: "", conversions: "", spend: "" } };

const emptyDashboardData = {
  stats: {},
  pagination: {
    brands: { page: 1, limit: registrationPageSize, total: 0, totalPages: 1 },
    influencers: { page: 1, limit: registrationPageSize, total: 0, totalPages: 1 },
    applications: { page: 1, limit: candidatePageSize, total: 0, totalPages: 1 },
  },
  brands: [],
  influencers: [],
  blogs: [],
  testimonials: [],
  users: [],
  jobs: [],
  applications: [],
  tickets: [],
  analytics: { brandStatuses: [], influencerStatuses: [], jobStatuses: [], applicationStatuses: [], ticketStatuses: [] },
  currentUser: null,
};
const followerRanges = [
  { value: "Under 1K", label: "Under 1K", min: 0, max: 999 },
  { value: "1K - 10K", label: "1K - 10K", min: 1000, max: 10000 },
  { value: "10K - 50K", label: "10K - 50K", min: 10001, max: 50000 },
  { value: "50K - 100K", label: "50K - 100K", min: 50001, max: 100000 },
  { value: "100K - 500K", label: "100K - 500K", min: 100001, max: 500000 },
  { value: "500K - 1M", label: "500K - 1M", min: 500001, max: 1000000 },
  { value: "1M - 5M", label: "1M - 5M", min: 1000001, max: 5000000 },
  { value: "5M+", label: "5M+", min: 5000001, max: "" },
];
function normalizeDashboardData(dashboard = {}) {
  return {
    stats: dashboard.stats || {},
    pagination: {
      brands: dashboard.pagination?.brands || emptyDashboardData.pagination.brands,
      influencers: dashboard.pagination?.influencers || emptyDashboardData.pagination.influencers,
      applications: dashboard.pagination?.applications || emptyDashboardData.pagination.applications,
    },
    brands: Array.isArray(dashboard.brands) ? dashboard.brands : [],
    influencers: Array.isArray(dashboard.influencers) ? dashboard.influencers : [],
    blogs: Array.isArray(dashboard.blogs) ? dashboard.blogs : [],
    testimonials: Array.isArray(dashboard.testimonials) ? dashboard.testimonials : [],
    users: Array.isArray(dashboard.users) ? dashboard.users : [],
    jobs: Array.isArray(dashboard.jobs) ? dashboard.jobs : [],
    applications: Array.isArray(dashboard.applications) ? dashboard.applications : [],
    tickets: Array.isArray(dashboard.tickets) ? dashboard.tickets : [],
    analytics: dashboard.analytics || emptyDashboardData.analytics,
    currentUser: dashboard.currentUser || null,
  };
}

function formatDate(value) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function getDaysAgo(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const today = new Date();

  // Compare calendar dates only
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  const differenceInMilliseconds =
    today.getTime() - date.getTime();

  const differenceInDays = Math.floor(
    differenceInMilliseconds / 86400000
  );

  return Math.max(0, differenceInDays);
}


function formatRelativeDate(value) {
  const days = getDaysAgo(value);

  if (days === null) {
    return "No data";
  }

  if (days === 0) {
    return "Today";
  }

  if (days === 1) {
    return "1 day ago";
  }

  return `${days} days ago`;
}
function campaignDaysLeft(ticket) {
  if (ticket?.status !== "Active" || !ticket?.endDate) return null;
  const today = new Date();
  const endDate = new Date(ticket.endDate);
  today.setHours(0, 0, 0, 0);
  endDate.setHours(0, 0, 0, 0);
  return Math.ceil((endDate - today) / 86400000);
}

function normalizeExternalUrl(value) {
  if (!value) return "";

  const url = String(value).trim();

  if (!url) return "";

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  if (/^www\./i.test(url)) {
    return `https://${url}`;
  }

  return `https://${url}`;
}

function formatStatus(value) {
  if (!value) return "Not provided";

  const formatted = legacyBrandStatusLabels[value] || value;

  return String(formatted)
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function brandStatusTone(status) {
  const label = formatStatus(status);
  if (["Deal Won", "Campaign Completed", "Repeat Client", "approved", "qualified"].includes(label)) return "success";
  if (["Lost", "No Response", "Closed"].includes(label)) return "error";
  return "default";
}

function renderDetailValue(record, key, type) {
  const value = record?.[key];

  if (Array.isArray(value)) {
    return value.length ? value.join(", ") : "Not provided";
  }
if (type === "followers") {
  const followers = Number(value);

  if (Number.isNaN(followers)) {
    return "Not provided";
  }

  return followers.toLocaleString("en-US");
}
  if (type === "date") {
    return formatDate(value);
  }

  if (type === "boolean") {
    return value ? "Yes" : "No";
  }

  if (key === "status") {
    return formatStatus(value);
  }

  if (!value) {
    return "Not provided";
  }

  if (type === "email") {
  return (
    <a
      href={`mailto:${value}`}
      className="
        text-blue-600
        hover:underline
        break-all
        
      "
    >
      {value}
    </a>
  );
}

  if (type === "url") {
  const url = normalizeExternalUrl(value);

  if (!url) {
    return "Not provided";
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="
        block
        w-full
        min-w-0
        max-w-full
        whitespace-normal
        break-all
        text-blue-600
        hover:text-blue-800
        hover:underline
      "
      style={{
        overflowWrap: "anywhere",
        wordBreak: "break-all",
      }}
      onClick={(event) => {
        event.stopPropagation();
      }}
    >
      {String(value)}
    </a>
  );
}

if (type === "profiles") {
  const urls =
    String(value).match(/(?:https?:\/\/|www\.)[^\s,]+/gi) || [];

  if (!urls.length) return value;

  return (
    <div
      className="admin-profile-links"
      style={{
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
      }}
    >
      {urls.map((url, index) => (
        <a
          key={`${url}-${index}`}
          href={normalizeExternalUrl(url)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline"
          style={{
            display: "block",
            width: "100%",
            maxWidth: "100%",
            minWidth: 0,

            overflowWrap: "anywhere",
            wordBreak: "break-all",

            marginBottom: "4px",
          }}
        >
          {url}
        </a>
      ))}
    </div>
  );
}
  return value;
}

function RegistrationTableCell({ record, field}) {
  const [, key, type] = field;
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
if (key === "__slNo") {
  return (
    <div className="w-[70px] text-left font-medium text-slate-700">
      {record.__slNo}
    </div>
  );
}

  if (key === "influencerType") {
    const influencerType = getInfluencerType(
      record?.exactFollowers
    );

    return (
      <div className="whitespace-nowrap font-medium text-slate-700">
        {influencerType}
      </div>
    );
  }
 // Platform
  if (key === "platform") {
    const platform = getInfluencerPlatform(record);

    return (
      <div className="whitespace-nowrap font-medium text-slate-700">
        {platform || "Not provided"}
      </div>
    );
  }

if (key === "email") {
  const value = String(record?.[key] || "").trim();
  const isLongEmail = value.length > 50;

  const handleCopy = async (event) => {
    event.stopPropagation();

    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch (error) {
      console.error("❌ Failed to copy:", error);
    }
  };

return (
  <div className="group  min-w-0 ">
    <div className="flex min-w-0 flex-col items-start">
      
      {/* Email */}
      <div
        className="
       min-w-0
          transition-transform
          duration-200
          group-hover:-translate-y-1
        "
      >
        {value || "Not provided"}
      </div>

      {/* Copy button */}
      {value && !isLongEmail && (
        <div
          className="
            mt-1
            h-0
            overflow-hidden
            opacity-0
            transition-all
            duration-200
            group-hover:h-7
            group-hover:opacity-100
          "
        >
          <button
            type="button"
            onClick={handleCopy}
            className="
              rounded-md
              border border-slate-200
              bg-white
              px-2 py-1
              text-xs
              font-medium
              text-slate-500
              hover:border-slate-300
              hover:bg-slate-50
              hover:text-slate-700
            "
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      )}
    </div>
  </div>
);
      
}
// PHONE NUMBER
if (key === "phoneNumber") {
  const value = String(record?.[key] || "").trim();

  const handleCopy = async (event) => {
    event.stopPropagation();

    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch (error) {
      console.error("❌ Failed to copy:", error);
    }
  };

  return (
    <div className="group flex min-w-0 items-center gap-2">
      
        {value || "Not provided"}
      

      {value && (
        <button
          type="button"
          onClick={handleCopy}
          className="
            shrink-0
            rounded-md
            border border-slate-200
            bg-white
            px-2 py-1
            text-xs
            font-medium
            text-slate-500
            opacity-0
            transition
            group-hover:opacity-100
            hover:border-slate-300
            hover:bg-slate-50
            hover:text-slate-700
          "
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      )}
    </div>
  );
}



  const rawValue = record?.[key];
    // Empty value
  if (
    rawValue === undefined ||
    rawValue === null ||
    rawValue === ""
  ) {
    return (
      <div className="text-slate-600">
        Not provided
      </div>
    );
  }
if (key === "instagramFollowersRange") {
  const instagramRange = record.instagramFollowersRange;

  // If Instagram Follower Range is present, show it unchanged
  if (
    instagramRange !== undefined &&
    instagramRange !== null &&
    String(instagramRange).trim() !== ""
  ) {
    return String(instagramRange).trim();
  }

  // If Instagram Follower Range is missing, use Exact Followers
  const exactFollowers = Number(
    String(record.exactFollowers || "0").replace(/,/g, "")
  );

  if (!exactFollowers) return "Not provided";

  if (exactFollowers < 1000) return "Under 1K";
  if (exactFollowers < 10000) return "1K - 10K";
  if (exactFollowers < 50000) return "10K - 50K";
  if (exactFollowers < 100000) return "50K - 100K";

  return "100K+";
}

  // ==========================================
  // CONVERT VALUE TO STRING
  // ==========================================
  const value = Array.isArray(rawValue)
    ? rawValue.join(", ")
    : String(rawValue).trim();

const linkFields = [
    "instagramProfileLink",
    "linkedinProfileLink", 
    "youtubeChannelLink",
    "photoLink",
    "speakingVideoLink",
     "productUrl",
  "website",
  "facebookProfileLink",

  ];

  if (linkFields.includes(key)) {
    let href = value;

    // Add https:// if user stored only domain/path
    if (
      !href.startsWith("http://") &&
      !href.startsWith("https://")
    ) {
      href = `https://${href}`;
    }

  const isBrandUrl =
    key === "website" ||
    key === "productUrl";

  const urlCanExpand =
    isBrandUrl && value.length >65;

  return (
    <div className="w-full min-w-0 max-w-full">

      {/* URL */}
      <div
        className={`
          w-full
          min-w-0
          max-w-full
          whitespace-normal
          break-all
          leading-5
          ${
            urlCanExpand && !expanded
              ? "max-h-10 overflow-hidden"
              : ""
          }
        `}
        style={{
          overflowWrap: "anywhere",
          wordBreak: "break-all",
        }}
      >
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="
            block
            w-full
            min-w-0
            max-w-full
            font-medium
            text-blue-600
            underline
            hover:text-blue-800
          "
          title={value}
        >
          {value}
        </a>
      </div>

      {/* SEE MORE / SEE LESS */}
      {urlCanExpand && (
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();

            setExpanded((prev) => !prev);
          }}
          className="
            mt-1
            block
            w-fit
            border-0
            bg-transparent
            p-0
            text-xs
            font-medium
            leading-4
            text-blue-600
            hover:text-blue-800
            hover:underline
            whitespace-nowrap
            cursor-pointer
          "
        >
          {expanded ? "See less" : "See more"}
        </button>
      )}
    </div>
  );
}

  const textValue = Array.isArray(rawValue)
    ? rawValue.join(", ")
    : String(rawValue ?? "");

  const canExpand =textValue.length > 65;

  
  return (
    <div className="w-full min-w-0 max-w-full">
  <div
    className={`
      w-full
      min-w-0
      max-w-full
      whitespace-normal
      break-words
      leading-5
      ${!expanded ? "line-clamp-2 overflow-hidden":""}
    `}
    style={{
      overflowWrap: "anywhere",
      wordBreak: "break-word",
    }}
  >
    {renderDetailValue(record, key, type)}
  </div>

  {canExpand && (
    <button
      type="button"
      onClick={() => setExpanded((prev) => !prev)}
      className="
        mt-1
        block
        w-fit
        p-0
        border-0
        bg-transparent
        text-xs
        font-medium
        leading-4
        text-blue-600
        hover:text-blue-800
        hover:underline
        whitespace-nowrap
        cursor-pointer
      "
    >
      {expanded ? "See less" : "See more"}
    </button>
  )}
</div>
  );


}
function RegistrationStatusButtons({
  record,
  statusOptions,
  type,
  onUpdateStatus,
}) {
  const [isOpen, setIsOpen] = useState(false);
const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, });
  const currentStatus =
    type === "brands"
      ? formatStatus(record.status)
      : record.status;

  const statusTone = (status) => {
    const label = formatStatus(status).toLowerCase();

    if (
      [
        "approved",
        "deal won",
        "campaign started",
        "campaign completed",
        "repeat client",
      ].includes(label)
    ) {
      return "success";
    }

    if (
      [
        "rejected",
        "lost",
        "no response",
        "closed",
      ].includes(label)
    ) {
      return "danger";
    }

    return "warning";
  };

  // ==========================================
  // BRAND → DROPDOWN
  // ==========================================
  if (type === "brands") {
const handleActionClick = (event) => {
  event.stopPropagation();

  const rect = event.currentTarget.getBoundingClientRect();

  const menuHeight = 160;
  const menuWidth = 192;
  const gap = 6;
  const screenPadding = 10;

  const spaceBelow = window.innerHeight - rect.bottom;
  const spaceAbove = rect.top;

  let top;

  // Open upward if the dropdown would be cut at the bottom
  if (spaceBelow < menuHeight + gap && spaceAbove >= menuHeight + gap) {
    top = rect.top - menuHeight - gap;
  } else {
    top = rect.bottom + gap;
  }

  // Keep dropdown inside the screen horizontally
  let left = rect.right - menuWidth;

  if (left < screenPadding) {
    left = screenPadding;
  }

  if (left + menuWidth > window.innerWidth - screenPadding) {
    left = window.innerWidth - menuWidth - screenPadding;
  }

  setMenuPosition({
    top,
    left,
  });

  setIsOpen((prev) => !prev);
};
  return (
    <>
    
      <button
        type="button"
        onClick={handleActionClick}
        className="
          inline-flex
          items-center
          gap-2
          rounded-md
          border
          border-slate-200
          bg-white
          px-3
          py-2
          text-sm
          font-medium
          text-slate-600
          shadow-sm
          transition
          hover:border-slate-300
          hover:bg-slate-50
          hover:text-slate-800
        "
      >
        Actions

        <svg
          className={`h-4 w-4 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01-.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

     
{isOpen && (
  <div
      className="
    fixed
    z-[99999]
    w-[140px]
    rounded-lg
    border
    border-slate-200
    bg-white
    shadow-xl
  "
    style={{
      top: `${menuPosition.top}px`,
      left: `${menuPosition.left}px`,
    }}
    onClick={(event) => event.stopPropagation()}
  >
    {/* SMALL SCROLLABLE OPTIONS AREA */}
    <div
      className="
        max-h-40
        overflow-y-auto
        overflow-x-hidden
        py-1
      "
    >
      {statusOptions
        .filter(
          (status) =>
            formatStatus(status).toLowerCase() !== "new"
        )
        .map((status) => {
          const formattedStatus = formatStatus(status);

          const isActive =
            currentStatus === formattedStatus;

          return (
            <button
              key={status}
              type="button"
              onClick={() => {
                onUpdateStatus(
                  type,
                  record._id,
                  status
                );

                setIsOpen(false);
              }}
              className={`
                flex
                w-full
                items-center
                justify-between
                px-4
                py-2.5
                text-left
                text-sm
                ${
                  isActive
                    ? "bg-slate-100 font-semibold text-slate-800"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }
              `}
            >
              <span>{formattedStatus}</span>

              {isActive && (
                <span className="text-xs text-slate-500">
                  ✓
                </span>
              )}
            </button>
          );
        })}
    </div>
  </div>
)}


    </>
  );
}
  // ==========================================
  // INFLUENCER → EXISTING BUTTONS
  // ==========================================
  return (
    <div className="admin-registration-status-buttons">
      {statusOptions
        .filter(
          (status) =>
            formatStatus(status).toLowerCase() !== "new"
        )
        .map((status) => (
          <button
            className={`${statusTone(status)} ${
              currentStatus === formatStatus(status)
                ? "is-active"
                : ""
            }`}
            key={status}
            onClick={() =>
              onUpdateStatus(
                type,
                record._id,
                status
              )
            }
            type="button"
          >
            {formatStatus(status)}
          </button>
        ))}
    </div>
  );
}
function Pill({ children, tone = "default" }) {
  return <span className={`admin-pill ${tone}`}>{children}</span>;
}

function registrationStatusTone(status) {
  const label = formatStatus(status).toLowerCase();
  if (["approved", "deal won", "campaign started", "campaign completed", "repeat client"].includes(label)) return "success";
  if (["rejected", "lost", "no response", "closed"].includes(label)) return "error";
  return "default";
}




function RegistrationDataTable({
  fields,
  items,
  emptyMessage,
  cursorHistory = [],
  statusOptions,
  type,
  onUpdateStatus,
   currentUser,
 
  handleQCStatusChange,

  
}){
    const [openQCRecordId, setOpenQCRecordId] = useState(null);
    const [ratingRecord, setRatingRecord] = useState(null); const [ratingValue, setRatingValue] = useState(""); const [ratings, setRatings] = useState({});
const saveRating = async () => { try { const token = sessionStorage.getItem("influnexa_admin_token"); const value = ratingValue === "" ? null : Number(ratingValue); await axios.patch(`${Config.API_URL}/admin/influencers/${ratingRecord._id}/performance-rating`, { performanceRating: value }, { headers: { "x-admin-token": token } }); setRatings((p) => ({ ...p, [ratingRecord._id]: value ?? "" })); setRatingRecord(null); } catch (e) { console.error(e); alert("Failed to save rating"); } };


  return (
    <div className="admin-full-data-table-wrap">
     <table
  className={`admin-table admin-full-data-table ${
    type === "influencers" ? "admin-influencer-table" : ""
  }`}
>
        <thead>
          
          <tr>
            <th className="admin-table-sl-no">
  SL No.
</th>
            {fields.map(([label, key]) => (
              <th key={key}>{label}</th>
            ))}
             <th>QC Remark</th>
    <th>QC Status</th>
    <th>QC Action</th>
    <th>QC Last Updated</th>
    <th>QC Checked By</th>
    <th>Performance Rating</th>
            <th className="admin-actions-column">Actions</th>
          </tr>
        </thead>

        <tbody>
          {items.map((record,index) => (
            
            <tr key={record._id}>
 <td className="admin-table-sl-no">
  {(cursorHistory.length * 25) + index + 1}
</td>
              {fields.map(([label, key, valueType]) => (
                
                <td
                  key={key}
                 className={`
    px-4
    py-5
    align-top
    ${key === "email" ? "admin-email-column" : ""}
  `}
                >
                  {key === "status" ? (
                    <Pill tone={registrationStatusTone(record.status)}>
                      {formatStatus(record.status)}
                    </Pill>
   ) : key === "whatsappNumber" && record.whatsappNumber ? (
  <a className="!text-inherit !font-[inherit] !text-[length:inherit] !no-underline" style={{ color: "inherit", fontWeight: "inherit", fontSize: "inherit", textDecoration: "none" }} href={`https://wa.me/${String(record.whatsappNumber).replace(/\D/g, "").replace(/^(?=\d{10}$)/, "91")}?text=${encodeURIComponent(`Hi ${(record.fullName || "").split(" ")[0]}, we want to collab with you`)}`} target="_blank" rel="noopener noreferrer">{record.whatsappNumber}</a>
) : (
  <RegistrationTableCell
    record={record}
    field={[label, key, valueType]}
  />
)}
                </td> 
              ))}
              {/* QC REMARK */}
    <td className="px-4 py-5 min-w-[200px] max-w-[250px]">
      {record.qcRemark || "No Remark"}
    </td>

    {/* QC STATUS */}
    <td className="px-4 py-5 whitespace-nowrap">
      {(() => {
        const status = record.qcStatus || "PENDING_QC";

        return (
          <span
            className={` inline-flex px-3 py-2 rounded-2xl text-xs font-bold ${
              QC_STATUS_COLORS[status] ||
              "bg-slate-100 text-slate-700"
            }`}
          >
            {status}
          </span>
        );
      })()}
    </td>

{/* QC ACTION - SAME UI AS CSV CREATOR */}
<td className="qc-action-cell px-4 py-5 whitespace-nowrap">
 <details
  className="qc-dropdown relative"
  open={openQCRecordId === record._id}
  onToggle={(event) => {
    if (event.currentTarget.open) {
      setOpenQCRecordId(record._id);
    } else {
      setOpenQCRecordId((current) =>
        current === record._id ? null : current
      );
    }
  }}
>
    <summary className="flex min-h-[40px] w-[210px] cursor-pointer list-none items-center justify-between rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm [&::-webkit-details-marker]:hidden">
      <span>Change QC Status</span>

      <svg
        className="h-4 w-4 transition-transform"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path
          d="m6 8 4 4 4-4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </summary>

    <div className="qc-dropdown-menu">
      {QC_STATUSES.map((status) => (
        <div key={status.value} className="flex items-center gap-2">

          {/* STATUS OPTION */}
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();

              handleQCStatusChange(record, status.value);
setOpenQCRecordId(null);
              event.currentTarget
                .closest("details")
                ?.removeAttribute("open");
            }}
            className="flex-1 min-w-0 rounded-lg px-2 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-indigo-50"
          >
            {status.value}
          </button>

          {/* REMARK INFORMATION ICON */}
          <span className="group relative flex h-4 w-4 shrink-0 cursor-help items-center justify-center rounded-full border border-slate-300 text-[9px] font-bold text-slate-500">
            i

            {/* TOOLTIP */}
     <div className="
                  invisible opacity-0
                  group-hover:visible
                  group-hover:opacity-100
                  absolute right-full top-1/2
                  -translate-y-1/2
                  mr-2
                  w-[230px]
                  whitespace-normal
                  rounded-lg
                  bg-slate-900
                  text-white
                  px-3 py-2
                  text-xs leading-5
                  shadow-xl
                  transition-opacity
                  duration-200
                  z-[10000]
                  pointer-events-none
                ">
                  {status.meaning}

                  <span className="
                    absolute left-full top-1/2
                    -translate-y-1/2
                    border-[6px]
                    border-transparent
                    border-l-slate-900
                  " />
                </div>
          </span>
        </div>
      ))}
    </div>
  </details>
</td>
    {/* QC LAST UPDATED */}
    <td className="px-4 py-5 whitespace-nowrap">
      {record.qcLastUpdatedAt
        ? new Date(record.qcLastUpdatedAt).toLocaleString("en-IN")
        : "Not Verified Yet"}
    </td>

    {/* QC CHECKED BY */}
    <td className="px-4 py-5 whitespace-nowrap">
      {record.qcCheckedBy || "Not Checked Yet"}
    </td>
<td className="px-4 py-5 whitespace-nowrap"><div className="flex items-center gap-2"><input readOnly value={(ratings[record._id] ?? record.performanceRating) != null && (ratings[record._id] ?? record.performanceRating) !== "" ? `${ratings[record._id] ?? record.performanceRating}/10` : ""} placeholder="Not Rated" className="w-24 h-10 px-3 rounded-lg border border-slate-300 bg-slate-50 text-sm text-slate-700 outline-none" /><button type="button"onClick={() => { setRatingRecord(record); setRatingValue(""); }} className="bg-green-600 hover:bg-green-700 text-white p-2 rounded-md transition" title="Edit performance rating"><FaEdit /></button></div></td>
              <td className="admin-actions-column">
                <RegistrationStatusButtons
                  record={record}
                  statusOptions={statusOptions}
                  type={type}
                  onUpdateStatus={onUpdateStatus}
                />
              </td>
            </tr>
          ))}

          {!items.length && (
            <tr>
              <td colSpan={fields.length + 1}>
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
     {ratingRecord && createPortal(
  <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 px-4"><div className="w-full max-w-[400px] bg-white rounded-2xl shadow-2xl p-6"><h2 className="text-lg font-bold text-slate-800">Performance Rating</h2><p className="text-sm text-slate-500 mb-4">{ratingRecord.fullName}</p><div className="flex items-center gap-3"><input type="number" min="1" max="10" step="1" value={ratingValue} onChange={(e) => setRatingValue(e.target.value === "" ? "" : Math.min(10, Math.max(1, Number(e.target.value))))} placeholder="Rate from 1 to 10" className="w-full h-12 px-4 rounded-xl border border-slate-300 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200" /><span className="text-lg font-bold text-slate-700">/ 10</span></div><div className="flex justify-end gap-3 mt-5"><button type="button" onClick={() => setRatingRecord(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button><button type="button" onClick={saveRating} className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700">Save</button></div></div></div>,
  document.body
)}
    </div>

    
  );
}


const compactFilterStyles = {
 control: (base) => ({
  ...base,
  minHeight: 40,
  height: 40,
  borderRadius: 12,
  borderColor: "#cbd5e1",
  boxShadow: "none",
  fontSize: 13,
  "&:hover": {
    borderColor: "#cbd5e1",
  },
}),

  valueContainer: (base) => ({
    ...base,
    padding: "0 12px",
    overflow: "hidden",
  }),

  input: (base) => ({
    ...base,
    margin: 0,
    padding: 0,
  }),

  placeholder: (base) => ({
    ...base,
    color: "#94a3b8",
    whiteSpace: "nowrap",
  }),

  singleValue: (base) => ({
    ...base,
    color: "#172033",
  }),

  indicatorsContainer: (base) => ({
    ...base,
    height: 38,
  }),

  indicatorSeparator: () => ({
    display: "none",
  }),

  menu: (base) => ({
  ...base,
  zIndex: 9999,
  marginTop: 4,
  borderRadius: 10,
  overflow: "hidden",
  width: "100%",
}),

menuList: (base) => ({
  ...base,
  maxHeight: 150,
  padding: 4,
  overflowY: "auto",
}),

option: (base, state) => ({
  ...base,
  minHeight: 26,
  padding: "4px 9px",
  fontSize: 12,
  lineHeight: "18px",
  borderRadius: 5,
  backgroundColor: state.isSelected || state.isFocused || state.isActive
    ? "#f8fafc"
    : "#ffffff",
  color: "#374151",
  cursor: "pointer",
  outline: "none",
  boxShadow: "none",
  "&:active": {
    backgroundColor: "#f8fafc",
  },
}),
}

function RegistrationToolbar({ countLabel, filters, onFilterChange, onSearch, onReset, searchPlaceholder, statusOptions, type }) {
const ageOptions = [
  "Under 18",
  "18 - 24",
  "25 - 34",
  "35 - 44",
  "45 - 54",
  "55+",
];
  
const [influencerFilterOptions, setInfluencerFilterOptions] =
  useState({
    cities: [],
    states: [],
    countries: [],
    categories: [],
    languages: [],
    platforms: [],
    // New dynamic filters
    instagramAverageViews: [],
    genders: [],
    ages: [],
    youtubeSubscribersRanges: [],
    youtubeAverageViews: [],
    campaigns:[],
  });

useEffect(() => {
  let cancelled = false;

  const loadFilterOptions = async () => {
    try {
      const response = await getInfluencerFilterOptions();

      if (!cancelled && response.success) {
        setInfluencerFilterOptions(response.options);
      }
    } catch (error) {
      console.error("Failed to load influencer filter options:", error);
    }
  };

  loadFilterOptions();

  return () => {
    cancelled = true;
  };
}, []);
  return (
    <form className="admin-registration-toolbar" onSubmit={onSearch}>
       <label>
        Global Search
        <input
         className="registration-global-search"
          name="search"
           placeholder={
            type === "influencers"
              ? "Full Name, Email, Phone Number..."
              : searchPlaceholder
          }
          type="search"
          value={filters.search}
          onChange={(event) => onFilterChange("search", event.target.value)}
        />
      </label>
       {type === "influencers" && (
        <>
      {/* Followers */}
<label>
  Followers
  <Select
    className="influencer-filter-select"
    classNamePrefix="influencer-select"
    isSearchable
    isMulti
closeMenuOnSelect={false}
hideSelectedOptions={true}
    isClearable
    placeholder="All Followers"
    options={followerRanges.map((range) => ({
      value: range.label,
      label: range.label,
    }))}
 value={followerRanges
  .filter((range) =>
    (Array.isArray(filters.followerRange)
      ? filters.followerRange
      : filters.followerRange
        ? [filters.followerRange]
        : []
    ).includes(range.label)
  )
  .map((range) => ({
    value: range.label,
    label: range.label,
  }))
}
onChange={(selected) => {
  const selectedRanges = selected || [];

  onFilterChange(
    "followerRange",
    selectedRanges.map((item) => item.value)
  );

  onFilterChange(
    "followerMin",
    selectedRanges.map((item) =>
      followerRanges.find((range) => range.label === item.value)?.min ?? ""
    )
  );

  onFilterChange(
    "followerMax",
    selectedRanges.map((item) =>
      followerRanges.find((range) => range.label === item.value)?.max ?? ""
    )
  );
}}
    styles={compactFilterStyles}
    maxMenuHeight={150}
    menuPlacement="auto"
    menuPosition="absolute"
    closeMenuOnScroll={false}
    blurInputOnSelect
    screenReaderStatus={() => ""}
    ariaLiveMessages={{
      guidance: () => "",
      onChange: () => "",
      onFocus: () => "",
      onFilter: () => "",
    }}
    noOptionsMessage={() => "No options available"}
  />
</label>
<label>
  Custom Instagram Followers
  <input
    className="registration-global-search"
    placeholder="e.g. 3456-56789 or 3456"
    value={filters.customInstagramFollowers || ""}
    onChange={(event) =>
      onFilterChange(
        "customInstagramFollowers",
        event.target.value.replace(/[^0-9kKmM.-]/g, "")
      )
    }
  />
</label>

{/* Campaign Type */}

{/* Campaign Type */}
<label>
  Campaign Type
  <Select
    className="influencer-filter-select"
    classNamePrefix="influencer-select"
    isSearchable
    isClearable
    isMulti
    closeMenuOnSelect={false}
    hideSelectedOptions={true}
    placeholder="All Campaign Types"
    options={[
      { value: "Barter Collaboration", label: "Barter Collaboration" },
      { value: "Paid Collaboration", label: "Paid Promotion" },
      { value: "Affiliate", label: "Affiliate" },
      {
        value: "Paid Collaboration + Barter Collaboration",
        label: "Paid Collaboration + Barter Collaboration",
      },
      { value: "Brand Collaboration", label: "Brand Collaboration" },
    ]}
    value={[
      { value: "Barter Collaboration", label: "Barter Collaboration" },
      { value: "Paid Collaboration", label: "Paid Promotion" },
      { value: "Affiliate", label: "Affiliate" },
      {
        value: "Paid Collaboration + Barter Collaboration",
        label: "Paid Collaboration + Barter Collaboration",
      },
      { value: "Brand Collaboration", label: "Brand Collaboration" },
    ].filter((option) =>
      (Array.isArray(filters.campaignType)
        ? filters.campaignType
        : filters.campaignType
          ? [filters.campaignType]
          : []
      ).includes(option.value)
    )}
    onChange={(selected) =>
      onFilterChange(
        "campaignType",
        selected ? selected.map((item) => item.value) : []
      )
    }
    styles={compactFilterStyles}
    maxMenuHeight={150}
    menuPlacement="auto"
    menuPosition="absolute"
    closeMenuOnScroll={false}
    blurInputOnSelect={false}
    screenReaderStatus={() => ""}
    ariaLiveMessages={{
      guidance: () => "",
      onChange: () => "",
      onFocus: () => "",
      onFilter: () => "",
    }}
    noOptionsMessage={() => "No options available"}
  />
</label>


{/* Influencer Type */}

{/* Influencer Type */}
<label>
  Influencer Type
  <Select
    className="influencer-filter-select"
    classNamePrefix="influencer-select"
    isSearchable
    isClearable
    isMulti
    closeMenuOnSelect={false}
    hideSelectedOptions={true}
    placeholder="All Influencer Types"
    options={[
      { value: "Nano Influencer", label: "Nano Influencer" },
      { value: "Micro Influencer", label: "Micro Influencer" },
      { value: "Macro Influencer", label: "Macro Influencer" },
      { value: "Mega Influencer", label: "Mega Influencer" },
    ]}
    value={[
      { value: "Nano Influencer", label: "Nano Influencer" },
      { value: "Micro Influencer", label: "Micro Influencer" },
      { value: "Macro Influencer", label: "Macro Influencer" },
      { value: "Mega Influencer", label: "Mega Influencer" },
    ].filter((option) =>
      (Array.isArray(filters.influencerType)
        ? filters.influencerType
        : filters.influencerType
          ? [filters.influencerType]
          : []
      ).includes(option.value)
    )}
    onChange={(selected) =>
      onFilterChange(
        "influencerType",
        selected ? selected.map((item) => item.value) : []
      )
    }
    styles={compactFilterStyles}
    maxMenuHeight={150}
    menuPlacement="auto"
    menuPosition="absolute"
    closeMenuOnScroll={false}
    blurInputOnSelect={false}
    screenReaderStatus={() => ""}
    ariaLiveMessages={{
      guidance: () => "",
      onChange: () => "",
      onFocus: () => "",
      onFilter: () => "",
    }}
    noOptionsMessage={() => "No options available"}
  />
</label>

{[
  {
    name: "location",
    label: "City",
    placeholder: "All Cities",
    options: influencerFilterOptions.cities,
  },
  {
    name: "state",
    label: "State",
    placeholder: "All States",
    options: influencerFilterOptions.states,
  },
  {
    name: "country",
    label: "Country",
    placeholder: "All Countries",
    options: influencerFilterOptions.countries,
  },
  {
    name: "category",
    label: "Category",
    placeholder: "All Categories",
    options: influencerFilterOptions.categories,
  },
  {
    name: "language",
    label: "Language",
    placeholder: "All Languages",
    options: influencerFilterOptions.languages,
  },
 {
  name: "whatAllPlatformsAreYouAvailableOn",
  label: "Platform",
  placeholder: "Platform",
  options: influencerFilterOptions.platforms,
},


{
  name: "instagramAverageViews",
  label: "Instagram Average Views",
  placeholder: "All Instagram Average Views",
  options: influencerFilterOptions.instagramAverageViews || [],
},
{
  name: "gender",
  label: "Gender",
  placeholder: "All Genders",
  options: influencerFilterOptions.genders || [],
},
{
  name: "age",
  label: "Age",
  placeholder: "All Ages",
  options: ageOptions,
},
{
  name: "youtubeSubscribersRange",
  label: "Youtube Subscriber Range",
  placeholder: "All Youtube Subscriber Ranges",
  options: [
    "Under 1K",
    "1K - 10K",
    "10K - 50K",
    "50K - 100K",
    "100K - 500K",
    "500K - 1M",
    "1M - 5M",
    "5M+",
  ],
},
{
  name: "youtubeAverageViews",
  label: "Youtube Average Views",
  placeholder: "All Youtube Average Views",
  options: influencerFilterOptions.youtubeAverageViews || [],
},
].map((field) => {
  const options = (field.options || []).map((item) => ({
    value: item,
    label: item,
  }));

  return (
    <label key={field.name}>
      {field.label}

<Select
  className="influencer-filter-select"
  classNamePrefix="influencer-select"
  isMulti
  isSearchable
  isClearable
  closeMenuOnSelect={false}
  hideSelectedOptions={true}
  screenReaderStatus={() => ""}
  ariaLiveMessages={{
    guidance: () => "",
    onChange: () => "",
    onFocus: () => "",
    onFilter: () => "",
  }}
  aria-live="off"
  placeholder={field.placeholder}
  options={options}
  value={options.filter((option) =>
    (Array.isArray(filters[field.name])
      ? filters[field.name]
      : filters[field.name]
        ? [filters[field.name]]
        : []
    ).includes(option.value)
  )}
  onChange={(selected) =>
    onFilterChange(
      field.name,
      selected ? selected.map((item) => item.value) : []
    )
  }
  styles={compactFilterStyles}
  maxMenuHeight={150}
  menuPlacement="auto"
  menuPosition="absolute"
  closeMenuOnScroll={false}
  blurInputOnSelect={false}
  noOptionsMessage={() => "No options available"}
/>

    </label>
  );
})}
      <label>
  Status
  <Select
    className="influencer-filter-select"
    classNamePrefix="influencer-select"
    isSearchable
    isClearable
    placeholder="All Statuses"
    options={statusOptions.map((item) => ({
      value: item,
      label: formatStatus(item),
    }))}
    value={
      statusOptions
        .map((item) => ({
          value: item,
          label: formatStatus(item),
        }))
        .find((option) => option.value === (filters.status || "")) || null
    }
    onChange={(selected) =>
      onFilterChange("status", selected?.value || "")
    }
    styles={compactFilterStyles}
    maxMenuHeight={150}
    menuPlacement="auto"
    menuPosition="absolute"
    closeMenuOnScroll={false}
    blurInputOnSelect
    screenReaderStatus={() => ""}
    ariaLiveMessages={{
      guidance: () => "",
      onChange: () => "",
      onFocus: () => "",
      onFilter: () => "",
    }}
    noOptionsMessage={() => "No options available"}
  />
</label>
{/* Campaign Filter */}
<label>
  Campaign

  <Select
    className="influencer-filter-select"
    classNamePrefix="influencer-select"
    isSearchable
    isClearable
    aria-live="off"
     ariaLiveMessages={{
    guidance: () => "",
    onChange: () => "",
    onFocus: () => "",
    onFilter: () => "",
  }}
    isMulti
    closeMenuOnSelect={false}
    hideSelectedOptions={true}
    placeholder="All Campaigns"
    options={(influencerFilterOptions.campaigns || []).map(
      (campaign) => ({
        value: campaign,
        label: campaign,
      })
    )}
    value={(influencerFilterOptions.campaigns || [])
      .map((campaign) => ({
        value: campaign,
        label: campaign,
      }))
      .filter((option) =>
        (Array.isArray(filters.campaignName)
          ? filters.campaignName
          : filters.campaignName
            ? [filters.campaignName]
            : []
        ).includes(option.value)
      )}
    onChange={(selected) =>
      onFilterChange(
        "campaignName",
        selected ? selected.map((item) => item.value) : []
      )
    }
    styles={compactFilterStyles}
    maxMenuHeight={150}
    menuPlacement="auto"
    menuPosition="absolute"
    closeMenuOnScroll={false}
    blurInputOnSelect={false}
    screenReaderStatus={() => ""}
    noOptionsMessage={() => "No campaigns available"}
  />
</label>

<label>
  QC Status

  <Select
    className="influencer-filter-select"
    classNamePrefix="influencer-select"
    styles={compactFilterStyles}
    isMulti
    isSearchable
    isClearable
    closeMenuOnSelect={false}
    hideSelectedOptions={true}
    placeholder="All QC Statuses"

    options={QC_STATUSES.map((status) => ({
      value: status.value,
      label:
        status.value === "PENDING_QC"
          ? "PENDING_QC"
          : status.value.replaceAll("_", " "),
    }))}

    value={QC_STATUSES
      .map((status) => ({
        value: status.value,
        label:
          status.value === "PENDING_QC"
            ? "PENDING_QC"
            : status.value.replaceAll("_", " "),
      }))
      .filter((option) =>
        (Array.isArray(filters.qcStatus)
          ? filters.qcStatus
          : filters.qcStatus
            ? [filters.qcStatus]
            : []
        ).includes(option.value)
      )}

    onChange={(selected) =>
      onFilterChange(
        "qcStatus",
        selected ? selected.map((item) => item.value) : []
      )
    }

    maxMenuHeight={150}
    menuPlacement="auto"
    menuPosition="absolute"
    closeMenuOnScroll={false}
    blurInputOnSelect={false}
    screenReaderStatus={() => ""}
    ariaLiveMessages={{
      guidance: () => "",
      onChange: () => "",
      onFocus: () => "",
      onFilter: () => "",
    }}
    noOptionsMessage={() => "No QC statuses available"}
  />
</label>


     </>
       )}



      {type === "brands" && (
  <>
    <label>
      Country
      <input
      className="registration-global-search"
        placeholder="Country"
        value={filters.country}
        onChange={(event) =>
          onFilterChange("country", event.target.value)
        }
      />
    </label>

    <label>
      Industry
      <input
      className="registration-global-search"
        placeholder="Industry"
        value={filters.industry}
        onChange={(event) =>
          onFilterChange("industry", event.target.value)
        }
      />
    </label>
  </>
)}

<label>
  From
  <input
  className="registration-global-search"
    type="date"
    value={filters.from}
    onChange={(event) =>
      onFilterChange("from", event.target.value)
    }
  />
</label>

<label>
  To
  <input
  className="registration-global-search"
    type="date"
    value={filters.to}
    onChange={(event) =>
      onFilterChange("to", event.target.value)
    }
  />
</label>

      <div className="admin-filter-actions">
      <button type="submit" className="admin-filter-btn">Apply</button>
      {Object.values(filters).some((value) =>
  Array.isArray(value)
    ? value.length > 0
    : String(value ?? "").trim() !== ""
) && (
  <div className="admin-filter-reset-wrapper">
  <button
    className="admin-filter-btn admin-filter-reset"
    type="button"
    onClick={onReset}
  >
    Clear
  </button>
  </div>
)}
      </div>
      <span>{countLabel}</span>
    </form>
  );
}

function RegistrationPager({
  cursorHistory = [],
  hasMore,
  onPrevious,
  onNext,
  meta,
  onPageChange,
}) {
  if (meta) {
    const page = meta.page || 1;
    const totalPages = meta.totalPages || 1;
    const total = meta.total || 0;
    const limit = meta.limit || registrationPageSize;

    const start = total === 0 ? 0 : (page - 1) * limit + 1;
    const end = Math.min(page * limit, total);

    return (
      <div className="admin-registration-pager">
        <div className="admin-pager-info">
          <span>
            Showing <strong>{start}</strong>–<strong>{end}</strong> of{" "}
            <strong>{total}</strong>
          </span>
        </div>

        <div className="admin-pager-controls">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </button>

          <span className="admin-pager-page">
            Page <strong>{page}</strong> / <strong>{totalPages}</strong>
          </span>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    );
  }

 const currentPage = cursorHistory.length + 1;

return (
  <div
    className="
      flex
      items-center
      justify-center
      gap-3
      mt-6
      pb-2
    "
  >
    <button
      type="button"
      disabled={!cursorHistory.length}
      onClick={onPrevious}
      className="
        h-11
        px-5
        rounded-xl
        border
        border-slate-300
        bg-white
        text-sm
        font-semibold
        text-slate-600
        hover:bg-slate-50
        disabled:opacity-40
        disabled:cursor-not-allowed
        transition
      "
    >
      Previous
    </button>

    <div
      className="
        h-11
        px-5
        flex
        items-center
        justify-center
        rounded-xl
        bg-slate-900
        text-white
        text-sm
        font-semibold
        min-w-[120px]
      "
    >
      Page {currentPage}
    </div>

    <button
      type="button"
      disabled={!hasMore}
      onClick={onNext}
      className="
        h-11
        px-5
        rounded-xl
        border
        border-slate-300
        bg-white
        text-sm
        font-semibold
        text-slate-600
        hover:bg-slate-50
        disabled:opacity-40
        disabled:cursor-not-allowed
        transition
      "
    >
      Next
    </button>
  </div>
);
}


function AnalyticsChart({ title, items = [], emptyMessage }) {
  const total = items.reduce((sum, item) => sum + item.count, 0);
  const largest = Math.max(...items.map((item) => item.count), 1);

  return (
    <article className="admin-analytics-chart">
      <div className="admin-analytics-chart-heading"><h3>{title}</h3><span>{total} total</span></div>
      {items.length ? <div className="admin-chart-bars">{items.map((item) => <div className="admin-chart-row" key={item._id || "unassigned"}><div><span>{formatStatus(item._id || "Not set")}</span><strong>{item.count}</strong></div><i><b style={{ width: `${(item.count / largest) * 100}%` }} /></i></div>)}</div> : <p>{emptyMessage}</p>}
    </article>
  );
}
function RelativeDate({ value, label = "Latest activity" }) {
  const days = getDaysAgo(value);

  if (days === null) {
    return (
      <span className="admin-relative-date">
        {label}: No data
      </span>
    );
  }

  return (
    <span className="admin-relative-date">
      {label}:{" "}
      <strong>
        {days === 0
          ? "Today"
          : days === 1
          ? "1 day ago"
          : `${days} days ago`}
      </strong>
    </span>
  );
}


const getInfluencerType = (followers) => {
  followers = Number(followers) || 0;

  if (followers >= 1000 && followers < 10000) {
    return "Nano Influencer";
  }

  if (followers >= 10000 && followers < 100000) {
    return "Micro Influencer";
  }

  if (followers >= 100000 && followers < 1000000) {
    return "Macro Influencer";
  }

  if (followers >= 1000000) {
    return "Mega Influencer";
  }

  return "Nano Influencer";
};

const getInfluencerPlatform = (creator) => {
  const platformSet = new Set();

  // Existing platform field
  if (creator?.platform) {
    String(creator.platform)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .forEach((item) => {
        const normalized = item.toLowerCase();

        if (normalized === "instagram") {
          platformSet.add("Instagram");
        }

        if (
          normalized === "youtube" ||
          normalized === "you tube"
        ) {
          platformSet.add("YouTube");
        }
      });
  }

  // Detect Instagram from Instagram details
  if (
    String(creator?.instagramUsername || "").trim() ||
    String(creator?.instagramProfileLink || "").trim()
  ) {
    platformSet.add("Instagram");
  }

  // Detect YouTube from YouTube details
  if (
    String(creator?.youtubeUsername || "").trim() ||
    String(creator?.youtubeChannelLink || "").trim()
  ) {
    platformSet.add("YouTube");
  }

  return Array.from(platformSet).join(", ");
};

function formatLoginHistoryDateTime(value) {
  if (!value) return "Unknown time";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown time";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default function AdminDashboard() {
const [visiblePasswords, setVisiblePasswords] = useState({});
const togglePasswordVisibility = (field) => {
  setVisiblePasswords((prev) => ({
    ...prev,
    [field]: !prev[field],
  }));
};
const [campaigns, setCampaigns] = useState([])
  const [showCreateCampaign, setShowCreateCampaign] = useState(false);

const [campaignForm, setCampaignForm] = useState({
  name: "",
  description: "",
});

const [generatedCampaignLink, setGeneratedCampaignLink] = useState("");
const [showBrandPasswordModal, setShowBrandPasswordModal] =
  useState(false);

const [brandPasswordForm, setBrandPasswordForm] = useState({
  currentPassword: "",
  password: "",
  confirmPassword: "",
});

  const [loginHistoryReturnTab, setLoginHistoryReturnTab] = useState("users");
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [showJobModal, setShowJobModal] = useState(false);
const [showPasswordModal, setShowPasswordModal] = useState(false);
const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loginHistoryUser, setLoginHistoryUser] = useState(null);
const [loginHistory, setLoginHistory] = useState([]);
const [loginHistoryLoading, setLoginHistoryLoading] = useState(false);
  const [csvRefreshKey, setCsvRefreshKey] = useState(0);
  const [currentUser, setCurrentUser] = useState(null);
const [showBrandModal, setShowBrandModal] = useState(false);
const [editingBrandId, setEditingBrandId] = useState("");
const [brandForm, setBrandForm] = useState({
  name: "",
  email: "",
  password: "",
  role: "brand",
  status: "active",
});

  const [activeTab, setActiveTab] = useState(() => {
  const requestedTab = window.location.hash.replace("#", "");



  const validTabs = [
    "overview",
    "brands",
    "tickets",
    "influencers",
    "csv-creators",
    "upload-csv",
    "csv-brands",
    "upload-csv-brands",
    "creator-network",
    "blogs",
    "testimonials",
    "users",
      "brand-registration",
      "campaign-links",
    "jobs",
    "applications",
  ];
  return validTabs.includes(requestedTab)
    ? requestedTab
    : "overview";
});

const [showQCRemarkModal, setShowQCRemarkModal] = useState(false);
const [pendingQCUpdate, setPendingQCUpdate] = useState(null);
const [qcRemark, setQcRemark] = useState("");
const [qcSaving, setQcSaving] = useState(false);

const handleQCStatusChange = (creator, status) => {
  if (QC_REMARK_REQUIRED.includes(status)) {
    setPendingQCUpdate({ creator, status });
    setQcRemark("");
    setShowQCRemarkModal(true);
    return;
  }

  saveInfluencerQCStatus(
    creator,
    status,
    creator.qcRemark || ""
  );
};

const saveInfluencerQCStatus = async (record, status, remark) => {
  try {
    setQcSaving(true);

    // Use the same storage as your existing admin authentication
    const token =
      sessionStorage.getItem("influnexa_admin_token") ||
      localStorage.getItem("influnexa_admin_token");

    if (!token) {
      alert("Admin session expired. Please log in again.");
      return;
    }

    const response = await axios.patch(
      `${Config.API_URL}/admin/influencers/${record._id}/qc`,
      {
        qcStatus: status,
        qcRemark: remark,
      },
      {
        headers: {
          "Content-Type": "application/json",
          "x-admin-token": token,
        },
      }
    );

    const updatedRecord = response.data.influencer;

    setInfluencerTable((previous) => ({
      ...previous,
      items: previous.items.map((item) =>
        item._id === record._id
          ? {
              ...item,
              ...updatedRecord,
            }
          : item
      ),
    }));

    setShowQCRemarkModal(false);
    setPendingQCUpdate(null);
    setQcRemark("");

  } catch (error) {
    console.error("Influencer QC update failed:", error);
    console.error("Backend response:", error.response?.data);

    alert(
      error.response?.data?.message ||
      "Failed to update QC status"
    );

  } finally {
    setQcSaving(false);
  }
};
const handleSaveQCRemark = () => {
  if (!qcRemark.trim()) {
    alert("Please enter a reason for selecting this QC status");
    return;
  }

  if (!pendingQCUpdate) return;

  saveInfluencerQCStatus(
    pendingQCUpdate.creator,
    pendingQCUpdate.status,
    qcRemark.trim()
  );
};

  const [blogForm, setBlogForm] = useState(initialBlogForm);
  const [editingBlogId, setEditingBlogId] = useState("");
  const [userForm, setUserForm] = useState(initialUserForm);
  const [passwordForm, setPasswordForm] = useState(initialPasswordForm);
  const [editingUserId, setEditingUserId] = useState("");
  const [jobForm, setJobForm] = useState(initialJobForm);
  const [editingJobId, setEditingJobId] = useState("");
  const [ticketForm, setTicketForm] = useState(initialTicketForm);
  const [ticketErrors, setTicketErrors] = useState({});
  const [editingTicketId, setEditingTicketId] = useState("");
  const [expandedCoverLetters, setExpandedCoverLetters] = useState(() => new Set());
  const [expandedCandidates, setExpandedCandidates] = useState(() => new Set());
  const [brandFilters, setBrandFilters] = useState({ search: "", status: "", country: "", industry: "", from: "", to: "" });
  const [influencerFilters, setInfluencerFilters] = useState({ search: "", status: "", country: "", state: "", location: "", language: "", platform: "", category: "", campaignType: "",influencerType: "", followerMin: "", followerMax: "", followerRange: "",from: "", to: "", instagramAverageViews: "",
gender: "",
age: "",
youtubeSubscribersRange: "",
youtubeAverageViews: "",  qcStatus: "",});
  const [brandQuery, setBrandQuery] = useState({ search: "", status: "", country: "", industry: "", from: "", to: "" });
  const [influencerQuery, setInfluencerQuery] = useState({ search: "", status: "", country: "", state: "", location: "", language: "", platform: "", category: "", campaignType: "", influencerType: "", followerMin: "", followerMax: "", followerRange: "",from: "", to: "" });
  const [brandTable, setBrandTable] = useState({ items: [], hasMore: false, nextCursor: null, history: [] });
  const [influencerTable, setInfluencerTable] = useState({ items: [], hasMore: false, nextCursor: null, history: [] });
  const [candidateFilters, setCandidateFilters] = useState({ search: "", status: "", jobId: "", page: 1 });
  const [loginEmail, setLoginEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(hasAdminSession);
  const [status, setStatus] = useState({ type: "idle", message: "" });
const [data, setData] = useState(emptyDashboardData);


const currentUserRole = (
  currentUser?.role ||
  data?.currentUser?.role ||
  data?.adminUser?.role ||
  sessionStorage.getItem("adminRole") ||
  ""
).toLowerCase();

  const isLead = currentUserRole === "lead";


  const isBrand = currentUserRole === "brand";
  const canManageUsers = currentUserRole === "owner" || currentUserRole === "admin";


const downloadInfluencerCSV = async () => {
  try {
    let allItems = [];
    let after = null;
    let hasMore = true;

    // Fetch every page using the currently applied filters
    while (hasMore) {
      const result = await getAdminRegistrations("influencers", {
        ...influencerQuery,
        limit: registrationPageSize,
        after,
      });

      const pageItems = result.items || [];
      allItems.push(...pageItems);

      const nextCursor = result.pagination?.nextCursor;

      hasMore = Boolean(result.pagination?.hasMore && nextCursor);

      if (!nextCursor || pageItems.length === 0) break;

      after = nextCursor;
    }

    if (!allItems.length) {
      alert("No influencer data available to download.");
      return;
    }

  
const formattedData = allItems.map((item, index) => ({
  "Full Name": item.fullName || "",
  "Instagram Username": item.instagramUsername || "",
  "Instagram Profile Link": item.instagramProfileLink || "",
  "Instagram Follower Range": item.instagramFollowersRange || "",
  "Exact Followers": item.exactFollowers ?? "",
  "Instagram Average Views": item.instagramAverageViews ?? "",
  "Phone Number": item.phoneNumber || "",
  "WhatsApp Number": item.whatsappNumber || "",
  "Email": item.email || "",
  "Categories": Array.isArray(item.categories) ? item.categories.join(", ") : "",
  "Engagement Rate": item.engagementRate || "",
  "Campaign Type": Array.isArray(item.campaignType) ? item.campaignType.join(", ") : "",
  "Influencer Type": item.influencerType || "",
  "Gender": item.gender || "",
  "Date of Birth": item.dateOfBirth || "",
  "Languages": Array.isArray(item.languages) ? item.languages.join(", ") : "",
  "Audience Country": item.audienceCountry || "",
  "Past Work With Brands": item.pastWorkWithBrands || "",
  "Full Address": item.fullAddress || "",
  "Landmark": item.landmark || "",
  "City": item.city || "",
  "State": item.state || "",
  "Country": item.country || "",
  "Pincode": item.pincode || "",
  "Youtube Username": item.youtubeUsername || "",
  "Youtube Channel Link": item.youtubeChannelLink || "",
  "Youtube Subscribers Range": item.youtubeSubscribersRange || "",
  "Youtube Average Views": item.youtubeAverageViews ?? "",
  "Commercials For 1 Instagram Reel": item.commercialsFor1InstagramReel ?? "",
  "Profile Photo URL": item.photoLink || "",
  "Commercials For 1 Instagram Story": item.commercialsFor1InstagramStory ?? "",
  "Commercials For 1 Instagram Post": item.commercialsFor1InstagramPost ?? "",
  "Commercials For 1 Dedicated YouTube Video": item.commercialsFor1DedicatedYouTubeVideo ?? "",
  "Commercials For 1 Integrated YouTube Video": item.commercialsFor1IntegratedYouTubeVideo ?? "",
  "Commercials For 1 Dedicated YouTube Shorts Video": item.commercialsFor1DedicatedYouTubeShortsVideo ?? "",
  "Commercials For 1 Integrated YouTube Shorts Video": item.commercialsFor1IntegratedYouTubeShortsVideo ?? "",
  "LinkedIn Username": item.linkedinUsername || "",
  "LinkedIn Profile Link": item.linkedinProfileLink || "",
  "LinkedIn Followers Range": item.linkedinFollowersRange || "",
  "LinkedIn Average Views": item.linkedinAverageViews ?? "",
  "Commercials For 1 LinkedIn Post": item.commercialsFor1LinkedInPost ?? "",
  "Commercials For 1 LinkedIn Reel": item.commercialsFor1LinkedInReel ?? "",
  "Facebook Username": item.facebookUsername || "",
  "Facebook Profile Link": item.facebookProfileLink || "",
  "Facebook Followers Range": item.facebookFollowersRange || "",
  "Facebook Average Views": item.facebookAverageViews ?? "",
  "Commercials For 1 Facebook Post": item.commercialsFor1FacebookPost ?? "",
  "Commercials For 1 Facebook Reel": item.commercialsFor1FacebookReel ?? "",
  "What Kind Of Deal Do You Participate In": item.whatKindOfDealDoYouParticipateIn || "",
  "Speaking Video Link": item.speakingVideoLink || "",
  "Are you a TV/Film/OTT celebrity": item.areYouATvMoviesOttCelebrity || "",
  "What all platforms are you available on": Array.isArray(item.whatAllPlatformsAreYouAvailableOn) ? item.whatAllPlatformsAreYouAvailableOn.join(", ") : "",
  "Type Of Celebrity": item.typeOfCeleb || "",
  "How many Amazon reviews you do per month": item.howManyAmazonReviewsYouDoPerMonth ?? "",
  "Platform": item.platform || "",
  "Status": item.status || "",
  "Timestamp": item.timestamp || "",
  "Updated At": item.updatedAt || "",
  "Bio": item.bio || "",
  "InflunexaUserId": item.InflunexaUserId || "",
  "Campaign": item.campaignName || "",
  "QC Remark": item.qcRemark || "",
  "QC Status": item.qcStatus || "",
  "QC Checked By": item.qcCheckedBy || "",
}));


    const csv = Papa.unparse(formattedData, {
      header: true,
      skipEmptyLines: true,
    });

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    saveAs(blob, "Influencer_Registrations.csv");
  } catch (error) {
    console.error("INFLUENCER DOWNLOAD ERROR:", error);
    alert("Failed to download influencer data.");
  }
};



useEffect(() => {
  if (!status.message) return;

  const timer = setTimeout(() => {
    setStatus({
      type: "idle",
      message: "",
    });
  }, 1000);

  return () => clearTimeout(timer);
}, [status.message]);

const viewAssignedCreators = async (ticket) => {
  try {
    setSelectedTicket(ticket);
    setAssignedCreators([]);
    setCreatorSearch("");
    setLoadingAssignedCreators(true);

    const creators = await getAssignedCreators(ticket._id);

    setAssignedCreators(creators);
  } catch (error) {
    console.error("GET ASSIGNED CREATORS ERROR:", error);
    alert(error.message || "Failed to load assigned creators.");
  } finally {
    setLoadingAssignedCreators(false);
  }
};




const removeCampaign = async (campaignId) => {
  try {
    await deleteCampaign(campaignId);

    setCampaigns((prevCampaigns) =>
      prevCampaigns.filter(
        (campaign) => campaign._id !== campaignId
      )
    );

    alert("Campaign deleted successfully!");
  } catch (error) {
    alert(error.message || "Failed to delete campaign");
  }
};





const validateTicketForm = () => {
  const errors = {};

  // ==============================
  // 1. CHECK EMPTY REQUIRED FIELDS
  // ==============================

  if (!ticketForm.brandName?.trim()) {
    errors.brandName = "Brand name is required";
  }

  if (!ticketForm.campaignName?.trim()) {
    errors.campaignName = "Campaign name is required";
  }

  if (!ticketForm.fullName?.trim()) {
    errors.fullName = "Full name is required";
  }

  if (!ticketForm.contactEmail?.trim()) {
    errors.contactEmail = "Contact email is required";
  }

  if (!ticketForm.objective?.trim()) {
    errors.objective = "Campaign objective is required";
  }

  if (!ticketForm.platforms?.trim()) {
    errors.platforms = "Platforms are required";
  }

  if (!ticketForm.status?.trim()) {
    errors.status = "Status is required";
  }

  if (!ticketForm.startDate) {
    errors.startDate = "Start date is required";
  }

  if (!ticketForm.endDate) {
    errors.endDate = "End date is required";
  }

  if (
    ticketForm.budget === "" ||
    ticketForm.budget === null ||
    ticketForm.budget === undefined
  ) {
    errors.budget = "Budget is required";
  }

  if (!ticketForm.currency?.trim()) {
    errors.currency = "Currency is required";
  }

  // =================================
  // 2. IF EMPTY FIELDS EXIST
  // SHOW ONLY EMPTY FIELD ERRORS
  // =================================

  if (Object.keys(errors).length > 0) {
    setTicketErrors(errors);
    return false;
  }

  // ==============================
  // 3. NOW CHECK EMAIL FORMAT
  // ==============================

  const email = ticketForm.contactEmail.trim();

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  alert("Please enter a valid email address.");

  setTicketErrors({
    contactEmail: "Please enter a valid email address."
  });

  return false;
}


  // ==============================
  // 4. EVERYTHING IS VALID
  // ==============================

  setTicketErrors({});

  return true;
};


  const dashboardParams = useMemo(
    () => ({
      candidateSearch: candidateFilters.search.trim(),
      candidateStatus: candidateFilters.status,
      candidateJobId: candidateFilters.jobId.trim(),
      candidatePage: candidateFilters.page,
      candidateLimit: candidatePageSize,
    }),
    [candidateFilters]
  );



  
const openLoginHistory = async (user, returnTab = activeTab) => {
  try {
    setLoginHistoryUser(user);
    setLoginHistory([]);
    setLoginHistoryLoading(true);
    setLoginHistoryReturnTab(returnTab);

    const result = await getAdminLoginHistory(user._id);
    setLoginHistory(result.history || []);
  } catch (error) {
    console.error("Failed to load login history:", error);
    setLoginHistory([]);
  } finally {
    setLoginHistoryLoading(false);
  }
};

const closeLoginHistory = () => {
  setLoginHistoryUser(null);
  setLoginHistory([]);
  setLoginHistoryLoading(false);
};

const loadDashboard = async ({ showLoading = true } = {}) => {
  if (showLoading) {
    setIsRefreshing(true);
    setStatus({
      type: "loading",
      message: "Loading dashboard...",
    });
  }

  try {
    const dashboard = await getAdminDashboard(dashboardParams);
setCurrentUser(dashboard.currentUser);
console.log("DASHBOARD CURRENT USER:", dashboard.currentUser);
console.log("DASHBOARD ROLE:", dashboard.currentUser?.role);
if (dashboard.currentUser?.name) {
  localStorage.setItem("adminName", dashboard.currentUser.name);
}
    setData(normalizeDashboardData(dashboard));
    setIsAuthenticated(true);

    return dashboard;
  } catch (error) {
    if (error.message === "Admin token is required.") {
      setIsAuthenticated(false);
    }

    throw error;
  } finally {
    if (showLoading) {
      setIsRefreshing(false);
    }
  }
};



useEffect(() => {
  if (!isAuthenticated || activeTab !== "campaign-links") {
    return;
  }

  const loadCampaignLinks = async () => {
    try {
      const result = await getCampaigns();
      setCampaigns(result);
    } catch (error) {
      setStatus({
        type: "error",
        message: error.message || "Failed to load campaign links",
      });
    }
  };

  loadCampaignLinks();
}, [isAuthenticated, activeTab]);

useEffect(() => {
  if (!isAuthenticated) return;

  loadDashboard({ showLoading: false }).catch((error) => {
    console.error("Dashboard load failed:", error);

    setStatus({
      type: "error",
      message: error.message || "Failed to load dashboard",
    });
  });
}, [isAuthenticated]);



  const loadRegistrationTable = async (type, filters, after = null, history = []) => {
    try {
      const result = await getAdminRegistrations(type, { ...filters, limit: registrationPageSize, after });
      const next = { items: result.items || [], hasMore: Boolean(result.pagination?.hasMore), nextCursor: result.pagination?.nextCursor || null, history };
      if (type === "brands") setBrandTable(next);
      else setInfluencerTable(next);
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    }
  };

  useEffect(() => {
    if (!isAuthenticated || activeTab !== "brands") return;
    loadRegistrationTable("brands", brandQuery);
  }, [activeTab, brandQuery, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || activeTab !== "influencers") return;
    loadRegistrationTable("influencers", influencerQuery);
  }, [activeTab, influencerQuery, isAuthenticated]);

  const updateStatus = async (type, id, nextStatus) => {
    try {
      await updateRegistrationStatus(type, id, nextStatus);
      await loadDashboard();
      if (type === "brands") await loadRegistrationTable("brands", brandQuery);
      if (type === "influencers") await loadRegistrationTable("influencers", influencerQuery);
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    }
  };

  const updateReviewStatus = async (id, nextStatus) => {
    try {
      await updateTestimonialStatus(id, nextStatus);
      await loadDashboard();
      setActiveTab("testimonials");
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    }
  };

  const updateBlogField = (event) => {
    const { name, value } = event.target;
    setBlogForm((current) => ({ ...current, [name]: value }));
  };

  const updateUserField = (event) => {
    const { name, value } = event.target;
    setUserForm((current) => ({ ...current, [name]: value }));
  };

  const updatePasswordField = (event) => {
    const { name, value } = event.target;
    setPasswordForm((current) => ({ ...current, [name]: value }));
  };
  const updateJobField = (event) => setJobForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const updateTicketField = (event) => setTicketForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const updateTicketMetric = (event) => setTicketForm((current) => ({ ...current, metrics: { ...current.metrics, [event.target.name]: event.target.value } }));
  const submitTicket = async (event) => { event.preventDefault();   if (!validateTicketForm()) {
    return;}  const isEditing = Boolean(editingTicketId); setStatus({ type: "loading", message: editingTicketId ? "Updating brand ticket..." : "Creating brand ticket..." }); try { if (editingTicketId) await updateBrandTicket(editingTicketId, ticketForm); else await createBrandTicket(ticketForm); setTicketForm(initialTicketForm); setEditingTicketId(""); await loadDashboard(); setActiveTab("tickets"); setStatus({ type: "success", message: editingTicketId ? "Brand ticket updated." : "Brand ticket created." }); } catch (error) { setStatus({ type: "error", message: error.message }); } };
  const editTicket = (ticket) => { setEditingTicketId(ticket._id); setTicketForm({ ...initialTicketForm, ...ticket, startDate: ticket.startDate ? ticket.startDate.slice(0, 10) : "", endDate: ticket.endDate ? ticket.endDate.slice(0, 10) : "", platforms: (ticket.platforms || []).join(", "), metrics: { ...initialTicketForm.metrics, ...(ticket.metrics || {}) } }); setActiveTab("tickets"); };
  const removeTicket = async (id) => { if (!window.confirm("Delete this brand ticket?")) return; try { await deleteBrandTicket(id); if (editingTicketId === id) { setEditingTicketId(""); setTicketForm(initialTicketForm); } await loadDashboard(); setStatus({ type: "success", message: "Brand ticket deleted." }); } catch (error) { setStatus({ type: "error", message: error.message }); } };
  const submitJob = async (event) => { event.preventDefault(); setStatus({ type: "loading", message: editingJobId ? "Updating job..." : "Posting job..." }); try { if (editingJobId) await updateJob(editingJobId, jobForm); else await createJob(jobForm); setJobForm(initialJobForm); setEditingJobId(""); await loadDashboard(); setActiveTab("jobs"); setStatus({ type: "success", message: "Job saved." }); } catch (error) { setStatus({ type: "error", message: error.message }); } };
  const editJob = (job) => { setEditingJobId(job._id); setJobForm({ ...initialJobForm, ...job, jobId: job.jobId || "", responsibilities: (job.responsibilities || []).join("\n"), requirements: (job.requirements || []).join("\n") }); setActiveTab("jobs"); };
  const removeJob = async (id) => { if (!window.confirm("Delete this job post?")) return; try { await deleteJob(id); await loadDashboard(); setStatus({ type: "success", message: "Job deleted." }); } catch (error) { setStatus({ type: "error", message: error.message }); } };
  const updateCandidateStatus = async (id, nextStatus) => { try { const result = await updateJobApplicationStatus(id, nextStatus); await loadDashboard({ showLoading: false }); const message = result.email?.sent ? "Status updated and email sent to the candidate." : result.email?.reason ? `Status updated, but the email was not sent: ${result.email.reason}` : result.email?.skipped ? "Status updated. Email is skipped because SendGrid is not configured." : "Candidate status updated."; setStatus({ type: result.email?.reason ? "error" : "success", message }); } catch (error) { setStatus({ type: "error", message: error.message }); } };
  const updateCandidateFilter = (field, value) => setCandidateFilters((current) => ({ ...current, [field]: value, page: 1 }));
  const changeCandidatePage = (page) => setCandidateFilters((current) => ({ ...current, page }));
  const toggleCoverLetter = (id) => setExpandedCoverLetters((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const toggleCandidate = (id) => setExpandedCandidates((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });

  const submitLogin = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

  setIsSubmitting(true);
  setStatus({ type: "loading", message: "" });

    try {
      await loginAdmin({ email: loginEmail, password });
      setLoginEmail("");
      setPassword("");
      setIsAuthenticated(true);
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    }finally {
    setIsSubmitting(false);
  }
  };

  const logout = () => {
  const confirmed = window.confirm(
    "Are you sure you want to logout from the Admin Dashboard?"
  );

  if (!confirmed) return;

  logoutAdmin();
  setIsAuthenticated(false);
  setPassword("");
  setData(emptyDashboardData);
  setStatus({ type: "idle", message: "" });
};

  const submitBlog = async (event) => {
    event.preventDefault();
    setStatus({ type: "loading", message: editingBlogId ? "Updating blog post..." : "Saving blog post..." });

    try {
      if (editingBlogId) {
        await updateBlogPost(editingBlogId, blogForm);
      } else {
        await createBlogPost(blogForm);
      }
      setBlogForm(initialBlogForm);
      setEditingBlogId("");
      await loadDashboard();
      setActiveTab("blogs");
      setStatus({ type: "success", message: editingBlogId ? "Blog post updated." : "Blog post saved." });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    }
  };

  const editBlog = (blog) => {
    setEditingBlogId(blog._id);
    setBlogForm({
      title: blog.title || "",
      category: blog.category || "",
      excerpt: blog.excerpt || "",
      content: blog.content || "",
      author: blog.author || "Influnexa Team",
      readTime: blog.readTime || "5 min read",
      coverImage: blog.coverImage || "",
      status: blog.status || "published",
    });
    setActiveTab("blogs");
  };

  const cancelBlogEdit = () => {
    setEditingBlogId("");
    setBlogForm(initialBlogForm);
  };

 const selectTab = (id) => {

  if (
    currentUserRole === "brand" &&
    !["tickets", "csv-creators","brand-registration"].includes(id)
  ) {
    return;
  }

  if (
    isLead &&
    !["overview", "brands", "tickets", "csv-brands", "creator-network",].includes(id)
  ) {
    return;
  }

  setActiveTab(id);
  window.history.replaceState(null, "", `#${id}`);
};

  const updateBrandFilter = (field, value) => setBrandFilters((current) => ({ ...current, [field]: value }));

 const updateInfluencerFilter = (field, value) => {
  setInfluencerFilters((current) => {
    const updatedFilters = {
      ...current,
      [field]: value,
    };

    setInfluencerQuery(updatedFilters);

    return updatedFilters;
  });
};

  const applyRegistrationSearch = (event) => {
    event.preventDefault();
    if (activeTab === "brands") setBrandQuery({ ...brandFilters });
    else if (activeTab === "influencers") setInfluencerQuery({ ...influencerFilters });
    else loadDashboard();
  };

  const resetRegistrationFilters = () => {
    if (activeTab === "brands") {
      const cleared = { search: "", status: "", country: "", industry: "", from: "", to: "" };
      setBrandFilters(cleared);
      setBrandQuery(cleared);
    }
    if (activeTab === "influencers") {
      const cleared = { search: "", status: "", country: "", state: "", location: "", language: "", platform: "", category: "", campaignType: "",
  influencerType: "", followerMin: "", followerMax: "",followerRange: "", customInstagramFollowers: "",from: "", to: "", qcStatus: "",};
      setInfluencerFilters(cleared);
      setInfluencerQuery(cleared);
    }
  };

  const nextBrandPage = () => loadRegistrationTable("brands", brandQuery, brandTable.nextCursor, [...brandTable.history, brandTable.nextCursor]);
  const previousBrandPage = () => { const history = brandTable.history.slice(0, -1); loadRegistrationTable("brands", brandQuery, history.at(-1) || null, history); };
  const nextInfluencerPage = () => loadRegistrationTable("influencers", influencerQuery, influencerTable.nextCursor, [...influencerTable.history, influencerTable.nextCursor]);
  const previousInfluencerPage = () => { const history = influencerTable.history.slice(0, -1); loadRegistrationTable("influencers", influencerQuery, history.at(-1) || null, history); };


const visibleTickets =
  currentUserRole === "brand"
    ? (data.tickets || []).filter((ticket) => {
        const brandName = String(
          currentUser?.name ||
          data?.currentUser?.name ||
          ""
        )
          .trim()
          .toLowerCase();

        const ticketBrandName = String(
          ticket.brandName || ""
        )
          .trim()
          .toLowerCase();

        return (
          brandName !== "" &&
          ticketBrandName === brandName
        );
      })
    : data.tickets || [];



const brandUsers = (data.users || []).filter((user) => {
  if (String(user.role || "").toLowerCase() !== "brand") {
    return false;
  }

  // Owner and admin can see every brand account
  if (["owner", "admin"].includes(currentUserRole)) {
    return true;
  }

  // Brand users can see only their own account
  if (currentUserRole === "brand") {
    const currentEmail = String(
      currentUser?.email || data?.currentUser?.email || ""
    ).trim().toLowerCase();

    return (
      currentEmail !== "" &&
      String(user.email || "").trim().toLowerCase() === currentEmail
    );
  }

  return false;
});

const regularUsers = (data.users || []).filter((user) => {
  const role = String(user.role || "").trim().toLowerCase();
  return role !== "brand";
});


  const submitUser = async (event) => {
    event.preventDefault();
    setStatus({ type: "loading", message: editingUserId ? "Updating team member..." : "Adding team member..." });

    try {
      const payload = { ...userForm };


  // Only set the role for the Brand Registration tab
    if (activeTab === "brand-registration") {
      payload.role = "brand";
    }

      if (editingUserId) {
        delete payload.password;
      }

      if (editingUserId) {
        await updateAdminUser(editingUserId, payload);
      } else {
        await createAdminUser(payload);
      }

      setUserForm(initialUserForm);
      setEditingUserId("");
      await loadDashboard();
       setActiveTab(
      activeTab === "brand-registration" ? "brand-registration" : "users"
    );
      setStatus({ type: "success", message: editingUserId ? "Team member updated." : "Team member added." });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    }
  };

  const submitPassword = async (event) => {
    event.preventDefault();

    if (passwordForm.password !== passwordForm.confirmPassword) {
      setStatus({ type: "error", message: "New password and confirmation do not match." });
      return;
    }

    setStatus({ type: "loading", message: "Updating password..." });

    try {
      await updateOwnAdminPassword({
        currentPassword: passwordForm.currentPassword,
        password: passwordForm.password,
      });
      setPasswordForm(initialPasswordForm);
      await loadDashboard({ showLoading: false });
      setStatus({ type: "success", message: "Your password has been updated." });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    }
  };

const submitBrandPassword = async (event) => {
  event.preventDefault();

 

  if (brandPasswordForm.password !== brandPasswordForm.confirmPassword) {
    setStatus({
      type: "error",
      message: "New password and confirmation do not match.",
    });
    return;
  }

  setStatus({ type: "loading", message: "Updating brand password..." });

  try {
  await updateOwnBrandPassword({
      currentPassword: brandPasswordForm.currentPassword,
      password: brandPasswordForm.password,
    });

    setBrandPasswordForm({
      currentPassword: "",
      password: "",
      confirmPassword: "",
    });

    setShowBrandPasswordModal(false);

    setStatus({
      type: "success",
      message: "Brand password updated successfully.",
    });
  } catch (error) {
    setStatus({
      type: "error",
      message: error.message,
    });
  }
};




  const editUser = (user) => {
    setEditingUserId(user._id);
    setUserForm({
      name: user.name || "",
      email: user.email || "",
      password: "",
      role: user.role || "admin",
      status: user.status || "active",
    });
    setActiveTab("users");
    setShowAddUserModal(true);
  };

  const cancelUserEdit = () => {
    setEditingUserId("");
    setUserForm(initialUserForm);
  };

  const removeUser = async (id) => {
    try {
      await deleteAdminUser(id);
      await loadDashboard();
      setStatus({ type: "success", message: "Team member removed." });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    }
  };

  const removeBlog = async (id) => {
    try {
      await deleteBlogPost(id);
      if (editingBlogId === id) {
        setEditingBlogId("");
        setBlogForm(initialBlogForm);
      }
      await loadDashboard();
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    }
  };

  const removeTestimonial = async (id) => {
    try {
      await deleteTestimonial(id);
      await loadDashboard();
      setActiveTab("testimonials");
      setStatus({ type: "success", message: "Testimonial removed." });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    }
  };

  const editingUser = data.users.find((user) => user._id === editingUserId);
  const isEditingOwner = editingUser?.role === "owner";
  


useEffect(() => {
  // Wait until role is available
  if (!currentUserRole) return;

 
  // Brand role: allow Tickets and Brand Registration
  if (currentUserRole === "brand") {
    if (!["tickets", "csv-creators","brand-registration"].includes(activeTab)) {
      setActiveTab("tickets");
      window.history.replaceState(null, "", "#tickets");
    }
    return;
  }


  // creator cannot access Data Availability
  if (
    currentUserRole === "creator" &&
    [ "brands",
    "upload-csv",
    "csv-brands",
    "upload-csv-brands","creator-network", "lead-workflow", "brand-registration",].includes(activeTab)
  ) {
    setActiveTab("overview");
    window.history.replaceState(null, "", "#overview");
    return;
  }

  // Lead restrictions
  if (
    isLead &&
    ![
      "overview",
      "brands",
      "tickets",
      "csv-brands",
      "creator-network",
    ].includes(activeTab)
  ) {
    setActiveTab("overview");
    window.history.replaceState(null, "", "#overview");
  }
}, [isLead, currentUserRole, activeTab]);


 const tabs = useMemo(
  () => {
    const allTabs = [
      ["overview", "Dashboard"],
      ["brands", `Brands (${data.stats.brands || 0})`],
[
  "tickets",
  `Brand tickets (${currentUserRole === "brand" ? visibleTickets.length : data.stats.tickets || 0})`,
],
      ["influencers", `Influencers (${data.stats.influencers || 0})`],
      ["csv-creators", `CSV Creators`],
      ["upload-csv", `CSV Upload Creators`],
      ["csv-brands", `CSV Brands`],
      ["upload-csv-brands", `CSV Upload Brands`],
      ["creator-network", `Creator Network`],
       ["lead-workflow", "Lead Workflow"],
      ["blogs", `Blogs (${data.blogs.length})`],
      ["testimonials", `Testimonials (${data.testimonials.length})`],
      ["jobs", `Jobs (${data.jobs.length})`],
      ["applications", `Candidates (${data.applications.length})`],
   ["users", canManageUsers ? `Users (${regularUsers.length})` : "Users"],
["brand-registration", "Brand Registration"],
["campaign-links", "Campaign Links"],
    ];

if (isLead) {
  return allTabs.filter(([id]) =>
    ["overview", "tickets", "brands", "csv-brands", "creator-network"].includes(id)
  );
}


if (currentUserRole === "brand") {
  return allTabs.filter(([id]) =>
    ["tickets", "csv-creators","brand-registration"].includes(id)
  );
}



if (currentUserRole === "creator") {
  return allTabs.filter(
    ([id]) =>
      ![
        "brands",
        "upload-csv",
        "csv-brands",
        "upload-csv-brands",
        "creator-network",
         "lead-workflow",
        "testimonials",
        "jobs",
        "applications",
        "brand-registration",
      ].includes(id)
  );
}

// ROLE NOT LOADED YET: hide restricted sections

if (!currentUserRole) {
  return allTabs.filter(
    ([id]) =>
      ![
        "creator-network",
        "testimonials",
        "jobs",
        "applications",
      ].includes(id)
  );
}

// OWNER + ADMIN: everything
return allTabs;
}, [data, isLead, currentUserRole]);





  if (!isAuthenticated) {
    return (
      <main className="admin-login-shell">
        <section className="admin-login-card">
          <div className="admin-logo">
            <span className="admin-logo-frame">
              <img src={influnexaLogo} alt="Influnexa" />
            </span>
            <span className="admin-logo-copy">
              <strong>Influnexa</strong>
              <small>Admin</small>
            </span>
          </div>
          <div className="admin-login-copy">
            <p>Secure access</p>
            <h1>Admin login</h1>
          </div>
          <form className="admin-login-form" onSubmit={submitLogin}>
            <label>
              Admin email
              <input
                autoComplete="email"
                name="email"
                placeholder="owner@influnexa.com"
                type="email"
                value={loginEmail}
                onChange={(event) => setLoginEmail(event.target.value)}
              />
            </label>
            <label>
  Password

  <div className="password-input-wrapper">
    <input
      autoComplete="current-password"
      name="password"
      placeholder="Enter admin password"
      type={visiblePasswords.login ? "text" : "password"}
      value={password}
      onChange={(event) => setPassword(event.target.value)}
      required
      className="password-input-field"
    />

    <button
      type="button"
      onClick={() => togglePasswordVisibility("login")}
      className="password-toggle-icon"
      aria-label={
        visiblePasswords.login ? "Hide password" : "Show password"
      }
    >
      {visiblePasswords.login ? <FiEyeOff size={18} /> : <FiEye size={18} />}
    </button>
  </div>
</label>
            {status.message && <div className={`admin-status ${status.type}`}>{status.message}</div>}
            <div className="admin-login">
          <button type="submit" disabled={isSubmitting}>
  {isSubmitting ? "Logging in..." : "Login"}
</button>
             
            </div>
          </form>
        </section>
      </main>
    );
  }

  return (
    
    <main className={`admin-shell ${sidebarOpen ? "sidebar-open" : ""}`}>
      <button
  type="button"
  className="admin-mobile-menu"
  onClick={(e) => {
    e.stopPropagation();
    setSidebarOpen((prev) => !prev);
  }}
  aria-label="Toggle sidebar"
>
  ⋮
</button>
      <div className="admin-logo"
      onMouseEnter={() => {
    if (window.innerWidth >768) {
      setSidebarOpen(true);
    }
  }}>
      
<span className="admin-logo-frame">
            <img src={influnexaLogo} alt="Influnexa" />
          </span>
          <span className="admin-logo-copy">
            <strong>Influnexa</strong>
            <small>Admin</small>
          </span>
          
       <button 
  onMouseEnter={() => setSidebarOpen(false)}
  className={`admin-action-button refresh ${isRefreshing ? "is-refreshing" : ""}`} 
  type="button" 
   onClick={async () => {
  setStatus({ type: "idle", message: "" });

  try {
    await loadDashboard();

      // Refresh Influencer table
      if (activeTab === "influencers") {
        setInfluencerTable({
          items: [],
          hasMore: false,
          nextCursor: null,
          history: [],
        });

        await loadRegistrationTable(
          "influencers",
          influencerQuery,
          null,
          []
        );
      }

      // Refresh Brand table
      if (activeTab === "brands") {
        setBrandTable({
          items: [],
          hasMore: false,
          nextCursor: null,
          history: [],
        });

        await loadRegistrationTable(
          "brands",
          brandQuery,
          null,
          []
        );
      }
  } catch (error) {
    setStatus({
      type: "error",
      message:""
    });
  }
   setCsvRefreshKey((prev) => prev + 1);
}}
  title="Refresh dashboard" 
  aria-label="Refresh dashboard"
  disabled={isRefreshing}
>
  <FaSyncAlt />
</button>
      </div>
      
      <aside
  className={`admin-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}
  onMouseLeave={() => setSidebarOpen(false)}
>
        
        <nav>
         {tabs.map(([id, label]) => (
            <button
              key={id}
              className={activeTab === id ? "active" : ""}
              type="button"
              onClick={() => selectTab(id)}
            >
              {label}
            </button>
          ))}
        </nav>
        <button
  className="admin-sidebar-logout"
  type="button"
  onClick={logout}
>
  Logout
</button>
      </aside>

      
<section className="admin-content">
  <div className="admin-heading ">
    <div>
      <p>Influnexa workspace</p>

      <h1>
        {activeTab === "overview"
          ? "Operations overview"
          : tabs.find(([id]) => id === activeTab)?.[1] || "Admin workspace"}
      </h1>
    </div>

    {activeTab === "overview" && (
    <div className="flex items-center gap-3 ">
     <button
      type="button"
      className="overview-campaign"
      onClick={() => setShowCreateCampaign(true)}
     >
      Create Campaign
     </button>
   </div>
    )}
  </div>


        {status.message && <div className={`admin-status ${status.type}`}>{status.message}</div>}

        {activeTab === "overview" && (
          
          <div className="admin-overview">
            <section className="admin-overview-hero">
              <div>
                <p>Operations overview</p>
                <h2>Everything that needs attention, in one place.</h2>
                <span>Track incoming leads, creator registrations, active vacancies, and candidate decisions without switching between tabs.</span>
                </div>
              <div className="admin-overview-priority"><span>Needs review</span><strong>{(data.stats.newBrands || 0) + (data.stats.newInfluencers || 0) + (data.stats.reviewApplications || 0)}</strong><small>New Brands, Influencers & Candidates</small></div>
            </section>
            <section className="admin-overview-metrics">
  {/* 2. ACTIVE JOBS */}
  <article >
    <span>Active jobs</span>

    <strong>
      {
        data.analytics.jobStatuses.find(
          (item) => item._id === "open"
        )?.count || 0
      }
    </strong>

    <small>
      Live Opportunities
    </small>

   <small className="admin-metric-latest">
  {formatRelativeDate(data.stats.latestJobDate)}
</small>
  </article>
  {/* 4. CANDIDATES */}
  <article>
    <span>Candidates</span>

    <strong>
      {data.stats.applications || 0}
    </strong>

    <small>
      {data.stats.reviewApplications || 0} Awaiting Review
    </small>

    <small className="admin-metric-latest">
  {formatRelativeDate(data.stats.latestApplicationDate)}
</small>
  </article>
{/* 3. BRAND LEADS */}
  <article>
    <span>Brand leads</span>

    <strong>
      {data.stats.brands || 0}
    </strong>

    <small>
      {data.stats.newBrands || 0} New Requests
    </small>

    <small className="admin-metric-latest">
  {formatRelativeDate(data.stats.latestBrandDate)}
</small>
  </article>
              <article>
    <span>Active campaigns</span>

    <strong>
      {data.stats.activeTickets || 0}
    </strong>

    <small>
      {data.stats.tickets || 0} Brand Tickets
    </small>

   <small className="admin-metric-latest">
  {formatRelativeDate(data.stats.latestTicketDate)}
</small>
  </article>
    {/* 1. CREATORS */}
  <article>
    <span>Influencers</span>

    <strong>
      {data.stats.influencers || 0}
    </strong>

    <small>
      {data.stats.newInfluencers || 0} New Registrations
    </small>

    <small className="admin-metric-latest">
  {formatRelativeDate(data.stats.latestInfluencerDate)}
</small>
  </article>
  {/* 6. CSV CREATORS */}
  <article>
    <span>CSV Creators</span>

    <strong>
      {data.stats.csvRecords || 0}
    </strong>

    <small>
      Total CSV Upload Records
    </small>

    <small className="admin-metric-latest">
  {formatRelativeDate(data.stats.latestCsvUploadDate)}
</small>
  </article>
  </section>
            <section className="admin-analytics-grid">
              <AnalyticsChart title="Candidate Pipeline" items={data.analytics.applicationStatuses} emptyMessage="Candidate activity will appear here." />
              <AnalyticsChart title="Open Job Management" items={data.analytics.jobStatuses} emptyMessage="Create a job post to see its status." />
              <AnalyticsChart title="Brand Pipeline" items={data.analytics.brandStatuses} emptyMessage="Brand registrations will appear here." />
              <AnalyticsChart title="Brand Campaign Tickets" items={data.analytics.ticketStatuses} emptyMessage="Create a brand ticket to see campaign analysis." />
              <AnalyticsChart title="Creator Pipeline" items={data.analytics.influencerStatuses} emptyMessage="Creator registrations will appear here." />
            </section>
            <section className="admin-panel admin-overview-quick-actions"><div><h2>Quick actions</h2><p>Jump directly to your most common tasks.</p></div><div><button type="button" onClick={() => selectTab("tickets")}>Manage campaigns</button><button type="button" onClick={() => selectTab("applications")}>Review candidates</button><button type="button" onClick={() => selectTab("brands")}>View brand leads</button></div></section>
          </div>

        )}

{showCreateCampaign && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 h-200">
    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">
          Create Campaign
        </h2>

        <button
          type="button"
          onClick={() => {
            setShowCreateCampaign(false);
            setGeneratedCampaignLink("");
          }}
          className="text-2xl text-slate-500 hover:text-slate-900"
          aria-label="Close campaign form"
        >
          &times;
        </button>
      </div>

      <form
        onSubmit={async(e) => {
          e.preventDefault();

         const params = new URLSearchParams({
  campaignName: campaignForm.name.trim(),
  campaignDescription: campaignForm.description.trim(),
});

const link = `${window.location.origin}/register/influencer?${params.toString()}`;

try {
  const savedCampaign = await saveCampaign({
    name: campaignForm.name.trim(),
    description: campaignForm.description.trim(),
    link,
  });

  setGeneratedCampaignLink(savedCampaign.link);
  // Reset the form after successful generation
setCampaignForm({
  name: "",
  description: "",
});

  alert("Campaign saved successfully!");
} catch (error) {
  alert(error.message || "Failed to save campaign");
}

        }}


        className="space-y-4"
      >
        <div >
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Campaign Name *
          </label>

          <input
            type="text"
            required
            value={campaignForm.name}
            onChange={(e) =>
              setCampaignForm((current) => ({
                ...current,
                name: e.target.value,
              }))
            }
            placeholder="e.g. Diwali Fashion Campaign"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-700"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Campaign Description *
          </label>

          <textarea
            required
            rows={4}
            value={campaignForm.description}
            onChange={(e) =>
              setCampaignForm((current) => ({
                ...current,
                description: e.target.value,
              }))
            }
            placeholder="Describe the campaign and the type of creators you need."
            className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-700"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-[#08766e] px-4 py-3 text-sm font-semibold text-white hover:bg-[#06635c]"
        >
          Generate Registration Link
        </button>
      </form>

      {generatedCampaignLink && (
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="mb-2 text-sm font-semibold text-slate-800">
            Campaign Registration Link
          </p>

          <input
            type="text"
            readOnly
            value={generatedCampaignLink}
            className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-700"
          />

          <button
  type="button"
  onClick={async () => {
    try {
      await navigator.clipboard.writeText(generatedCampaignLink);
      alert("Campaign registration link copied!");
    } catch {
      alert("Could not copy automatically. Please copy the link from the field.");
    }
  }}
  className="mt-3 w-full rounded-lg bg-[#08766e] px-4 py-2.5 text-sm font-semibold text-white"
>
  Copy Link
</button>
        </div>
      )}
    </div>
  </div>
)}


        {activeTab === "brands" && (
          <div className="admin-panel">
            <div className="admin-panel-title-row">
              <h2>Brand registrations</h2>
            </div>
            <RegistrationToolbar
            
              filters={brandFilters}
              onFilterChange={updateBrandFilter}
              onSearch={applyRegistrationSearch}
              onReset={resetRegistrationFilters}
              searchPlaceholder="Company Name, Email, Phone Number..."
              statusOptions={brandStatuses}
              type="brands"
            />
            <RegistrationDataTable fields={brandDetailFields} items={brandTable.items}emptyMessage="No brand registrations match these filters." statusOptions={brandStatuses} type="brands" onUpdateStatus={updateStatus}  cursorHistory={brandTable.history} />
            <RegistrationPager cursorHistory={brandTable.history} hasMore={brandTable.hasMore} onPrevious={previousBrandPage} onNext={nextBrandPage} />
          </div>
        )}

     
{activeTab === "tickets" && (
 <div className="admin-ticket-workspace admin-tickets-responsive">
    <div className="admin-ticket-side">

      <button
        type="button"
        className="admin-create-ticket-btn"
        onClick={() => {
          if (currentUserRole === "brand") {
            const brandName =
              currentUser?.name ||
              data?.currentUser?.name ||
              "";

            window.location.href =
              `/admin/tickets/create?brandName=${encodeURIComponent(
                brandName
              )}`;
          } else {
            window.location.href = "/admin/tickets/create";
          }
        }}
      >
        Create Ticket
      </button>

      {currentUserRole !== "brand" && (
        <section className="admin-panel">
          <div className="admin-panel-title-row">
            <h2>Campaign analysis</h2>
            <small>{data.stats.activeTickets || 0} active</small>
          </div>

          <AnalyticsChart
            title="Ticket status"
            items={data.analytics.ticketStatuses}
            emptyMessage="Create a ticket to see campaign status analysis."
          />
        </section>
      )}

      <section className="admin-panel">
        <h2>Brand campaign tickets</h2>

        <div className="admin-blog-list">
          {visibleTickets.map((ticket) => {
            const metrics = ticket.metrics || {};

            const engagementRate = metrics.impressions
              ? (
                  ((metrics.engagements || 0) /
                    metrics.impressions) *
                  100
                ).toFixed(2)
              : "0.00";

            const daysLeft = campaignDaysLeft(ticket);

            return (
              <article key={ticket._id}>
                <div>
                  <Pill
                    tone={
                      ticket.status === "Completed" ||
                      ticket.status === "Active"
                        ? "success"
                        : ticket.status === "Cancelled"
                        ? "error"
                        : "default"
                    }
                  >
                    {ticket.status}
                  </Pill>

                  {daysLeft !== null && (
                    <Pill
                      tone={
                        daysLeft < 0
                          ? "error"
                          : daysLeft <= 3
                          ? "default"
                          : "success"
                      }
                    >
                      {daysLeft < 0
                        ? `${Math.abs(daysLeft)} days overdue`
                        : daysLeft === 0
                        ? "Ends today"
                        : `${daysLeft} days left`}
                    </Pill>
                  )}

                  <h3>
                    {ticket.ticketNumber} · {ticket.brandName}
                  </h3>

                  <div className="ticket-info-line">
                    <span className="ticket-campaign-name">
                      {ticket.campaignName}
                    </span>

                    <span>
                      {ticket.platforms?.join(", ") || "No platforms"} ·{" "}
                      {formatDate(ticket.startDate)} —{" "}
                      {formatDate(ticket.endDate)}
                    </span>

                    <small>
                      Reach{" "}
                      {Number(metrics.reach || 0).toLocaleString()} ·
                      Engagement {engagementRate}% ·{" "}
                      {Number(metrics.conversions || 0).toLocaleString()}{" "}
                      conversions
                    </small>
                  </div>

                  {(() => {
                    const creator = (data.users || []).find(
                      (user) =>
                        String(user.email || "")
                          .trim()
                          .toLowerCase() ===
                        String(ticket.createdByEmail || "")
                          .trim()
                          .toLowerCase()
                    );

                    return (
                      <p className="text-black text-sm">
                        Created by: {creator?.name || "Unknown"}
                        {" | "}
                        Email: {ticket.createdByEmail || "Unknown"}
                        {" | "}
                        Role: {creator?.role || "Unknown"}
                      </p>
                    );
                  })()}
                </div>

                <div>
                  <button
                    type="button"
                    className="admin-view-creators-btn"
                    onClick={(e) => {
                      e.stopPropagation();

                      window.location.href =
                        `/admin/tickets/creators?ticket=${ticket._id}`;
                    }}
                  >
                    View Details
                  </button>
                </div>

                <div className="admin-row-actions">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();

                      sessionStorage.setItem(
                        "influnexa_edit_brand_ticket",
                        JSON.stringify(ticket)
                      );

                      const editUrl = new URL(
                        "/admin/tickets/create",
                        window.location.origin
                      );

                      editUrl.searchParams.set("edit", ticket._id);

                      if (currentUserRole === "brand") {
                        editUrl.searchParams.set(
                          "brandName",
                          currentUser?.name ||
                            data?.currentUser?.name ||
                            ""
                        );
                      }

                      window.location.href = editUrl.toString();
                    }}
                  >
                    <MdEdit />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTicket(ticket._id);
                    }}
                  >
                    <MdDeleteOutline />
                  </button>
                </div>
              </article>
            );
          })}

          {visibleTickets.length === 0 && (
            <p>
              No brand tickets yet. Create one to manage a campaign
              from brief to results.
            </p>
          )}
        </div>
      </section>
    </div>
  </div>
)}


        {activeTab === "influencers" && (
          <div className="admin-panel">
            
<div className="admin-panel-title-row flex flex-wrap items-center justify-between gap-3">
  <h2>Influencer registrations</h2>

 {["admin", "owner"].includes(currentUserRole) && (
    <button
      type="button"
      onClick={downloadInfluencerCSV}
      disabled={!influencerTable.items?.length}
      className="
        min-h-11 px-5
        rounded-xl
        bg-emerald-600 hover:bg-emerald-700
        disabled:opacity-50 disabled:cursor-not-allowed
        text-white text-sm font-semibold
        transition whitespace-nowrap
      "
    >
      Download CSV
    </button>
  )}
</div>

            <RegistrationToolbar
              filters={influencerFilters}
              onFilterChange={updateInfluencerFilter}
              onSearch={applyRegistrationSearch}
              onReset={resetRegistrationFilters}
              statusOptions={influencerStatuses}
              type="influencers"
            />
           <RegistrationDataTable
  fields={influencerDetailFields}
  items={influencerTable.items}
  emptyMessage="No influencer registrations match these filters."
  statusOptions={influencerStatuses}
  type="influencers"
  onUpdateStatus={updateStatus}
  cursorHistory={influencerTable.history}
  currentUser={currentUser}
  
  handleQCStatusChange={handleQCStatusChange}
/>
            <RegistrationPager cursorHistory={influencerTable.history} hasMore={influencerTable.hasMore} onPrevious={previousInfluencerPage} onNext={nextInfluencerPage} />
          </div>
        )}

{activeTab === "csv-creators" && (
  <CsvCreatorSection  key={csvRefreshKey}
  adminRole={currentUserRole}
   currentUser={currentUser} />
)}

{activeTab === "upload-csv" && (
  <UploadCreatorsCSV  key={csvRefreshKey} />
)}

{activeTab === "csv-brands" && (
  <CsvBrandSection  key={csvRefreshKey} adminRole={currentUser?.role} />
)}

{activeTab === "upload-csv-brands" && (
  <UploadBrandsCSV  key={csvRefreshKey}  />
)}


{activeTab === "creator-network" &&
  ["owner", "admin", "lead"].includes(currentUserRole) && (
    <CreatorDataAvailability key={csvRefreshKey} />
)}

{/* BRAND LEAD WORKFLOW */}
{activeTab === "lead-workflow" && (
  <LeadWorkflowSection
    refreshKey={csvRefreshKey}
  />
)}

{activeTab === "blogs" && (
  <div className="admin-blog-grid">

    {/* =====================================================
        BLOG PAGE HEADER - OUTSIDE CARD
    ===================================================== */}

    <div className="admin-users-header">

      <div>
        <h2>Blog posts</h2>
        <p>Manage your blog posts and published content.</p>
      </div>

      <div className="admin-users-header-actions">

        <button
          type="button"
          className="admin-user-header-button primary"
          onClick={() => {
            setEditingBlogId("");
            setBlogForm(initialBlogForm);
            setShowBlogModal(true);
          }}
        >
          + Create Blog
        </button>

      </div>

    </div>


    {/* =====================================================
        BLOG POSTS LIST CARD
    ===================================================== */}

    <div className="admin-panel">

      <div className="admin-blog-list">

        {data.blogs.map((blog) => (

          <article key={blog._id}>

            <div>

              <Pill
                tone={
                  blog.status === "published"
                    ? "success"
                    : "default"
                }
              >
                {blog.status}
              </Pill>

              <h3>{blog.title}</h3>

              <p>{blog.excerpt}</p>

              <span>
                {blog.category} - {blog.readTime} -{" "}
                {formatDate(blog.publishedAt)}
              </span>

            </div>


            <div className="admin-row-actions">

              <button
                type="button"
                onClick={() => {
                  editBlog(blog);
                  setShowBlogModal(true);
                }}
              >
                <MdEdit/>
              </button>


              <button
                type="button"
                onClick={() => {

                  const confirmed = window.confirm(
                    "Are you sure you want to delete this blog?"
                  );

                  if (confirmed) {
                    removeBlog(blog._id);
                  }

                }}
              >
                <MdDeleteOutline/>
              </button>

            </div>

          </article>

        ))}

        {data.blogs.length === 0 && (
          <article>
            <div>
              <h3>No blog posts yet</h3>
              <p>
                Create your first blog post using the button above.
              </p>
            </div>
          </article>
        )}

      </div>

    </div>


    {/* =====================================================
        CREATE / EDIT BLOG MODAL
    ===================================================== */}

    {showBlogModal && (
      <div
        className="admin-history-overlay"
        onClick={() => {
          setShowBlogModal(false);
          setEditingBlogId("");
          setBlogForm(initialBlogForm);
        }}
      >

        <div
          className="admin-history-panel admin-user-modal"
          onClick={(event) => event.stopPropagation()}
        >

          {/* =================================================
              MODAL HEADER
          ================================================= */}

          <div className="admin-history-header">

            <div>

              <h2>
                {editingBlogId
                  ? "Edit blog post"
                  : "Create blog post"}
              </h2>

              <p>
                {editingBlogId
                  ? "Update the blog post details."
                  : "Create a new blog post."}
              </p>

            </div>


            <button
              type="button"
              className="admin-history-close"
              onClick={() => {
                setShowBlogModal(false);
                setEditingBlogId("");
                setBlogForm(initialBlogForm);
              }}
              aria-label="Close blog modal"
            >
              ×
            </button>

          </div>


          {/* =================================================
              BLOG FORM
          ================================================= */}

          <form
            className="admin-blog-form"
            onSubmit={async (event) => {
              await submitBlog(event);
              setShowBlogModal(false);
            }}
          >

            <label>
              Title{" "}
              <span className="admin-required">*</span>

              <input
                name="title"
                value={blogForm.title}
                onChange={updateBlogField}
                required
              />
            </label>


            <label>
              Category{" "}
              <span className="admin-required">*</span>

              <input
                name="category"
                value={blogForm.category}
                onChange={updateBlogField}
                required
              />
            </label>


            <label>
              Excerpt{" "}
              <span className="admin-required">*</span>

              <textarea
                name="excerpt"
                value={blogForm.excerpt}
                onChange={updateBlogField}
                required
                rows="3"
              />
            </label>


            <label>
              Content{" "}
              <span className="admin-required">*</span>

              <textarea
                name="content"
                value={blogForm.content}
                onChange={updateBlogField}
                required
                rows="10"
                placeholder={
                  "Use headings and lists, for example:\n\n## Main heading\nParagraph text here.\n\n### Subheading\n- Bullet point\n- Bullet point\n\n1. Numbered step\n2. Numbered step"
                }
              />

              <small className="admin-field-note">
                Supported formatting: ## section heading, ### subheading, - bullet
                list, and 1. numbered list. Keep headings and list items on their own
                lines.
              </small>
            </label>


            <div className="admin-form-row">

              <label>
                Author{" "}
                <span className="admin-required">*</span>

                <input
                  name="author"
                  value={blogForm.author}
                  onChange={updateBlogField}
                  required
                />
              </label>


              <label>
                Read time{" "}
                <span className="admin-required">*</span>

                <input
                  name="readTime"
                  value={blogForm.readTime}
                  onChange={updateBlogField}
                  required
                />
              </label>

            </div>


            <label>
              Cover image URL{" "}
              <span className="admin-required">*</span>

              <input
                name="coverImage"
                value={blogForm.coverImage}
                onChange={updateBlogField}
                required
              />
            </label>


            <label>
              Status{" "}
              <span className="admin-required">*</span>

              <select
                name="status"
                value={blogForm.status}
                onChange={updateBlogField}
                required
              >
                <option value="published">
                  published
                </option>

                <option value="draft">
                  draft
                </option>
              </select>
            </label>


            {/* =================================================
                ACTIONS
            ================================================= */}

            <div className="admin-login-actions">

              <button
                type="button"
                onClick={() => {
                  cancelBlogEdit();
                  setShowBlogModal(false);
                }}
              >
                Cancel
              </button>


              <button type="submit">
                {editingBlogId
                  ? "Update Blog"
                  : "Create Blog"}
              </button>

            </div>

          </form>

        </div>

      </div>
    )}

  </div>
)}
        
{activeTab === "jobs" && (
  <div className="admin-blog-grid">

    {/* JOB PAGE HEADER - OUTSIDE CARD */}
    <div className="admin-users-header">
      <div>
        <h2>Job posts</h2>
        <p>Manage your job openings and career opportunities.</p>
      </div>

      <div className="admin-users-header-actions">
        <button
          type="button"
          className="admin-user-header-button primary"
          onClick={() => {
            setEditingJobId("");
            setJobForm(initialJobForm);
            setShowJobModal(true);
          }}
        >
          + Post a Job
        </button>
      </div>
    </div>


    {/* JOB LIST CARD */}
    <div className="admin-panel admin-user-list-panel">

      <div className="admin-blog-list admin-user-list">

        {data.jobs.map((job) => (
          <article key={job._id}>

            <div>
              <Pill
                tone={job.status === "open" ? "success" : "default"}
              >
                {job.status}
              </Pill>

              <h3>
                {job.jobId} · {job.title}
              </h3>

              <p>
                {job.department} · {job.location} · {job.type}
              </p>
            </div>

            <div className="admin-row-actions">

              <button
                type="button"
                onClick={() => {
                  editJob(job);
                  setShowJobModal(true);
                }}
              >
                <MdEdit/>
              </button>

              <button
                type="button"
                onClick={() => removeJob(job._id)}
              >
                <MdDeleteOutline/>
              </button>

            </div>

          </article>
        ))}

        {data.jobs.length === 0 && (
          <article>
            <div>
              <h3>No job posts yet</h3>
              <p>
                Post your first job opening using the button above.
              </p>
            </div>
          </article>
        )}

      </div>
    </div>



    {/* JOB MODAL */}
    {showJobModal && (
      <div
        className="admin-history-overlay"
        onClick={() => {
          setShowJobModal(false);
          setEditingJobId("");
          setJobForm(initialJobForm);
        }}
      >
        <div
          className="admin-history-panel admin-user-modal"
          onClick={(event) => event.stopPropagation()}
        >

          <div className="admin-history-header">

            <div>
              <h2>
                {editingJobId
                  ? "Edit job post"
                  : "Post a new job"}
              </h2>

              <p>
                {editingJobId
                  ? "Update the job posting details."
                  : "Create a new job opening."}
              </p>
            </div>

            <button
              type="button"
              className="admin-history-close"
              onClick={() => {
                setShowJobModal(false);
                setEditingJobId("");
                setJobForm(initialJobForm);
              }}
              aria-label="Close job modal"
            >
              ×
            </button>

          </div>

         {/* JOB FORM */} <form className="admin-blog-form" onSubmit={async (event) => { await submitJob(event); setShowJobModal(false); }} > <div className="admin-form-row"> <label> Job ID <input value={ editingJobId ? jobForm.jobId : "Auto-generated (INX-00001)" } readOnly /> </label> <label> Role title <input name="title" value={jobForm.title} onChange={updateJobField} required /> </label> </div> <div className="admin-form-row"> <label> Department <input name="department" value={jobForm.department} onChange={updateJobField} required /> </label> <label> Employment type <select name="type" value={jobForm.type} onChange={updateJobField} > <option>Full-time</option> <option>Part-time</option> <option>Internship</option> <option>Contract</option> </select> </label> </div> <div className="admin-form-row"> <label> Location <input name="location" value={jobForm.location} onChange={updateJobField} required /> </label> <label> Experience <input name="experience" value={jobForm.experience} onChange={updateJobField} required /> </label> </div> <label> Short summary <textarea name="summary" value={jobForm.summary} onChange={updateJobField} rows="2" required /> </label> <label> Job description <textarea name="description" value={jobForm.description} onChange={updateJobField} rows="4" required /> </label> <label> Responsibilities{" "} <small>(one per line)</small> <textarea name="responsibilities" value={jobForm.responsibilities} onChange={updateJobField} rows="4" /> </label> <label> Requirements{" "} <small>(one per line)</small> <textarea name="requirements" value={jobForm.requirements} onChange={updateJobField} rows="4" /> </label> <label> Status <select name="status" value={jobForm.status} onChange={updateJobField} > <option value="open"> Open </option> <option value="draft"> Draft </option> <option value="closed"> Closed </option> </select> </label> {/* ACTIONS */} <div className="admin-login-actions"> <button type="button" onClick={() => { setShowJobModal(false); setEditingJobId(""); setJobForm(initialJobForm); }} > Cancel </button> <button type="submit"> {editingJobId ? "Update Job" : "Post Job"} </button> </div> </form>

        </div>
      </div>
    )}

  </div>
)}


        {activeTab === "applications" && (
          <div className="admin-panel"><div className="admin-panel-title-row"><h2>Job candidates</h2></div><form className="admin-registration-toolbar admin-candidate-toolbar" onSubmit={applyRegistrationSearch}><label>Search<input placeholder="Name, Email, Mobile, Role..." type="search" value={candidateFilters.search} onChange={(event) => updateCandidateFilter("search", event.target.value)} /></label><label>Job ID<input placeholder="INX-00001" value={candidateFilters.jobId} onChange={(event) => updateCandidateFilter("jobId", event.target.value)} /></label><label>Status<select value={candidateFilters.status} onChange={(event) => updateCandidateFilter("status", event.target.value)}><option value="">All statuses</option>{applicationStatuses.map((item) => <option key={item}>{item}</option>)}</select></label><button type="submit">Apply</button><span>{data.pagination.applications.total || 0} matching candidates</span></form><div className="admin-candidate-list">{data.applications.map((application) => <article className={`admin-candidate-card ${expandedCandidates.has(application._id) ? "is-expanded" : ""}`} key={application._id}><div className="admin-candidate-heading"><div><Pill tone={application.status === "Selected" ? "success" : application.status === "Rejected" ? "error" : "default"}>{application.status}</Pill><h3>{application.name}</h3><p>{application.jobTitle} <strong>· {application.jobId}</strong></p></div><div className="candidate-card-actions"><label>Candidate status<select aria-label={`Update ${application.name} status`} value={application.status} onChange={(event) => updateCandidateStatus(application._id, event.target.value)}>{applicationStatuses.map((item) => <option key={item}>{item}</option>)}</select></label><button className="candidate-expand-button" type="button" onClick={() => toggleCandidate(application._id)}>{expandedCandidates.has(application._id) ? "Collapse" : "View details"}</button></div></div>{expandedCandidates.has(application._id) && <dl className="admin-candidate-details"><div><dt>Email</dt><dd><a href={`mailto:${application.email}`}>{application.email}</a></dd></div><div><dt>Mobile number</dt><dd><a href={`tel:${application.phone}`}>{application.phone}</a></dd></div><div><dt>Experience</dt><dd>{application.experience || "Not provided"}</dd></div><div><dt>Passing year</dt><dd>{application.passingYear || "Not provided"}</dd></div><div><dt>Applied on</dt><dd>{formatDate(application.createdAt)}</dd></div><div><dt>Resume</dt><dd>{application.resumeData ? <a href={application.resumeData} download={application.resumeName}>Download {application.resumeName}</a> : "Not uploaded"}</dd></div><div className="wide"><dt>Address</dt><dd>{application.address || "Not provided"}</dd></div><div className="wide"><dt>Cover letter</dt><dd className={expandedCoverLetters.has(application._id) ? "cover-letter-expanded" : "cover-letter-preview"}>{application.coverLetter || "Not provided"}</dd>{application.coverLetter && application.coverLetter.length > 180 && <button className="cover-letter-toggle" type="button" onClick={() => toggleCoverLetter(application._id)}>{expandedCoverLetters.has(application._id) ? "Show less" : "Read full letter"}</button>}</div></dl>}</article>)}{data.applications.length === 0 && <p>No applications yet.</p>}</div><RegistrationPager meta={data.pagination.applications} onPageChange={changeCandidatePage} /></div>
        )}

        {activeTab === "testimonials" && (
          <div className="admin-panel">
            <h2>Testimonial approvals</h2>
            <div className="admin-blog-list">
              {data.testimonials.map((testimonial) => (
                <article key={testimonial._id}>
                  <div>
                    <Pill tone={testimonial.status === "approved" ? "success" : testimonial.status === "rejected" ? "error" : "default"}>
                      {testimonial.status}
                    </Pill>
                    <h3>{testimonial.name}</h3>
                    <p>"{testimonial.quote}"</p>
                    <span>
                      {testimonial.role} - {testimonial.email || "No email"} - {testimonial.rating || 5}.0 rating - {formatDate(testimonial.createdAt)}
                    </span>
                  </div>
                  <div className="admin-row-actions">
                    <select
  value={testimonial.status}
  onChange={(event) =>
    updateReviewStatus(testimonial._id, event.target.value)
  }
>
  {testimonialStatuses.map((item) => (
    <option key={item} value={item}>
      {item.charAt(0).toUpperCase() + item.slice(1)}
    </option>
  ))}
</select>
                   <button
  type="button"
  onClick={() => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this testimonial?"
    );

    if (confirmed) {
      removeTestimonial(testimonial._id);
    }
  }}
>
  <MdDeleteOutline/>
</button>
                  </div>
                </article>
              ))}
              {data.testimonials.length === 0 && (
                <article>
                  <div>
                    <h3>No testimonials yet</h3>
                    <p>Submitted reviews will appear here for approval.</p>
                  </div>
                </article>
              )}
            </div>
          </div>
        )}
   {activeTab === "users" && (
          <div className="admin-blog-grid">
            
   <div className="admin-users-header">
    <div>
      <h2>Users & Access</h2>
      <p>Manage your account password and team members.</p>
      </div>

      <div className="admin-users-header-actions">
       <button
      type="button"
      className="admin-user-header-button"
      onClick={() => setShowPasswordModal(true)}
    >
      Change Password
    </button>

    {canManageUsers && (
      <button
        type="button"
        className="admin-user-header-button primary"
        onClick={() => setShowAddUserModal(true)}
      >
        + Add Team Member
      </button>
    )}
  </div>
</div>


         {loginHistoryUser && loginHistoryReturnTab === "users" && (
  <div
    className="admin-history-overlay"
    onClick={closeLoginHistory}
  >
    <div
      className="admin-history-panel"
      onClick={(event) => event.stopPropagation()}
    >

      {/* HEADER */}
      <div className="admin-history-header">
        <div>
          <h2>Login History</h2>

          <p>{loginHistoryUser.name}</p>

          <small>{loginHistoryUser.email}</small>
        </div>

        <button
          type="button"
          className="admin-history-close"
          onClick={closeLoginHistory}
          aria-label="Close history"
        >
          ×
        </button>
      </div>

      {/* SUBTITLE */}
      <div className="admin-history-subtitle">
        Activity from the last 7 days
      </div>

      {/* ONLY THIS AREA SCROLLS */}
      {loginHistoryLoading ? (
        <div className="admin-history-empty">
          <div className="admin-history-spinner" />
          <strong>Loading history...</strong>
        </div>
      ) : loginHistory.length === 0 ? (
        <div className="admin-history-empty">
          <div className="admin-history-empty-icon">
            🕘
          </div>

          <strong>No activity found</strong>

          <span>
            No login/logout activity in the last 7 days.
          </span>
        </div>
      ) : (
        <div className="admin-history-list">
          {loginHistory.map((item) => (
            <div
              key={item._id}
              className="admin-history-item"
            >
              <div
                className={`admin-history-icon ${
                  item.action === "login"
                    ? "login"
                    : "logout"
                }`}
              >
                {item.action === "login" ? "↗" : "↙"}
              </div>

              <div className="admin-history-content">
                <strong>
                  {item.action === "login"
                    ? "Logged in"
                    : "Logged out"}
                </strong>

                <span>
                  {formatLoginHistoryDateTime(item.createdAt)}

                  {/* Show active duration beside logout time */}
        {item.action === "logout" && item.duration && (
          <span className="admin-history-duration">
            · Active for {item.duration}
          </span>
        )}
                </span>
              </div>

              <span
                className={`admin-history-status ${
                  item.action === "login"
                    ? "login"
                    : "logout"
                }`}
              >
                {item.action === "login"
                  ? "Login"
                  : "Logout"}
              </span>
            </div>
          ))}
        </div>
      )}

    </div>
  </div>
)}






{showPasswordModal && (
  <div
    className="admin-history-overlay"
    onClick={() => setShowPasswordModal(false)}
  >
    <div
      className="admin-history-panel admin-user-modal"
      onClick={(event) => event.stopPropagation()}
    >
<div className="admin-history-header">
  <div>
    

    <h2>Change my password</h2>

    <p>
      Keep your account secure by updating your password.
    </p>
  </div>

  <button
    type="button"
    className="admin-history-close"
    onClick={() => setShowPasswordModal(false)}
    aria-label="Close password modal"
  >
    ×
  </button>
</div>

      <form
        className="admin-blog-form"
        onSubmit={async (event) => {
          await submitPassword(event);
          setShowPasswordModal(false);
        }}
      >
        <label>
          Current password
         <div className="relative">
  <input
    autoComplete="current-password"
    name="currentPassword"
    type={visiblePasswords.userCurrent ? "text" : "password"}
    value={passwordForm.currentPassword}
    onChange={updatePasswordField}
    required
    className="w-full pr-10"
  />
  <button
    type="button"
    onClick={() => togglePasswordVisibility("userCurrent")}
   className="password-toggle-icon"
    aria-label="Toggle current password visibility"
  >
    {visiblePasswords.userCurrent ? <FiEyeOff /> : <FiEye />}
  </button>
</div>
        </label>

        <label>
          New password
         <div className="relative">
  <input
    name="password"
    autoComplete="new-password"
    type={visiblePasswords.userNew ? "text" : "password"}
    value={passwordForm.password}
    onChange={updatePasswordField}
    required
    placeholder="Minimum 8 characters"
    className="w-full pr-10"
  />
  <button
    type="button"
    onClick={() => togglePasswordVisibility("userNew")}
   className="password-toggle-icon"
    aria-label="Toggle new password visibility"
  >
    {visiblePasswords.userNew ? <FiEyeOff /> : <FiEye />}
  </button>
</div>
        </label>

        <label>
          Confirm new password
        <div className="relative">
  <input
    autoComplete="new-password"
    name="confirmPassword"
    type={visiblePasswords.userConfirm ? "text" : "password"}
    value={passwordForm.confirmPassword}
    onChange={updatePasswordField}
    required
    className="w-full pr-10"
  />
  <button
    type="button"
    onClick={() => togglePasswordVisibility("userConfirm")}
   className="password-toggle-icon"
    aria-label="Toggle confirm password visibility"
  >
    {visiblePasswords.userConfirm ? <FiEyeOff /> : <FiEye />}
  </button>
</div>
        </label>

        <div className="admin-login-actions">
          <button
            type="button"
            onClick={() => setShowPasswordModal(false)}
          >
            Cancel
          </button>

          <button type="submit">
            Update Password
          </button>
        </div>
      </form>
    </div>
  </div>
)}


            {canManageUsers ? (
              <>
               {showAddUserModal && (
  <div
    className="admin-history-overlay"
    onClick={() => {
      setShowAddUserModal(false);
      cancelUserEdit();
    }}
  >
    <div
      className="admin-history-panel admin-user-modal"
      onClick={(event) => event.stopPropagation()}
    >

      {/* MODAL HEADER */}
      <div className="admin-history-header">
        <div>
         

    <h2>
  {editingUserId ? "Edit team member" : "Add team member"}
</h2>

<p>
  {editingUserId
    ? "Update the team member account and access."
    : "Create a new team member account and assign access."}
</p>
        </div>

        <button
          type="button"
          className="admin-history-close"
          onClick={() => {
            setShowAddUserModal(false);
            cancelUserEdit();
          }}
          aria-label="Close add user modal"
        >
          ×
        </button>
      </div>

      {/* FORM */}
      <form
        className="admin-blog-form"
        onSubmit={async (event) => {
          await submitUser(event);
          setShowAddUserModal(false);
        }}
      >

        <label>
          Name

          <input
            name="name"
            value={userForm.name}
            onChange={updateUserField}
            required
            placeholder="Enter full name"
          />
        </label>

        <label>
          Email

          <input
            name="email"
            type="email"
            value={userForm.email}
            onChange={updateUserField}
            required
            placeholder="Enter email address"
          />
        </label>

        <label>
          Initial password

          <div className="relative">
  <input
    autoComplete="new-password"
    name="password"
    type={visiblePasswords.addUser ? "text" : "password"}
    value={userForm.password}
    onChange={updateUserField}
    required={!editingUserId}
    placeholder="Minimum 8 characters"
    className="w-full pr-10"
  />
  <button
    type="button"
    onClick={() => togglePasswordVisibility("addUser")}
   className="password-toggle-icon"
    aria-label="Toggle initial password visibility"
  >
    {visiblePasswords.addUser ? <FiEyeOff /> : <FiEye />}
  </button>
</div>
        </label>

        <div className="admin-form-row">

          <label>
            Role

            <select
              name="role"
              value={userForm.role}
              onChange={updateUserField}
            >
              <option value="admin">
                Admin
              </option>

              <option value="creator">
                Creator
              </option>

              <option value="lead">
                Lead
              </option>

              {(currentUserRole === "owner" ||
                userForm.role === "owner") && (
                <option value="owner">
                  Owner
                </option>
              )}
            </select>
          </label>

          <label>
            Status

            <select
              name="status"
              value={userForm.status}
              onChange={updateUserField}
            >
              <option value="active">
                Active
              </option>

              <option value="disabled">
                Disabled
              </option>
            </select>
          </label>

        </div>

        <div className="admin-owner-help">
          <strong>Account security</strong>

          <span>
            Passwords can only be changed by the signed-in user
            from the password form.
          </span>
        </div>

        {/* ACTIONS */}
        <div className="admin-login-actions">

          <button
            type="button"
            onClick={() => {
              setShowAddUserModal(false);
              cancelUserEdit();
            }}
          >
            Cancel
          </button>

         <button type="submit">
  {editingUserId ? "Update User" : "Add User"}
</button>

        </div>

      </form>
    </div>
  </div>
)}
                <div className="admin-panel admin-user-list-panel">
                  <h2>Team access</h2>
                  <div className="admin-blog-list admin-user-list">
                 {regularUsers.map((user) => (
                      <article key={user._id}>
                        <div>
                          <Pill tone={user.status === "active" ? "success" : "default"}>{user.status}</Pill>
                          <h3>{user.name}</h3>
                          <p>{user.email}</p>
                         <div className="admin-user-meta">
  <span>
    {user.role} - Last login: {formatDate(user.lastLoginAt)}
  </span>

  <button
    type="button"
    className="admin-history-button"
   onClick={() => openLoginHistory(user, "users")}
    title="View login history"
    aria-label={`View ${user.name}'s login history`}
  >
  <FaHistory />
  </button>
</div>

                        </div>
                        <div className="admin-row-actions">
                          <button type="button" onClick={() => editUser(user)}><MdEdit /></button>
                          {user.role === "owner" ? (
                            <span className="admin-protected-note">Protected owner</span>
                          ) : (
                           <button
  type="button"
  onClick={() => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.name}?`
    );

    if (confirmed) {
      removeUser(user._id);
    }
  }}
>
  <MdDeleteOutline />
</button>
                          )}
                        </div>
                      </article>
                    ))}
                   {regularUsers.length === 0 && (
                      <article>
                        <div>
                          <h3>No team members yet</h3>
                          <p>Add your first admin user from this form.</p>
                        </div>
                      </article>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="admin-panel admin-user-list-panel">
                <h2>Team access</h2>
                <div className="admin-blog-list admin-user-list">
                  <article>
                    <div>
                      <Pill tone="default">{currentUserRole}</Pill>
                      <h3>{data.currentUser?.name || "Team member"}</h3>
                      <p>{data.currentUser?.email || "Signed-in user"}</p>
                      <span>Owner and admin users can add or manage team access.</span>
                    </div>
                  </article>
                </div>
              </div>
            )}  
          </div>
        )}



        
{activeTab === "brand-registration" &&  (
  <div className="admin-blog-grid">
    <div className="admin-users-header">
      <div>
        
      </div>

      <div className="admin-users-header-actions">


  {!["admin", "owner"].includes(currentUserRole) && (
  <button
    type="button"
    className="admin-user-header-button"
    onClick={() => {
      setBrandPasswordForm({
        currentPassword: "",
        password: "",
        confirmPassword: "",
      });
      setShowBrandPasswordModal(true);
    }}
  >
    Change Password
  </button>
)}

      {canManageUsers && (
  <button
    type="button"
    className="admin-user-header-button primary"
    onClick={() => {
      setEditingBrandId("");
      setBrandForm({
        name: "",
        email: "",
        password: "",
        role: "brand",
        status: "active",
      });
      setShowBrandModal(true);
    }}
  >
    + Add Brand
  </button>
)}
      </div>
    </div>

    <div className="admin-panel admin-user-list-panel">
      <h2>Brand accounts ({brandUsers.length})</h2>

      <div className="admin-blog-list admin-user-list">
        {brandUsers.map((user) => (
          <article key={user._id}>
            <div>
              <Pill
                tone={
                  user.status === "active"
                    ? "success"
                    : "default"
                }
              >
                {user.status}
              </Pill>

              <h3>{user.name}</h3>
              <p>{user.email}</p>

              <div className="admin-user-meta">
                <span>
                  Brand - Last login:{" "}
                  {formatDate(user.lastLoginAt)}
                </span>

                <button
                  type="button"
                  className="admin-history-button"
                onClick={() => openLoginHistory(user, "brand-registration")}
                  title="View login history"
                  aria-label={`View ${user.name}'s login history`}
                >
                  <FaHistory />
                </button>
              </div>
            </div>

            <div className="admin-row-actions">
     
<button
  type="button"
  onClick={() => {
    setEditingBrandId(user._id);

    setBrandForm({
      name: user.name || "",
      email: user.email || "",
      password: "",
      role: "brand",
      status: user.status || "active",
    });

    setShowBrandModal(true);
  }}
>
  <MdEdit />
</button>


              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      `Delete brand account for ${user.name}?`
                    )
                  ) {
                    removeUser(user._id);
                  }
                }}
              >
                <MdDeleteOutline />
              </button>
            </div>
          </article>
        ))}

        {brandUsers.length === 0 && (
          <article>
            <div>
              <h3>No brand accounts yet</h3>
              <p>
                Add a brand account to manage it here.
              </p>
            </div>
          </article>
        )}
      </div>
    </div>
  </div>
)}



{activeTab === "campaign-links" && (
  <div className="admin-panel">
    <div className="admin-panel-title-row">
      <h2>All Campaign Links</h2>


    </div>

    {campaigns.length === 0 ? (
      <p>No campaigns saved yet.</p>
    ) : (
      <div className="space-y-4">
        {campaigns.map((campaign) => (
          <div
            key={campaign._id}
            className="rounded-lg border border-slate-200 p-4"
          >
            
<div className="flex items-start justify-between gap-3 font-bold">
  <h3>{campaign.name}</h3>


<button
  type="button"
  className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-500 hover:bg-red-100 "
  onClick={() => {
    if (
      window.confirm(
        `Delete campaign "${campaign.name}"?`
      )
    ) {
      removeCampaign(campaign._id);
    }
  }}
>
  <MdDeleteOutline size={18} />
</button>

</div>


            <p className="my-2 text-sm text-slate-600">
              {campaign.description || "No description"}
            </p>

            <p className="break-all text-sm text-teal-700">
              {campaign.link}
            </p>

            <button
              type="button"
              className="mt-3 rounded-lg bg-teal-700 px-4 py-2 text-sm text-white"
              onClick={async () => {
                try {
                  if (
                    navigator.clipboard &&
                    window.isSecureContext
                  ) {
                    await navigator.clipboard.writeText(
                      campaign.link
                    );
                  } else {
                    const textArea =
                      document.createElement("textarea");

                    textArea.value = campaign.link;
                    textArea.style.position = "fixed";
                    textArea.style.left = "-9999px";

                    document.body.appendChild(textArea);
                    textArea.select();

                    const copied =
                      document.execCommand("copy");

                    document.body.removeChild(textArea);

                    if (!copied) {
                      throw new Error("Copy failed");
                    }
                  }

                  alert("Campaign link copied successfully!");
                } catch (error) {
                  console.error("Copy link error:", error);

                  alert(
                    "Unable to copy the link. Please copy it manually:\n" +
                      campaign.link
                  );
                }
              }}
            >
              Copy Link
            </button>
          </div>
        ))}
      </div>
    )}
  </div>
)}







 {loginHistoryUser && loginHistoryReturnTab === "brand-registration" && (
  <div
    className="admin-history-overlay"
    onClick={closeLoginHistory}
  >
    <div
      className="admin-history-panel"
      onClick={(event) => event.stopPropagation()}
    >

      {/* HEADER */}
      <div className="admin-history-header">
        <div>
          <h2>Login History</h2>

          <p>{loginHistoryUser.name}</p>

          <small>{loginHistoryUser.email}</small>
        </div>

        <button
          type="button"
          className="admin-history-close"
          onClick={closeLoginHistory}
          aria-label="Close history"
        >
          ×
        </button>
      </div>

      {/* SUBTITLE */}
      <div className="admin-history-subtitle">
        Activity from the last 7 days
      </div>

      {/* ONLY THIS AREA SCROLLS */}
      {loginHistoryLoading ? (
        <div className="admin-history-empty">
          <div className="admin-history-spinner" />
          <strong>Loading history...</strong>
        </div>
      ) : loginHistory.length === 0 ? (
        <div className="admin-history-empty">
          <div className="admin-history-empty-icon">
            🕘
          </div>

          <strong>No activity found</strong>

          <span>
            No login/logout activity in the last 7 days.
          </span>
        </div>
      ) : (
        <div className="admin-history-list">
          {loginHistory.map((item) => (
            <div
              key={item._id}
              className="admin-history-item"
            >
              <div
                className={`admin-history-icon ${
                  item.action === "login"
                    ? "login"
                    : "logout"
                }`}
              >
                {item.action === "login" ? "↗" : "↙"}
              </div>

              <div className="admin-history-content">
                <strong>
                  {item.action === "login"
                    ? "Logged in"
                    : "Logged out"}
                </strong>

                <span>
                  {formatLoginHistoryDateTime(item.createdAt)}

                  {/* Show active duration beside logout time */}
        {item.action === "logout" && item.duration && (
          <span className="admin-history-duration">
            · Active for {item.duration}
          </span>
        )}
                </span>
              </div>

              <span
                className={`admin-history-status ${
                  item.action === "login"
                    ? "login"
                    : "logout"
                }`}
              >
                {item.action === "login"
                  ? "Login"
                  : "Logout"}
              </span>
            </div>
          ))}
        </div>
      )}

    </div>
  </div>
)}

{showQCRemarkModal && pendingQCUpdate && (
  <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
      <h2 className="text-lg font-bold text-slate-800 mb-4">
        QC Remark
      </h2>

      <p className="text-sm text-slate-600 mb-3">
        Selected status:{" "}
        <strong>{pendingQCUpdate.status}</strong>
      </p>

      <label className="block text-sm font-semibold text-slate-700 mb-2">
        Reason for selecting this status *
      </label>

      <textarea
        value={qcRemark}
        onChange={(event) => setQcRemark(event.target.value)}
        placeholder="Write the reason here..."
        rows={4}
        className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:ring-2 focus:ring-emerald-100"
      />

      <div className="flex justify-end gap-3 mt-4">
        <button
          type="button"
          disabled={qcSaving}
          onClick={() => {
            setShowQCRemarkModal(false);
            setPendingQCUpdate(null);
            setQcRemark("");
          }}
          className="px-4 py-2 rounded-lg border border-slate-300 text-sm"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={qcSaving || !qcRemark.trim()}
          onClick={handleSaveQCRemark}
          className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold disabled:opacity-50"
        >
          {qcSaving ? "Saving..." : "Save Remark"}
        </button>
      </div>
    </div>
  </div>
)}




{showBrandPasswordModal &&
 
    <div
      className="admin-history-overlay"
      onClick={() => setShowBrandPasswordModal(false)}
    >
      <div
        className="admin-history-panel admin-user-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="admin-history-header">
          <div>
            <h2>Change Brand Password</h2>
            <p>Update your brand account password securely.</p>
          </div>

          <button
            type="button"
            className="admin-history-close"
            onClick={() => setShowBrandPasswordModal(false)}
            aria-label="Close brand password modal"
          >
            ×
          </button>
        </div>

        <form
          className="admin-blog-form"
          onSubmit={submitBrandPassword}
        >
          <label>
            Current password
            <div className="relative">
  <input
    type={visiblePasswords.brandCurrent ? "text" : "password"}
    autoComplete="current-password"
    value={brandPasswordForm.currentPassword}
    onChange={(event) =>
      setBrandPasswordForm((previous) => ({
        ...previous,
        currentPassword: event.target.value,
      }))
    }
    required
    className="w-full pr-10"
  />
  <button
    type="button"
    onClick={() => togglePasswordVisibility("brandCurrent")}
   className="password-toggle-icon"
    aria-label="Toggle current brand password visibility"
  >
    {visiblePasswords.brandCurrent ? <FiEyeOff /> : <FiEye />}
  </button>
</div>
          </label>

          <label>
            New password
           <div className="relative">
  <input
    type={visiblePasswords.brandNew ? "text" : "password"}
    autoComplete="new-password"
    value={brandPasswordForm.password}
    onChange={(event) =>
      setBrandPasswordForm((previous) => ({
        ...previous,
        password: event.target.value,
      }))
    }
    minLength={8}
    placeholder="Minimum 8 characters"
    required
    className="w-full pr-10"
  />
  <button
    type="button"
    onClick={() => togglePasswordVisibility("brandNew")}
   className="password-toggle-icon"
    aria-label="Toggle new brand password visibility"
  >
    {visiblePasswords.brandNew ? <FiEyeOff /> : <FiEye />}
  </button>
</div>
          </label>

          <label>
            Confirm new password
           <div className="relative">
  <input
    type={visiblePasswords.brandConfirm ? "text" : "password"}
    autoComplete="new-password"
    value={brandPasswordForm.confirmPassword}
    onChange={(event) =>
      setBrandPasswordForm((previous) => ({
        ...previous,
        confirmPassword: event.target.value,
      }))
    }
    minLength={8}
    required
    className="w-full pr-10"
  />
  <button
    type="button"
    onClick={() => togglePasswordVisibility("brandConfirm")}
   className="password-toggle-icon"
    aria-label="Toggle confirm brand password visibility"
  >
    {visiblePasswords.brandConfirm ? <FiEyeOff /> : <FiEye />}
  </button>
</div>
          </label>

          <div className="admin-login-actions">
            <button
              type="button"
              onClick={() => setShowBrandPasswordModal(false)}
            >
              Cancel
            </button>

            <button type="submit">
              Update Brand Password
            </button>
          </div>
        </form>
      </div>
    </div>
  }




    
{ showBrandModal && (
  <div
    className="admin-history-overlay"
    onClick={() => setShowBrandModal(false)}
  >
    <div
      className="admin-history-panel admin-user-modal"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="admin-history-header">
        <div>
          <h2>
            {editingBrandId ? "Edit Brand" : "Add Brand"}
          </h2>
          <p>
            {editingBrandId
              ? "Update the brand account details."
              : "Create a new brand account."}
          </p>
        </div>

        <button
          type="button"
          className="admin-history-close"
          onClick={() => setShowBrandModal(false)}
        >
          ×
        </button>
      </div>

      <form
        className="admin-blog-form"
        onSubmit={async (event) => {
          event.preventDefault();

          try {
            const payload = {
  ...brandForm,
  role: "brand",
};

if (editingBrandId) {
  if (!payload.password?.trim()) {
    delete payload.password;
  }

  await updateAdminUser(editingBrandId, payload);
} else {
  await createAdminUser(payload);
}

            setShowBrandModal(false);
            setEditingBrandId("");
            setBrandForm({
              name: "",
              email: "",
              password: "",
              role: "brand",
              status: "active",
            });

            await loadDashboard();
          } catch (error) {
            setStatus({
              type: "error",
              message: error.message,
            });
          }
        }}
      >
        <label>
          Name
          <input
            name="name"
            value={brandForm.name}
            onChange={(event) =>
              setBrandForm((prev) => ({
                ...prev,
                name: event.target.value,
              }))
            }
            required
          />
        </label>

        <label>
          Email
          <input
            name="email"
            type="email"
            value={brandForm.email}
            onChange={(event) =>
              setBrandForm((prev) => ({
                ...prev,
                email: event.target.value,
              }))
            }
            required
          />
        </label>

        
<label>
  {editingBrandId ? "Initial password" : "Initial password"}

  <div className="relative">
    <input
      name="password"
      type={visiblePasswords.addBrand ? "text" : "password"}
      value={brandForm.password}
      onChange={(event) =>
        setBrandForm((prev) => ({
          ...prev,
          password: event.target.value,
        }))
      }
      required={!editingBrandId}
      minLength={editingBrandId ? undefined : 8}
      placeholder={
        editingBrandId
          ? "Leave blank to keep current password"
          : "Enter initial password"
      }
      className="w-full pr-10"
    />

    <button
      type="button"
      onClick={() => togglePasswordVisibility("addBrand")}
      className="password-toggle-icon"
      aria-label="Toggle password visibility"
    >
      {visiblePasswords.addBrand ? <FiEyeOff /> : <FiEye />}
    </button>
  </div>
</label>

        <label>
          Status
          <select
            name="status"
            value={brandForm.status}
            onChange={(event) =>
              setBrandForm((prev) => ({
                ...prev,
                status: event.target.value,
              }))
            }
          >
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </select>
        </label>

        <div className="admin-login-actions">
          <button
            type="button"
            onClick={() => setShowBrandModal(false)}
          >
            Cancel
          </button>

          <button type="submit">
            {editingBrandId ? "Update Brand" : "Add Brand"}
          </button>
        </div>
      </form>
    </div>
  </div>
)}




      </section>
    </main>
  );
}





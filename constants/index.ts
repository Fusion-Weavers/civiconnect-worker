import { Ionicons } from "@expo/vector-icons";
import { ReportMainCategory } from "../types";

type Priority = "Low" | "Medium" | "High" | "Critical";

export const REPORT_CATEGORIES = {
  publicWorks: {
    label: "Public Works",
    icon: "construct-outline" as const,
    subcategories: {
      potholes: "Potholes",
      road_maintenance: "Road Maintenance",
      street_cleaning: "Street Cleaning",
      street_lighting: "Street Lighting",
      other: "Other",
    },
  },
  utilities: {
    label: "Utilities",
    icon: "water-outline" as const,
    subcategories: {
      water_leak: "Water Leak",
      sewer_backup: "Sewer Backup",
      power_outage: "Power Outage",
      gas_leak: "Gas Leak",
      other: "Other",
    },
  },
  parksAndRec: {
    label: "Parks & Recreation",
    icon: "leaf-outline" as const,
    subcategories: {
      playground_issue: "Playground Issue",
      park_maintenance: "Park Maintenance",
      tree_issue: "Tree Issue",
      trail_maintenance: "Trail Maintenance",
      other: "Other",
    },
  },
  publicSafety: {
    label: "Public Safety",
    icon: "shield-checkmark-outline" as const,
    subcategories: {
      graffiti: "Graffiti",
      abandoned_vehicle: "Abandoned Vehicle",
      noise_complaint: "Noise Complaint",
      illegal_parking: "Illegal Parking",
      other: "Other",
    },
  },
  codeEnforcement: {
    label: "Code Enforcement",
    icon: "document-text-outline" as const,
    subcategories: {
      zoning_violation: "Zoning Violation",
      property_maintenance: "Property Maintenance",
      unpermitted_construction: "Unpermitted Construction",
      signage_violation: "Signage Violation",
      other: "Other",
    },
  },
  other: {
    label: "Other",
    icon: "help-circle-outline" as const,
    subcategories: {
      general_feedback: "General Feedback",
      service_request: "New Service Request",
      information_request: "Information Request",
      website_issue: "Website/App Issue",
      other: "Other",
    },
  },
} as const;

export const PRIORITY_LEVELS: Record<
  Priority,
  {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    description: string;
  }
> = {
  Low: {
    label: "Low",
    icon: "chevron-down-circle-outline",
    color: "#22c55e",
    description: "Minor issues, not time-sensitive.",
  },
  Medium: {
    label: "Medium",
    icon: "chevron-down-circle-outline",
    color: "#eab308",
    description: "Standard issues that need attention.",
  },
  High: {
    label: "High",
    icon: "chevron-up-circle-outline",
    color: "#f97316",
    description: "Requires prompt attention.",
  },
  Critical: {
    label: "Critical",
    icon: "alert-circle-outline",
    color: "#dc2626",
    description: "Urgent safety hazards.",
  },
};

type QuickTemplate = {
  title: string;
  description: string;
  category: {
    main: ReportMainCategory;
    sub: string;
  };
  priority: Priority;
};

export const QUICK_TEMPLATES: Record<string, QuickTemplate> = {
  pothole: {
    title: "Pothole",
    description: "There is a large pothole at this location.",
    category: { main: "publicWorks", sub: "potholes" },
    priority: "Medium",
  },
  streetlight: {
    title: "Street Light Out",
    description: "The street light is not working.",
    category: { main: "publicWorks", sub: "street_lighting" },
    priority: "Low",
  },
  graffiti: {
    title: "Graffiti",
    description: "Graffiti found on a public wall.",
    category: { main: "publicSafety", sub: "graffiti" },
    priority: "Medium",
  },
  waterLeak: {
    title: "Water Leak",
    description: "There is a water leak at this location.",
    category: { main: "utilities", sub: "water_leak" },
    priority: "High",
  },
};
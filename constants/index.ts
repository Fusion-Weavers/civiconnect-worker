import { Ionicons } from "@expo/vector-icons";
import { ReportMainCategory } from "../types";

type Priority = "Low" | "Medium" | "High" | "Critical";

export const REPORT_CATEGORIES = {
  publicWorks: {
    translationKey: "category_publicWorks",
    icon: "construct-outline" as const,
    subcategories: {
      potholes: "subcategory_potholes",
      road_maintenance: "subcategory_road_maintenance",
      street_cleaning: "subcategory_street_cleaning",
      street_lighting: "subcategory_street_lighting",
      other: "subcategory_publicWorks_other",
    },
  },
  utilities: {
    translationKey: "category_utilities",
    icon: "water-outline" as const,
    subcategories: {
      water_leak: "subcategory_water_leak",
      sewer_backup: "subcategory_sewer_backup",
      power_outage: "subcategory_power_outage",
      gas_leak: "subcategory_gas_leak",
      other: "subcategory_utilities_other",
    },
  },
  parksAndRec: {
    translationKey: "category_parksAndRec",
    icon: "leaf-outline" as const,
    subcategories: {
      playground_issue: "subcategory_playground_issue",
      park_maintenance: "subcategory_park_maintenance",
      tree_issue: "subcategory_tree_issue",
      trail_maintenance: "subcategory_trail_maintenance",
      other: "subcategory_parksAndRec_other",
    },
  },
  publicSafety: {
    translationKey: "category_publicSafety",
    icon: "shield-checkmark-outline" as const,
    subcategories: {
      graffiti: "subcategory_graffiti",
      abandoned_vehicle: "subcategory_abandoned_vehicle",
      noise_complaint: "subcategory_noise_complaint",
      illegal_parking: "subcategory_illegal_parking",
      other: "subcategory_publicSafety_other",
    },
  },
  codeEnforcement: {
    translationKey: "category_codeEnforcement",
    icon: "document-text-outline" as const,
    subcategories: {
      zoning_violation: "subcategory_zoning_violation",
      property_maintenance: "subcategory_property_maintenance",
      unpermitted_construction: "subcategory_unpermitted_construction",
      signage_violation: "subcategory_signage_violation",
      other: "subcategory_codeEnforcement_other",
    },
  },
  other: {
    translationKey: "category_other",
    icon: "help-circle-outline" as const,
    subcategories: {
      general_feedback: "subcategory_general_feedback",
      service_request: "subcategory_service_request",
      information_request: "subcategory_information_request",
      website_issue: "subcategory_website_issue",
      other: "subcategory_other_other",
    },
  },
} as const;

export const PRIORITY_LEVELS: Record<
  Priority,
  {
    translationKey: string;
    descriptionKey: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
  }
> = {
  Low: {
    translationKey: "priority_Low_label",
    descriptionKey: "priority_Low_desc",
    icon: "chevron-down-circle-outline",
    color: "#22c55e",
  },
  Medium: {
    translationKey: "priority_Medium_label",
    descriptionKey: "priority_Medium_desc",
    icon: "remove-circle-outline",
    color: "#eab308",
  },
  High: {
    translationKey: "priority_High_label",
    descriptionKey: "priority_High_desc",
    icon: "chevron-up-circle-outline",
    color: "#f97316",
  },
  Critical: {
    translationKey: "priority_Critical_label",
    descriptionKey: "priority_Critical_desc",
    icon: "alert-circle-outline",
    color: "#dc2626",
  },
};

type QuickTemplate = {
  translationKey: {
    title: string;
    description: string;
  };
  category: {
    main: ReportMainCategory;
    sub: string;
  };
  priority: Priority;
};

export const QUICK_TEMPLATES: Record<string, QuickTemplate> = {
  pothole: {
    translationKey: {
      title: "template_pothole_title",
      description: "template_pothole_desc",
    },
    category: { main: "publicWorks", sub: "potholes" },
    priority: "Medium",
  },
  streetlight: {
    translationKey: {
      title: "template_streetlight_title",
      description: "template_streetlight_desc",
    },
    category: { main: "publicWorks", sub: "street_lighting" },
    priority: "Low",
  },
  graffiti: {
    translationKey: {
      title: "template_graffiti_title",
      description: "template_graffiti_desc",
    },
    category: { main: "publicSafety", sub: "graffiti" },
    priority: "Medium",
  },
  waterLeak: {
    translationKey: {
      title: "template_waterLeak_title",
      description: "template_waterLeak_desc",
    },
    category: { main: "utilities", sub: "water_leak" },
    priority: "High",
  },
};
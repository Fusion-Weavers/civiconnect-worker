import i18next from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      // =================================================================
      // 1. Global & Navigation
      // =================================================================
      ok: "OK",
      cancel: "Cancel",
      close: "Close",
      save: "Save",
      back: "Back",
      next: "Next",
      submit: "Submit",
      confirm: "Confirm",
      error: "Error",
      upload: "Upload",
      clear: "Clear",

      // =================================================================
      // 2. Auth Screens (Login, Register)
      // =================================================================
      signIn: "Sign In",
      signUpLink: "Sign Up",
      loginWelcome: "Welcome Back",
      loginSubtext: "Sign in to continue",
      emailLabel: "Email",
      emailPlaceholder: "you@example.com",
      passwordLabel: "Password",
      passwordPlaceholder: "••••••••",
      signingIn: "Signing In...",
      noAccountPrompt: "Don't have an account? ",
      continueAsGuest: "Continue as Guest",
      registerTitle: "Create Account",
      registerSubtext: "Let's get you started",
      fullNameLabel: "Full Name",
      fullNamePlaceholder: "Enter your full name",
      emailAddressLabel: "Email Address",
      phoneNumberLabel: "Phone Number",
      phonePlaceholder: "Enter your phone number",
      createPasswordPlaceholder: "Create a password",
      confirmPasswordLabel: "Confirm Password",
      confirmPasswordPlaceholder: "Confirm your password",
      privacyPreferences: "Privacy Preferences",
      pushNotifications: "Push Notifications",
      pushNotificationsDesc: "Receive updates about your reports",
      creatingAccount: "Creating Account...",
      createAccount: "Create Account",
      alreadyHaveAccount: "Already have an account? ",

      // Worker-specific auth translations
      workerLoginWelcome: "Welcome Back, Worker",
      workerLoginSubtext: "Sign in to access your assigned tasks",
      workerLoginHelp: "Contact your administrator if you need assistance",
      contactAdminTitle: "Contact Administrator",
      contactAdminMessage: "Please contact your system administrator for account assistance.",
      alertOK: "OK",
      phoneLabel: "Phone Number",
      namePlaceholder: "Enter your full name",
      registerButton: "Register as Worker",
      registering: "Registering...",

      // =================================================================
      // 3. Main Tabs (Home, Reports, Notifications, Profile)
      // =================================================================
      // Dashboard (Worker)
      dashboardWelcomeUser: "Welcome back, {{name}}!",
      dashboardAppName: "Worker Dashboard",
      dashboardSubtitle: "Manage your assigned tasks and track your performance.",
      dashboardCheckingLocation: "Checking location access...",
      dashboardLocationError: "Location error: {{error}}",
      dashboardQuickActions: "Quick Actions",
      dashboardViewAssignedTasks: "View Assigned Tasks",
      dashboardActiveTasks: "Active Tasks",
      dashboardMyTasks: "My Tasks",
      dashboardPerformanceSummary: "Performance Summary",
      dashboardTasksCompleted: "Tasks Completed",
      dashboardTasksActive: "Active Tasks",
      dashboardTasksPending: "Pending Tasks",
      dashboardJoinAsWorker: "Join as Worker",
      dashboardJoinAsWorkerSubtext:
        "Sign in or create a worker account to access your assigned tasks and track your performance.",
      dashboardSignInOrRegister: "Sign In or Register",
      // Reports
      reportsTitle: "My Reports",
      reportsLoading: "Loading reports...",
      reportsNoReportsFound: "No Reports Found",
      reportsNoReportsForFilter:
        'There are no reports matching the "{{filter}}" filter.',
      reportsSignInRequiredTitle: "Sign In Required",
      reportsSignInRequiredBody:
        "Please sign in to view and manage your reports.",
      reportsMockTitle: "Welcome! Ready to make a difference?",
      reportsMockAddress: "Tap the + button to submit your first report.",
      reportsButtonMarkAsSolved: "Mark as Solved",
      reportsButtonDelete: "Delete",
      // Notifications
      notificationsTitle: "Notifications",
      notificationsSubtitle: "Stay updated on reports and alerts",
      notificationUpdateOnReport: "Update on Report #{{reportId}}",
      noNotifications: "No notifications yet.",
      // Profile
      profileTitle: "Profile",
      profileSubtitle: "Manage your account and preferences",
      yourImpact: "Your Impact",
      reports: "Reports",
      resolved: "Resolved",
      pending: "Pending",
      badges: "Badges",
      notifications: "Notifications",
      language: "Language",
      aboutUs: "About Us",
      helpSupport: "Help & Support",
      privacyPolicy: "Privacy Policy",
      signOut: "Sign Out",

      // =================================================================
      // 4. Report Creation Flow (Create, Camera, Audio)
      // =================================================================
      createReportTitle: "Create Report",
      createReportStep: "Step {{step}}",
      takePhoto: "Take Photo",
      submittingReport: "Submitting Report...",
      // Step 1
      step1_quickTemplates: "Quick Templates",
      step1_mainCategoryTitle: "What is the issue about? *",
      step1_subCategoryTitle: "Can you be more specific? *",
      step1_urgencyTitle: "How urgent is this?",
      // Step 2
      step2_issueTitle: "Issue Title *",
      step2_titlePlaceholder: "e.g., Large Pothole on Main Street",
      step2_titleHint: "Min 5 characters",
      step2_descTitle: "Detailed Description *",
      step2_descPlaceholder: "Provide all relevant details about the issue...",
      step2_descHint: "Min 10 characters",
      step2_audioTitle: "Or Record Audio Description",
      // Step 3
      step3_title: "Add Photos *",
      step3_subtext:
        "A picture is worth a thousand words. Add photos to help us understand the issue.",
      // Step 4
      step4_title: "Confirm Issue Location",
      step4_subtext: "Pinpoint the location on a map to ensure we can find it.",
      step4_buttonUpdate: "Update Location",
      step4_buttonSelect: "Select on Map",
      step4_locationAdded: "Location Added",
      // Step 5
      step5_title: "Final Review",
      step5_subtext:
        "Please review the details below before submitting your report.",
      step5_cardDetails: "Report Details",
      step5_cardDesc: "Description",
      step5_cardPhotos: "Attached Photos",
      step5_cardLocation: "Location",
      step5_rowTitle: "Title",
      step5_rowCategory: "Category",
      step5_rowPriority: "Priority",
      step5_rowAddress: "Address",
      step5_rowCoords: "Coordinates",
      step5_noDesc: "No description provided.",
      step5_noPhotos: "No photos attached.",
      step5_noLocation: "No location selected.",
      step5_photosAttached_one: "{{count}} photo attached",
      step5_photosAttached_other: "{{count}} photos attached",
      // Camera
      cameraProcessing: "Processing photo...",
      cameraProcessingSubtext: "Optimizing image and removing metadata",
      // Audio
      audioAddVoiceNote: "Add a Voice Note",
      audioInstructions:
        "You can add a voice note to provide more details about the issue.",
      audioNoteRecorded: "Voice note recorded.",
      audioPlay: "Play",
      audioRerecord: "Re-record",

      // =================================================================
      // 5. Report Details Screen
      // =================================================================
      reportDetailsLoading: "Loading report...",
      reportDetailsNotFound: "Report not found.",
      reportDetailsHistory: "History",
      reportDetailsComments: "Comments",

      // =================================================================
      // 6. Modals (Edit Profile, Badges, Language, Emergency)
      // =================================================================
      selectLanguage: "Select a Language",
      english: "English",
      hindi: "हिन्दी (Hindi)",
      bengali: "বাংলা (Bengali)",
      editProfileTitle: "Edit Profile",
      nameLabel: "Name",
      newNamePlaceholder: "Enter your new name",
      newPasswordLabel: "New Password",
      newPasswordPlaceholder: "Enter new password",
      editProfileConfirmPasswordLabel: "Confirm New Password",
      editProfileConfirmPasswordPlaceholder: "Confirm new password",
      badgeCollectionTitle: "Your Badge Collection",
      emergency_title: "Emergency Priority",
      emergency_body:
        "Emergency reports are for immediate safety hazards that require urgent response. Are you sure this issue requires emergency attention?",

      // =================================================================
      // 7. Constants (Categories, Priorities, Templates, Statuses)
      // =================================================================
      // Statuses
      reportsStatusAll: "All",
      reportsStatusReported: "Reported",
      reportsStatusInProgress: "In Progress",
      reportsStatusResolved: "Resolved",
      reportsStatusClosed: "Closed",
      // Task Statuses
      task_status_pending: "Pending",
      task_status_pending_desc: "Task assigned but not yet started",
      task_status_active: "Active",
      task_status_active_desc: "Task is currently being worked on",
      task_status_completed: "Completed",
      task_status_completed_desc: "Task has been successfully completed",
      task_status_rejected: "Rejected",
      task_status_rejected_desc: "Task was rejected by the worker",
      // Categories
      category_publicWorks: "Public Works",
      subcategory_potholes: "Potholes",
      subcategory_road_maintenance: "Road Maintenance",
      subcategory_street_cleaning: "Street Cleaning",
      subcategory_street_lighting: "Street Lighting",
      subcategory_publicWorks_other: "Other",
      category_utilities: "Utilities",
      subcategory_water_leak: "Water Leak",
      subcategory_sewer_backup: "Sewer Backup",
      subcategory_power_outage: "Power Outage",
      subcategory_gas_leak: "Gas Leak",
      subcategory_utilities_other: "Other",
      category_parksAndRec: "Parks & Recreation",
      subcategory_playground_issue: "Playground Issue",
      subcategory_park_maintenance: "Park Maintenance",
      subcategory_tree_issue: "Tree Issue",
      subcategory_trail_maintenance: "Trail Maintenance",
      subcategory_parksAndRec_other: "Other",
      category_publicSafety: "Public Safety",
      subcategory_graffiti: "Graffiti",
      subcategory_abandoned_vehicle: "Abandoned Vehicle",
      subcategory_noise_complaint: "Noise Complaint",
      subcategory_illegal_parking: "Illegal Parking",
      subcategory_publicSafety_other: "Other",
      category_codeEnforcement: "Code Enforcement",
      subcategory_zoning_violation: "Zoning Violation",
      subcategory_property_maintenance: "Property Maintenance",
      subcategory_unpermitted_construction: "Unpermitted Construction",
      subcategory_signage_violation: "Signage Violation",
      subcategory_codeEnforcement_other: "Other",
      category_other: "Other",
      subcategory_general_feedback: "General Feedback",
      subcategory_service_request: "New Service Request",
      subcategory_information_request: "Information Request",
      subcategory_website_issue: "Website/App Issue",
      subcategory_other_other: "Other",
      // Priorities
      priority_Low_label: "Low",
      priority_Low_desc: "Minor issues, not time-sensitive.",
      priority_Medium_label: "Medium",
      priority_Medium_desc: "Standard issues that need attention.",
      priority_High_label: "High",
      priority_High_desc: "Requires prompt attention.",
      priority_Critical_label: "Critical",
      priority_Critical_desc: "Urgent safety hazards.",
      // Templates
      template_pothole_title: "Pothole",
      template_pothole_desc: "There is a large pothole at this location.",
      template_streetlight_title: "Street Light Out",
      template_streetlight_desc: "The street light is not working.",
      template_graffiti_title: "Graffiti",
      template_graffiti_desc: "Graffiti found on a public wall.",
      template_waterLeak_title: "Water Leak",
      template_waterLeak_desc: "There is a water leak at this location.",

      // =================================================================
      // 8. Validation & Alerts
      // =================================================================
      alertLoginFailedTitle: "Login Failed",
      alertLoginFailedMessage:
        "Invalid credentials. Please check your email and password.",
      alertRegisterFailedTitle: "Registration Failed",
      alertRegisterFailedMessage: "Unable to create account. Please try again.",
      alertLocationRequired:
        "Location access is required to report issues. Please enable it in settings.",
      reportsErrorTitle: "Error",
      reportsErrorBody:
        "Could not load reports. A database index is likely required. Please check the developer console for an error message containing a link to create the index.",
      reportsAlertMarkAsSolvedTitle: "Mark as Solved",
      reportsAlertMarkAsSolvedBody:
        "Are you sure you want to mark this report as solved?",
      reportsAlertUpdateError: "Could not update report status.",
      reportsAlertConfirm: "Confirm",
      reportsAlertDeleteTitle: "Delete Report",
      reportsAlertDeleteBody:
        "Are you sure you want to permanently delete this report? This action cannot be undone.",
      reportsAlertDeleteError: "Could not delete report.",
      alert_uploadErrorTitle: "Upload Error",
      alert_uploadErrorMessage: "Failed to upload image. Please try again.",
      alert_permissionTitle: "Permission Required",
      alert_permissionMessage:
        "Sorry, we need camera roll permissions to make this work!",
      alert_reportSuccessTitle: "Report Created",
      alert_reportSuccessMessage:
        "Your report has been submitted successfully with ID: {{reportId}}",
      alert_genericErrorTitle: "An Error Occurred",
      alert_genericErrorMessage:
        "An unexpected error occurred. Please try again later.",
      cameraProcessingErrorTitle: "Processing Error",
      cameraProcessingErrorMessage:
        "Failed to process the photo. Please try again.",
      audioErrorPermission: "Permission to access microphone is required!",
      validation_selectCategory: "Please select a category",
      validation_selectSubcategory: "Please select a subcategory",
      validation_addPhoto: "Please add at least one photo",
      validation_selectLocation: "Please select a location",
      errorEmailRequired: "Email is required",
      errorEmailInvalid: "Please enter a valid email",
      errorPasswordRequired: "Password is required",
      errorPasswordLength: "Password must be at least 6 characters",
      errorConfirmPasswordRequired: "Please confirm your password",
      errorPasswordsDoNotMatch: "Passwords do not match",
      errorEmailOrPhone: "Please provide either an email or a phone number",
      errorNameRequired: "Name is required",
      errorNameLength: "Name must be at least 2 characters",
      errorPhoneRequired: "Phone number is required",
      errorPhoneInvalid: "Please enter a valid phone number",

      // =================================================================
      // 9. Location Screen
      // =================================================================
      location_title: "Confirm Location",
      location_enterCoordsTitle: "Enter Coordinates",
      location_latitudeLabel: "Latitude",
      location_latitudePlaceholder: "e.g., 28.6139",
      location_longitudeLabel: "Longitude",
      location_longitudePlaceholder: "e.g., 77.2090",
      location_confirmCoordsButton: "Confirm Coordinates",
      location_dontKnowCoordsLink: "Don't know the coordinates?",
      location_useCurrentLocationButton: "Use My Current Location",
      location_currentAddressLabel: "Current Address: {{address}}",
      location_confirmAndGoBackButton: "Confirm and Go Back",
      location_modalTitle: "Find Coordinates",
      location_modalBody: "Click the link below to open a map. Find the location of the issue, then copy and paste the latitude and longitude into the input fields.",
      location_modalLink: "Open GPS Coordinates Map",
      location_alertInvalidCoordsTitle: "Invalid Coordinates",
      location_alertInvalidCoordsBody: "Please enter valid latitude (-90 to 90) and longitude (-180 to 180).",

      // =================================================================
      // 10. About Us Screen
      // =================================================================
      about_title: "About Us",
      about_header: "Our Team",
      about_subheader: "Meet the people behind Civic Report",
      about_team_rizwan_bio: "Full Stack Developer, Project Lead",
      about_team_rizwan_work: "Led the project and developed the full-stack application for both Citizen and Admin platforms.",
      about_team_suhani_bio: "Frontend Developer, Co-Lead",
      about_team_suhani_work: "Contributed to the frontend development of the Admin portal.",
      about_team_mriganka_bio: "Backend Developer",
      about_team_mriganka_work: "Contributed to the backend development of the Admin portal.",
      about_team_mahika_bio: "Full Stack Developer",
      about_team_mahika_work: "Contributed to the backend development of the Citizen app.",
      about_team_apurba_bio: "Frontend Developer",
      about_team_apurba_work: "Contributed to the frontend development of the Citizen app.",
      about_team_subhrajeet_bio: "Frontend Developer",
      about_team_subhrajeet_work: "Contributed to the frontend development of the Admin portal.",

      // =================================================================
      // 11. Help & Support Screen
      // =================================================================
      help_title: "Help & Support",
      help_video_title: "Video Tutorial",
      help_video_link: "How to Submit a Report",
      help_video_subtitle: "Watch our step-by-step guide.",
      help_faq_title: "Frequently Asked Questions",
      help_faq1_question: "How do I submit a new report?",
      help_faq1_answer: "Navigate to the 'Home' screen and tap on 'Report a New Issue'. Fill in the required details, attach a photo if possible, and confirm the location. Finally, tap the 'Submit' button.",
      help_faq2_question: "How can I track the status of my report?",
      help_faq2_answer: "Go to the 'Reports' tab from the bottom menu. You will see a list of all your submitted reports along with their current status (e.g., Reported, In Progress, Resolved).",
      help_faq3_question: "Is my personal information kept private?",
      help_faq3_answer: "Yes. You can choose to submit reports anonymously by enabling 'Anonymous Reporting' in your profile settings. For more details, please review our Privacy Policy.",
      help_contact_title: "Still Need Help?",
      help_contact_link: "Contact Support",

      // =================================================================
      // 12. Privacy Policy Screen
      // =================================================================
      privacy_title: "Privacy Policy",
      privacy_last_updated: "Last updated: {{date}}",
      privacy_intro_title: "Introduction",
      privacy_intro_body: "Welcome to Civic Report. We are committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application.",
      privacy_collect_title: "Information We Collect",
      privacy_collect_body: "We may collect information about you in a variety of ways. The information we may collect via the Application includes personal data such as your name and email, location data to tag reports, and photos you voluntarily provide when submitting a report.",
      privacy_use_title: "How We Use Your Information",
      privacy_use_body: "Having accurate information permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Application to forward your civic reports to the appropriate municipal authorities and notify you of status updates.",
      privacy_sharing_title: "Data Sharing and Disclosure",
      privacy_sharing_body: "We may share information we have collected about you in certain situations. Your information may be disclosed to municipal bodies and government agencies to address the issues you report. If you choose anonymous reporting, your personal identifiable information will not be shared.",
      privacy_security_title: "Data Security",
      privacy_security_body: "We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that no security measures are perfect or impenetrable.",
      privacy_contact_title: "Contact Us",
      privacy_contact_body: "If you have questions or comments about this Privacy Policy, please contact us at:",

      // =================================================================
      // 13. Achievement System (Home Screen)
      // =================================================================
      achievements_title: "Your Achievements",
      achievements_level: "Level {{level}}",
      achievements_resolvedReports_one: "{{count}} Resolved Report",
      achievements_resolvedReports_other: "{{count}} Resolved Reports",
      achievements_none: "No achievements yet. Keep reporting!",
      achievements_nextGoal: "Next Goal: Level {{level}} at {{count}} reports",

      // =================================================================
      // 14. Audio Recorder Component
      // =================================================================
      audio_transcribing: "Transcribing...",

      // =================================================================
      // 15. Camera View
      // =================================================================
      camera_loading: "Loading camera...",
      camera_accessRequired: "Camera Access Required",
      camera_accessRequiredBody: "We need access to your camera to take photos for your report",
      camera_grantPermission: "Grant Permission",
      camera_errorTitle: "Camera Error",
      camera_errorMessage: "Failed to take photo. Please try again.",
      camera_guidelineText: "Position the issue within the frame",
      camera_instructionText: "Tap to capture photo",
    },
  },
  hi: {
    translation: {
      // =================================================================
      // 1. Global & Navigation
      // =================================================================
      ok: "ठीक है",
      cancel: "रद्द करें",
      close: "बंद करें",
      save: "सहेजें",
      back: "वापस",
      next: "अगला",
      submit: "सबमिट करें",
      confirm: "पुष्टि करें",
      error: "त्रुटि",
      upload: "अपलोड करें",
      clear: "साफ़ करें",

      // =================================================================
      // 2. Auth Screens (Login, Register)
      // =================================================================
      signIn: "साइन इन करें",
      signUpLink: "साइन अप करें",
      loginWelcome: "वापसी पर स्वागत है",
      loginSubtext: "जारी रखने के लिए साइन इन करें",
      emailLabel: "ईमेल",
      emailPlaceholder: "you@example.com",
      passwordLabel: "पासवर्ड",
      passwordPlaceholder: "••••••••",
      signingIn: "साइन इन हो रहा है...",
      noAccountPrompt: "क्या आपका खाता नहीं है? ",
      continueAsGuest: "अतिथि के रूप में जारी रखें",
      registerTitle: "खाता बनाएं",
      registerSubtext: "चलिए शुरू करते हैं",
      fullNameLabel: "पूरा नाम",
      fullNamePlaceholder: "अपना पूरा नाम दर्ज करें",
      emailAddressLabel: "ईमेल पता",
      phoneNumberLabel: "फ़ोन नंबर",
      phonePlaceholder: "अपना फ़ोन नंबर दर्ज करें",
      createPasswordPlaceholder: "एक पासवर्ड बनाएं",
      confirmPasswordLabel: "पासवर्ड की पुष्टि करें",
      confirmPasswordPlaceholder: "अपने पासवर्ड की पुष्टि करें",
      privacyPreferences: "गोपनीयता प्राथमिकताएँ",
      pushNotifications: "पुश सूचनाएं",
      pushNotificationsDesc: "अपनी रिपोर्ट के बारे में अपडेट प्राप्त करें",
      creatingAccount: "खाता बनाया जा रहा है...",
      createAccount: "खाता बनाएं",
      alreadyHaveAccount: "पहले से ही एक खाता है? ",

      // Worker-specific auth translations
      workerLoginWelcome: "वापसी पर स्वागत है, कार्यकर्ता",
      workerLoginSubtext: "अपने सौंपे गए कार्यों तक पहुँच के लिए साइन इन करें",
      workerLoginHelp: "यदि आपको सहायता की आवश्यकता है तो अपने प्रशासक से संपर्क करें",
      contactAdminTitle: "प्रशासक से संपर्क करें",
      contactAdminMessage: "कृपया खाता सहायता के लिए अपने सिस्टम प्रशासक से संपर्क करें।",
      alertOK: "ठीक है",
      phoneLabel: "फ़ोन नंबर",
      namePlaceholder: "अपना पूरा नाम दर्ज करें",
      registerButton: "कार्यकर्ता के रूप में पंजीकरण करें",
      registering: "पंजीकरण हो रहा है...",

      // =================================================================
      // 3. Main Tabs (Home, Reports, Notifications, Profile)
      // =================================================================
      // =================================================================
      // 3. Main Tabs (Home, Reports, Notifications, Profile)
      // =================================================================
      // Dashboard (Worker)
      dashboardWelcomeUser: "वापसी पर स्वागत है, {{name}}!",
      dashboardAppName: "कार्यकर्ता डैशबोर्ड",
      dashboardSubtitle: "अपने सौंपे गए कार्यों का प्रबंधन करें और अपनी प्रदर्शन को ट्रैक करें।",
      dashboardCheckingLocation: "स्थान की पहुँच जाँची जा रही है...",
      dashboardLocationError: "स्थान त्रुटि: {{error}}",
      dashboardQuickActions: "त्वरित कार्रवाइयां",
      dashboardViewAssignedTasks: "सौंपे गए कार्य देखें",
      dashboardActiveTasks: "सक्रिय कार्य",
      dashboardMyTasks: "मेरे कार्य",
      dashboardPerformanceSummary: "प्रदर्शन सारांश",
      dashboardTasksCompleted: "पूर्ण कार्य",
      dashboardTasksActive: "सक्रिय कार्य",
      dashboardTasksPending: "लंबित कार्य",
      dashboardJoinAsWorker: "कार्यकर्ता के रूप में शामिल हों",
      dashboardJoinAsWorkerSubtext:
        "अपने सौंपे गए कार्यों तक पहुँच प्राप्त करने और अपने प्रदर्शन को ट्रैक करने के लिए साइन इन करें या एक कार्यकर्ता खाता बनाएँ।",
      dashboardSignInOrRegister: "साइन इन या पंजीकरण करें",
      // Reports
      reportsTitle: "मेरी रिपोर्ट",
      reportsLoading: "रिपोर्ट लोड हो रही हैं...",
      reportsNoReportsFound: "कोई रिपोर्ट नहीं मिली",
      reportsNoReportsForFilter:
        '"{{filter}}" फ़िल्टर से मेल खाने वाली कोई रिपोर्ट नहीं है।',
      reportsSignInRequiredTitle: "साइन इन आवश्यक है",
      reportsSignInRequiredBody:
        "कृपया अपनी रिपोर्ट देखने और प्रबंधित करने के लिए साइन इन करें।",
      reportsMockTitle: "स्वागत है! क्या आप बदलाव लाने के लिए तैयार हैं?",
      reportsMockAddress: "अपनी पहली रिपोर्ट सबमिट करने के लिए + बटन पर टैप करें।",
      reportsButtonMarkAsSolved: "समाधान के रूप में चिह्नित करें",
      reportsButtonDelete: "हटाएं",
      // Notifications
      notificationsTitle: "सूचनाएं",
      notificationsSubtitle: "रिपोर्ट और अलर्ट पर अपडेट रहें",
      notificationUpdateOnReport: "रिपोर्ट #{{reportId}} पर अपडेट",
      noNotifications: "अभी तक कोई सूचना नहीं है।",
      // Profile
      profileTitle: "प्रोफ़ाइल",
      profileSubtitle: "अपना खाता और प्राथमिकताएँ प्रबंधित करें",
      yourImpact: "आपका प्रभाव",
      reports: "रिपोर्ट",
      resolved: "समाधान",
      pending: "लंबित",
      badges: "बैज",
      language: "भाषा",
      aboutUs: "हमारे बारे में",
      helpSupport: "सहायता और समर्थन",
      privacyPolicy: "गोपनीयता नीति",
      signOut: "साइन आउट करें",

      // =================================================================
      // 4. Report Creation Flow (Create, Camera, Audio)
      // =================================================================
      createReportTitle: "रिपोर्ट बनाएं",
      createReportStep: "चरण {{step}}",
      takePhoto: "फोटो लें",
      submittingReport: "रिपोर्ट सबमिट हो रही है...",
      // Step 1
      step1_quickTemplates: "त्वरित टेम्पलेट्स",
      step1_mainCategoryTitle: "समस्या किस बारे में है? *",
      step1_subCategoryTitle: "क्या आप अधिक विशिष्ट हो सकते हैं? *",
      step1_urgencyTitle: "यह कितना अत्यावश्यक है?",
      // Step 2
      step2_issueTitle: "समस्या का शीर्षक *",
      step2_titlePlaceholder: "उदा., मुख्य सड़क पर बड़ा गड्ढा",
      step2_titleHint: "न्यूनतम 5 अक्षर",
      step2_descTitle: "विस्तृत विवरण *",
      step2_descPlaceholder: "समस्या के बारे में सभी प्रासंगिक विवरण प्रदान करें...",
      step2_descHint: "न्यूनतम 10 अक्षर",
      step2_audioTitle: "या ऑडियो विवरण रिकॉर्ड करें",
      // Step 3
      step3_title: "तस्वीरें जोड़ें *",
      step3_subtext:
        "एक तस्वीर हज़ार शब्दों के बराबर होती है। समस्या को समझने में हमारी मदद करने के लिए तस्वीरें जोड़ें।",
      // Step 4
      step4_title: "समस्या का स्थान पुष्टि करें",
      step4_subtext: "मानचित्र पर स्थान इंगित करें ताकि हम उसे ढूंढ सकें।",
      step4_buttonUpdate: "स्थान अपडेट करें",
      step4_buttonSelect: "मानचित्र पर चुनें",
      step4_locationAdded: "स्थान जोड़ा गया",
      // Step 5
      step5_title: "अंतिम समीक्षा",
      step5_subtext:
        "कृपया अपनी रिपोर्ट सबमिट करने से पहले नीचे दिए गए विवरणों की समीक्षा करें।",
      step5_cardDetails: "रिपोर्ट का विवरण",
      step5_cardDesc: "विवरण",
      step5_cardPhotos: "संलग्न तस्वीरें",
      step5_cardLocation: "स्थान",
      step5_rowTitle: "शीर्षक",
      step5_rowCategory: "श्रेणी",
      step5_rowPriority: "प्राथमिकता",
      step5_rowAddress: "पता",
      step5_rowCoords: "निर्देशांक",
      step5_noDesc: "कोई विवरण नहीं दिया गया।",
      step5_noPhotos: "कोई तस्वीर संलग्न नहीं है।",
      step5_noLocation: "कोई स्थान नहीं चुना गया।",
      step5_photosAttached_one: "{{count}} तस्वीर संलग्न है",
      step5_photosAttached_other: "{{count}} तस्वीरें संलग्न हैं",
      // Camera
      cameraProcessing: "फ़ोटो प्रोसेस हो रही है...",
      cameraProcessingSubtext:
        "छवि को अनुकूलित किया जा रहा है और मेटाडेटा हटाया जा रहा है",
      // Audio
      audioAddVoiceNote: "एक वॉयस नोट जोड़ें",
      audioInstructions:
        "आप समस्या के बारे में अधिक विवरण प्रदान करने के लिए एक वॉयस नोट जोड़ सकते हैं।",
      audioNoteRecorded: "वॉयस नोट रिकॉर्ड हो गया।",
      audioPlay: "चलाएं",
      audioRerecord: "फिर से रिकॉर्ड करें",

      // =================================================================
      // 5. Report Details Screen
      // =================================================================
      reportDetailsLoading: "रिपोर्ट लोड हो रही है...",
      reportDetailsNotFound: "रिपोर्ट नहीं मिली।",
      reportDetailsHistory: "इतिहास",
      reportDetailsComments: "टिप्पणियाँ",

      // =================================================================
      // 6. Modals (Edit Profile, Badges, Language, Emergency)
      // =================================================================
      selectLanguage: "एक भाषा चुनें",
      english: "English",
      hindi: "हिन्दी (Hindi)",
      bengali: "বাংলা (Bengali)",
      editProfileTitle: "प्रोफ़ाइल संपादित करें",
      nameLabel: "नाम",
      newNamePlaceholder: "अपना नया नाम दर्ज करें",
      newPasswordLabel: "नया पासवर्ड",
      newPasswordPlaceholder: "नया पासवर्ड दर्ज करें",
      editProfileConfirmPasswordLabel: "नए पासवर्ड की पुष्टि करें",
      editProfileConfirmPasswordPlaceholder: "नए पासवर्ड की पुष्टि करें",
      badgeCollectionTitle: "आपका बैज संग्रह",
      emergency_title: "आपातकालीन प्राथमिकता",
      emergency_body:
        "आपातकालीन रिपोर्ट तत्काल सुरक्षा खतरों के लिए हैं जिनके लिए तत्काल प्रतिक्रिया की आवश्यकता होती है। क्या आप निश्चित हैं कि इस मुद्दे पर आपातकालीन ध्यान देने की आवश्यकता है?",

      // =================================================================
      // 7. Constants (Categories, Priorities, Templates, Statuses)
      // =================================================================
      // Statuses
      reportsStatusAll: "सभी",
      reportsStatusReported: "रिपोर्ट किया गया",
      reportsStatusInProgress: "प्रगति में है",
      reportsStatusResolved: "समाधान हो गया",
      reportsStatusClosed: "बंद",
      // Task Statuses
      task_status_pending: "लंबित",
      task_status_pending_desc: "कार्य सौंपा गया लेकिन अभी तक शुरू नहीं हुआ",
      task_status_active: "सक्रिय",
      task_status_active_desc: "कार्य वर्तमान में काम किया जा रहा है",
      task_status_completed: "पूर्ण",
      task_status_completed_desc: "कार्य सफलतापूर्वक पूरा हो गया है",
      task_status_rejected: "अस्वीकृत",
      task_status_rejected_desc: "कार्य कार्यकर्ता द्वारा अस्वीकृत कर दिया गया था",
      // Categories
      category_publicWorks: "सार्वजनिक कार्य",
      subcategory_potholes: "गड्ढे",
      subcategory_road_maintenance: "सड़क रखरखाव",
      subcategory_street_cleaning: "सड़क की सफाई",
      subcategory_street_lighting: "स्ट्रीट लाइटिंग",
      subcategory_publicWorks_other: "अन्य",
      category_utilities: "उपयोगिताएँ",
      subcategory_water_leak: "पानी का रिसाव",
      subcategory_sewer_backup: "सीवर बैकअप",
      subcategory_power_outage: "बिजली कटौती",
      subcategory_gas_leak: "गैस रिसाव",
      subcategory_utilities_other: "अन्य",
      category_parksAndRec: "पार्क और मनोरंजन",
      subcategory_playground_issue: "खेल के मैदान की समस्या",
      subcategory_park_maintenance: "पार्क का रखरखाव",
      subcategory_tree_issue: "पेड़ की समस्या",
      subcategory_trail_maintenance: "पगडंडी का रखरखाव",
      subcategory_parksAndRec_other: "अन्य",
      category_publicSafety: "सार्वजनिक सुरक्षा",
      subcategory_graffiti: "भित्तिचित्र",
      subcategory_abandoned_vehicle: "लावारिस वाहन",
      subcategory_noise_complaint: "शोर की शिकायत",
      subcategory_illegal_parking: "अवैध पार्किंग",
      subcategory_publicSafety_other: "अन्य",
      category_codeEnforcement: "संहिता प्रवर्तन",
      subcategory_zoning_violation: "ज़ोनिंग उल्लंघन",
      subcategory_property_maintenance: "संपत्ति का रखरखाव",
      subcategory_unpermitted_construction: "अनाधिकृत निर्माण",
      subcategory_signage_violation: "साइनेज उल्लंघन",
      subcategory_codeEnforcement_other: "अन्य",
      category_other: "अन्य",
      subcategory_general_feedback: "सामान्य प्रतिक्रिया",
      subcategory_service_request: "नई सेवा अनुरोध",
      subcategory_information_request: "सूचना अनुरोध",
      subcategory_website_issue: "वेबसाइट/ऐप समस्या",
      subcategory_other_other: "अन्य",
      // Priorities
      priority_Low_label: "कम",
      priority_Low_desc: "छोटी-मोटी समस्याएँ, समय-संवेदनशील नहीं।",
      priority_Medium_label: "मध्यम",
      priority_Medium_desc: "मानक समस्याएँ जिन पर ध्यान देने की आवश्यकता है।",
      priority_High_label: "उच्च",
      priority_High_desc: "शीघ्र ध्यान देने की आवश्यकता है।",
      priority_Critical_label: "गंभीर",
      priority_Critical_desc: "तत्काल सुरक्षा संबंधी खतरे।",
      // Templates
      template_pothole_title: "गड्ढा",
      template_pothole_desc: "इस स्थान पर एक बड़ा गड्ढा है।",
      template_streetlight_title: "स्ट्रीट लाइट बंद",
      template_streetlight_desc: "स्ट्रीट लाइट काम नहीं कर रही है।",
      template_graffiti_title: "भित्तिचित्र",
      template_graffiti_desc: "एक सार्वजनिक दीवार पर भित्तिचित्र मिला।",
      template_waterLeak_title: "पानी का रिसाव",
      template_waterLeak_desc: "इस स्थान पर पानी का रिसाव हो रहा है।",

      // =================================================================
      // 8. Validation & Alerts
      // =================================================================
      alertLoginFailedTitle: "लॉगिन विफल",
      alertLoginFailedMessage:
        "अमान्य क्रेडेंशियल। कृपया अपना ईमेल और पासवर्ड जांचें।",
      alertRegisterFailedTitle: "पंजीकरण विफल",
      alertRegisterFailedMessage: "खाता बनाने में असमर्थ। कृपया पुन: प्रयास करें।",
      alertLocationRequired:
        "समस्याओं की रिपोर्ट करने के लिए स्थान की पहुँच आवश्यक है। कृपया इसे सेटिंग्स में सक्षम करें।",
      reportsErrorTitle: "त्रुटि",
      reportsErrorBody:
        "रिपोर्ट लोड नहीं हो सकीं। एक डेटाबेस इंडेक्स की आवश्यकता हो सकती है। कृपया एक त्रुटि संदेश के लिए डेवलपर कंसोल देखें जिसमें इंडेक्स बनाने का लिंक हो।",
      reportsAlertMarkAsSolvedTitle: "समाधान के रूप में चिह्नित करें",
      reportsAlertMarkAsSolvedBody:
        "क्या आप वाकई इस रिपोर्ट को समाधान के रूप में चिह्नित करना चाहते हैं?",
      reportsAlertUpdateError: "रिपोर्ट की स्थिति अपडेट नहीं हो सकी।",
      reportsAlertConfirm: "पुष्टि करें",
      reportsAlertDeleteTitle: "रिपोर्ट हटाएं",
      reportsAlertDeleteBody:
        "क्या आप वाकई इस रिपोर्ट को स्थायी रूप से हटाना चाहते हैं? यह कार्रवाई पूर्ववत नहीं की जा सकती।",
      reportsAlertDeleteError: "रिपोर्ट हटाई नहीं जा सकी।",
      alert_uploadErrorTitle: "अपलोड त्रुटि",
      alert_uploadErrorMessage: "छवि अपलोड करने में विफल। कृपया पुन: प्रयास करें।",
      alert_permissionTitle: "अनुमति आवश्यक है",
      alert_permissionMessage:
        "क्षमा करें, इसे काम करने के लिए हमें कैमरा रोल की अनुमति चाहिए!",
      alert_reportSuccessTitle: "रिपोर्ट बनाई गई",
      alert_reportSuccessMessage:
        "आपकी रिपोर्ट आईडी: {{reportId}} के साथ सफलतापूर्वक सबमिट हो गई है",
      alert_genericErrorTitle: "एक त्रुटि हुई",
      alert_genericErrorMessage:
        "एक अप्रत्याशित त्रुटि हुई। कृपया बाद में पुन: प्रयास करें।",
      cameraProcessingErrorTitle: "प्रोसेसिंग त्रुटि",
      cameraProcessingErrorMessage: "फ़ोटो प्रोसेस करने में विफल। कृपया पुन: प्रयास करें।",
      audioErrorPermission: "माइक्रोफ़ोन तक पहुँचने की अनुमति आवश्यक है!",
      validation_selectCategory: "कृपया एक श्रेणी चुनें",
      validation_selectSubcategory: "कृपया एक उपश्रेणी चुनें",
      validation_addPhoto: "कृपया कम से कम एक तस्वीर जोड़ें",
      validation_selectLocation: "कृपया एक स्थान चुनें",
      errorEmailRequired: "ईमेल आवश्यक है",
      errorEmailInvalid: "कृपया एक वैध ईमेल दर्ज करें",
      errorPasswordRequired: "पासवर्ड आवश्यक है",
      errorPasswordLength: "पासवर्ड कम से कम 6 अक्षरों का होना चाहिए",
      errorConfirmPasswordRequired: "कृपया अपने पासवर्ड की पुष्टि करें",
      errorPasswordsDoNotMatch: "पासवर्ड मेल नहीं खाते",
      errorEmailOrPhone: "कृपया एक ईमेल या फ़ोन नंबर प्रदान करें",
      errorNameRequired: "नाम आवश्यक है",
      errorNameLength: "नाम कम से कम 2 अक्षरों का होना चाहिए",
      errorPhoneRequired: "फ़ोन नंबर आवश्यक है",
      errorPhoneInvalid: "कृपया एक वैध फ़ोन नंबर दर्ज करें",

      // =================================================================
      // 9. Location Screen
      // =================================================================
      location_title: "स्थान की पुष्टि करें",
      location_enterCoordsTitle: "निर्देशांक दर्ज करें",
      location_latitudeLabel: "अक्षांश",
      location_latitudePlaceholder: "उदा., 28.6139",
      location_longitudeLabel: "देशांतर",
      location_longitudePlaceholder: "उदा., 77.2090",
      location_confirmCoordsButton: "निर्देशांक की पुष्टि करें",
      location_dontKnowCoordsLink: "निर्देशांक नहीं जानते?",
      location_useCurrentLocationButton: "मेरे वर्तमान स्थान का उपयोग करें",
      location_currentAddressLabel: "वर्तमान पता: {{address}}",
      location_confirmAndGoBackButton: "पुष्टि करें और वापस जाएं",
      location_modalTitle: "निर्देशांक खोजें",
      location_modalBody: "मानचित्र खोलने के लिए नीचे दिए गए लिंक पर क्लिक करें। समस्या का स्थान खोजें, फिर अक्षांश और देशांतर को कॉपी करके इनपुट फ़ील्ड में पेस्ट करें।",
      location_modalLink: "जीपीएस निर्देशांक मानचित्र खोलें",
      location_alertInvalidCoordsTitle: "अमान्य निर्देशांक",
      location_alertInvalidCoordsBody: "कृपया मान्य अक्षांश (-90 से 90) और देशांतर (-180 से 180) दर्ज करें।",

      // =================================================================
      // 10. About Us Screen
      // =================================================================
      about_title: "हमारे बारे में",
      about_header: "हमारी टीम",
      about_subheader: "सिविक रिपोर्ट के पीछे के लोगों से मिलें",
      about_team_rizwan_bio: "फुल स्टैक डेवलपर, प्रोजेक्ट लीड",
      about_team_rizwan_work: "परियोजना का नेतृत्व किया और नागरिक और व्यवस्थापक दोनों प्लेटफार्मों के लिए फुल-स्टैक एप्लिकेशन विकसित किया।",
      about_team_suhani_bio: "फ्रंटएंड डेवलपर, सह-लीड",
      about_team_suhani_work: "व्यवस्थापक पोर्टल के फ्रंटएंड विकास में योगदान दिया।",
      about_team_mriganka_bio: "बैकएंड डेवलपर",
      about_team_mriganka_work: "व्यवस्थापक पोर्टल के बैकएंड विकास में योगदान दिया।",
      about_team_mahika_bio: "फुल स्टैक डेवलपर",
      about_team_mahika_work: "नागरिक ऐप के बैकएंड विकास में योगदान दिया।",
      about_team_apurba_bio: "फ्रंटएंड डेवलपर",
      about_team_apurba_work: "नागरिक ऐप के फ्रंटएंड विकास में योगदान दिया।",
      about_team_subhrajeet_bio: "फ्रंटएंड डेवलपर",
      about_team_subhrajeet_work: "व्यवस्थापक पोर्टल के फ्रंटएंड विकास में योगदान दिया।",

      // =================================================================
      // 11. Help & Support Screen
      // =================================================================
      help_title: "सहायता और समर्थन",
      help_video_title: "वीडियो ट्यूटोरियल",
      help_video_link: "रिपोर्ट कैसे सबमिट करें",
      help_video_subtitle: "हमारी चरण-दर-चरण मार्गदर्शिका देखें।",
      help_faq_title: "अक्सर पूछे जाने वाले प्रश्न",
      help_faq1_question: "मैं एक नई रिपोर्ट कैसे सबमिट करूं?",
      help_faq1_answer: "'होम' स्क्रीन पर जाएं और 'एक नई समस्या की रिपोर्ट करें' पर टैप करें। आवश्यक विवरण भरें, यदि संभव हो तो एक तस्वीर संलग्न करें, और स्थान की पुष्टि करें। अंत में, 'सबमिट' बटन पर टैप करें।",
      help_faq2_question: "मैं अपनी रिपोर्ट की स्थिति को कैसे ट्रैक कर सकता हूं?",
      help_faq2_answer: "नीचे के मेनू से 'रिपोर्ट' टैब पर जाएं। आपको अपनी सभी सबमिट की गई रिपोर्टों की एक सूची उनकी वर्तमान स्थिति (उदा., रिपोर्ट किया गया, प्रगति में, हल हो गया) के साथ दिखाई देगी।",
      help_faq3_question: "क्या मेरी व्यक्तिगत जानकारी निजी रखी जाती है?",
      help_faq3_answer: "हाँ। आप अपनी प्रोफ़ाइल सेटिंग्स में 'अनाम रिपोर्टिंग' को सक्षम करके गुमनाम रूप से रिपोर्ट सबमिट करना चुन सकते हैं। अधिक जानकारी के लिए, कृपया हमारी गोपनीयता नीति की समीक्षा करें।",
      help_contact_title: "अभी भी मदद चाहिए?",
      help_contact_link: "समर्थन से संपर्क करें",

      // =================================================================
      // 12. Privacy Policy Screen
      // =================================================================
      privacy_title: "गोपनीयता नीति",
      privacy_last_updated: "अंतिम अपडेट: {{date}}",
      privacy_intro_title: "परिचय",
      privacy_intro_body: "सिविक रिपोर्ट में आपका स्वागत है। हम आपकी गोपनीयता की रक्षा के लिए प्रतिबद्ध हैं। यह गोपनीयता नीति बताती है कि जब आप हमारे मोबाइल एप्लिकेशन का उपयोग करते हैं तो हम आपकी जानकारी को कैसे एकत्र, उपयोग, प्रकट और सुरक्षित करते हैं।",
      privacy_collect_title: "हम जो जानकारी एकत्र करते हैं",
      privacy_collect_body: "हम आपके बारे में कई तरीकों से जानकारी एकत्र कर सकते हैं। एप्लिकेशन के माध्यम से हम जो जानकारी एकत्र कर सकते हैं, उसमें आपका नाम और ईमेल जैसा व्यक्तिगत डेटा, रिपोर्ट को टैग करने के लिए स्थान डेटा और रिपोर्ट सबमिट करते समय आपके द्वारा स्वेच्छा से प्रदान की गई तस्वीरें शामिल हैं।",
      privacy_use_title: "हम आपकी जानकारी का उपयोग कैसे करते हैं",
      privacy_use_body: "सटीक जानकारी होने से हम आपको एक सहज, कुशल और अनुकूलित अनुभव प्रदान कर पाते हैं। विशेष रूप से, हम आपके नागरिक रिपोर्ट को उपयुक्त नगरपालिका अधिकारियों को अग्रेषित करने और आपको स्थिति अपडेट के बारे में सूचित करने के लिए एप्लिकेशन के माध्यम से आपके बारे में एकत्र की गई जानकारी का उपयोग कर सकते हैं।",
      privacy_sharing_title: "डेटा साझाकरण और प्रकटीकरण",
      privacy_sharing_body: "हम कुछ स्थितियों में आपके बारे में एकत्र की गई जानकारी साझा कर सकते हैं। आपके द्वारा रिपोर्ट किए गए मुद्दों को संबोधित करने के लिए आपकी जानकारी नगरपालिका निकायों और सरकारी एजेंसियों को बताई जा सकती है। यदि आप अनाम रिपोर्टिंग चुनते हैं, तो आपकी व्यक्तिगत पहचान योग्य जानकारी साझा नहीं की जाएगी।",
      privacy_security_title: "डेटा सुरक्षा",
      privacy_security_body: "हम आपकी व्यक्तिगत जानकारी की सुरक्षा में मदद के लिए प्रशासनिक, तकनीकी और भौतिक सुरक्षा उपायों का उपयोग करते हैं। यद्यपि हमने आपके द्वारा हमें प्रदान की गई व्यक्तिगत जानकारी को सुरक्षित करने के लिए उचित कदम उठाए हैं, कृपया ध्यान रखें कि कोई भी सुरक्षा उपाय पूर्ण या अभेद्य नहीं है।",
      privacy_contact_title: "हमसे संपर्क करें",
      privacy_contact_body: "यदि इस गोपनीयता नीति के बारे में आपके कोई प्रश्न या टिप्पणियां हैं, तो कृपया हमसे संपर्क करें:",

      // =================================================================
      // 13. Achievement System (Home Screen)
      // =================================================================
      achievements_title: "आपकी उपलब्धियाँ",
      achievements_level: "स्तर {{level}}",
      achievements_resolvedReports_one: "{{count}} हल की गई रिपोर्ट",
      achievements_resolvedReports_other: "{{count}} हल की गई रिपोर्टें",
      achievements_none: "अभी तक कोई उपलब्धि नहीं। रिपोर्ट करते रहें!",
      achievements_nextGoal: "अगला लक्ष्य: {{count}} रिपोर्ट पर स्तर {{level}}",

      // =================================================================
      // 14. Audio Recorder Component
      // =================================================================
      audio_transcribing: "ट्रांसक्राइब हो रहा है...",

      // =================================================================
      // 15. Camera View
      // =================================================================
      camera_loading: "कैमरा लोड हो रहा है...",
      camera_accessRequired: "कैमरा एक्सेस आवश्यक है",
      camera_accessRequiredBody: "आपकी रिपोर्ट के लिए तस्वीरें लेने हेतु हमें आपके कैमरे तक पहुंच की आवश्यकता है",
      camera_grantPermission: "अनुमति दें",
      camera_errorTitle: "कैमरा त्रुटि",
      camera_errorMessage: "फ़ोटो लेने में विफल। कृपया पुन: प्रयास करें।",
      camera_guidelineText: "समस्या को फ्रेम के भीतर रखें",
      camera_instructionText: "फोटो खींचने के लिए टैप करें",
    },
  },
  bn: {
    translation: {
      // =================================================================
      // 1. Global & Navigation
      // =================================================================
      ok: "ঠিক আছে",
      cancel: "বাতিল করুন",
      close: "বন্ধ করুন",
      save: "সংরক্ষণ করুন",
      back: "ফিরে যান",
      next: "পরবর্তী",
      submit: "জমা দিন",
      confirm: "নিশ্চিত করুন",
      error: "ত্রুটি",
      upload: "আপলোড করুন",
      clear: "পরিষ্কার করুন",

      // =================================================================
      // 2. Auth Screens (Login, Register)
      // =================================================================
      signIn: "সাইন ইন করুন",
      signUpLink: "নিবন্ধন করুন",
      loginWelcome: "আবারো স্বাগতম",
      loginSubtext: "চালিয়ে যেতে সাইন ইন করুন",
      emailLabel: "ইমেইল",
      emailPlaceholder: "you@example.com",
      passwordLabel: "পাসওয়ার্ড",
      passwordPlaceholder: "••••••••",
      signingIn: "সাইন ইন করা হচ্ছে...",
      noAccountPrompt: "অ্যাকাউন্ট নেই? ",
      continueAsGuest: "অতিথি হিসাবে চালিয়ে যান",
      registerTitle: "অ্যাকাউন্ট তৈরি করুন",
      registerSubtext: "চলুন শুরু করা যাক",
      fullNameLabel: "পুরো নাম",
      fullNamePlaceholder: "আপনার পুরো নাম লিখুন",
      emailAddressLabel: "ইমেল ঠিকানা",
      phoneNumberLabel: "ফোন নম্বর",
      phonePlaceholder: "আপনার ফোন নম্বর লিখুন",
      createPasswordPlaceholder: "একটি পাসওয়ার্ড তৈরি করুন",
      confirmPasswordLabel: "পাসওয়ার্ড নিশ্চিত করুন",
      confirmPasswordPlaceholder: "আপনার পাসওয়ার্ড নিশ্চিত করুন",
      privacyPreferences: "গোপনীয়তা পছন্দ",
      pushNotifications: "পুশ বিজ্ঞপ্তি",
      pushNotificationsDesc: "আপনার রিপোর্ট সম্পর্কে আপডেট পান",
      creatingAccount: "অ্যাকাউন্ট তৈরি করা হচ্ছে...",
      createAccount: "অ্যাকাউন্ট তৈরি করুন",
      alreadyHaveAccount: "ইতিমধ্যে একটি অ্যাকাউন্ট আছে? ",

      // Worker-specific auth translations
      workerLoginWelcome: "আবারো স্বাগতম, কর্মী",
      workerLoginSubtext: "আপনার নির্ধারিত কাজগুলিতে অ্যাক্সেস করতে সাইন ইন করুন",
      workerLoginHelp: "যদি আপনার সাহায্যের প্রয়োজন হয় তাহলে আপনার প্রশাসকের সাথে যোগাযোগ করুন",
      contactAdminTitle: "প্রশাসকের সাথে যোগাযোগ করুন",
      contactAdminMessage: "অনুগ্রহ করে অ্যাকাউন্ট সহায়তার জন্য আপনার সিস্টেম প্রশাসকের সাথে যোগাযোগ করুন।",
      alertOK: "ঠিক আছে",
      phoneLabel: "ফোন নম্বর",
      namePlaceholder: "আপনার পুরো নাম লিখুন",
      registerButton: "কর্মী হিসাবে নিবন্ধন করুন",
      registering: "নিবন্ধন করা হচ্ছে...",

      // =================================================================
      // 3. Main Tabs (Home, Reports, Notifications, Profile)
      // =================================================================
      // Dashboard (Worker)
      dashboardWelcomeUser: "আবারো স্বাগতম, {{name}}!",
      dashboardAppName: "কর্মী ড্যাশবোর্ড",
      dashboardSubtitle: "আপনার নির্ধারিত কাজগুলি পরিচালনা করুন এবং আপনার কর্মক্ষমতা ট্র্যাক করুন।",
      dashboardCheckingLocation: "অবস্থান অ্যাক্সেস চেক করা হচ্ছে...",
      dashboardLocationError: "অবস্থান ত্রুটি: {{error}}",
      dashboardQuickActions: "দ্রুত ক্রিয়াকলাপ",
      dashboardViewAssignedTasks: "নির্ধারিত কাজগুলি দেখুন",
      dashboardActiveTasks: "সক্রিয় কাজ",
      dashboardMyTasks: "আমার কাজ",
      dashboardPerformanceSummary: "কর্মক্ষমতা সারাংশ",
      dashboardTasksCompleted: "সম্পন্ন কাজ",
      dashboardTasksActive: "সক্রিয় কাজ",
      dashboardTasksPending: "মুলতুবি কাজ",
      dashboardJoinAsWorker: "কর্মী হিসাবে যোগ দিন",
      dashboardJoinAsWorkerSubtext:
        "আপনার নির্ধারিত কাজগুলিতে অ্যাক্সেস পেতে এবং আপনার কর্মক্ষমতা ট্র্যাক করতে সাইন ইন করুন বা একটি কর্মী অ্যাকাউন্ট তৈরি করুন।",
      dashboardSignInOrRegister: "সাইন ইন বা নিবন্ধন করুন",
      homeJoinCommunitySubtext:
        "আপনার অবদান ট্র্যাক করতে এবং সম্পূর্ণ অ্যাক্সেস পেতে সাইন ইন করুন বা একটি অ্যাকাউন্ট তৈরি করুন।",
      homeSignInOrRegister: "সাইন ইন বা নিবন্ধন করুন",
      // Reports
      reportsTitle: "আমার রিপোর্ট",
      reportsLoading: "রিপোর্ট লোড হচ্ছে...",
      reportsNoReportsFound: "কোনো রিপোর্ট পাওয়া যায়নি",
      reportsNoReportsForFilter:
        '"{{filter}}" ফিল্টারের সাথে মিলে যাওয়া কোনো রিপোর্ট নেই।',
      reportsSignInRequiredTitle: "সাইন ইন প্রয়োজন",
      reportsSignInRequiredBody:
        "আপনার রিপোর্ট দেখতে ও পরিচালনা করতে অনুগ্রহ করে সাইন ইন করুন।",
      reportsMockTitle: "স্বাগতম! আপনি কি পরিবর্তন আনতে প্রস্তুত?",
      reportsMockAddress: "আপনার প্রথম রিপোর্ট জমা দিতে + বোতামে ট্যাপ করুন।",
      reportsButtonMarkAsSolved: "সমাধান হিসাবে চিহ্নিত করুন",
      reportsButtonDelete: "মুছুন",
      // Notifications
      notificationsTitle: "বিজ্ঞপ্তি",
      notificationsSubtitle: "রিপোর্ট এবং সতর্কতার উপর আপডেট থাকুন",
      notificationUpdateOnReport: "রিপোর্ট #{{reportId}} এর আপডেট",
      noNotifications: "এখনও কোনও বিজ্ঞপ্তি নেই।",
      // Profile
      profileTitle: "প্রোফাইল",
      profileSubtitle: "আপনার অ্যাকাউন্ট এবং পছন্দ পরিচালনা করুন",
      yourImpact: "আপনার প্রভাব",
      reports: "রিপোর্ট",
      resolved: "সমাধান হয়েছে",
      pending: "বিচারাধীন",
      badges: "ব্যাজ",
      language: "ভাষা",
      aboutUs: "আমাদের সম্পর্কে",
      helpSupport: "সহায়তা এবং সমর্থন",
      privacyPolicy: "গোপনীয়তা নীতি",
      signOut: "সাইন আউট",

      // =================================================================
      // 4. Report Creation Flow (Create, Camera, Audio)
      // =================================================================
      createReportTitle: "রিপোর্ট তৈরি করুন",
      createReportStep: "ধাপ {{step}}",
      takePhoto: "ছবি তুলুন",
      submittingReport: "রিপোর্ট জমা দেওয়া হচ্ছে...",
      // Step 1
      step1_quickTemplates: "দ্রুত টেমপ্লেট",
      step1_mainCategoryTitle: "সমস্যাটি কী সম্পর্কে? *",
      step1_subCategoryTitle: "আপনি কি আরও নির্দিষ্ট হতে পারেন? *",
      step1_urgencyTitle: "এটা কতটা জরুরি?",
      // Step 2
      step2_issueTitle: "সমস্যার শিরোনাম *",
      step2_titlePlaceholder: "যেমন, প্রধান রাস্তায় বড় গর্ত",
      step2_titleHint: "ন্যূনতম ৫টি অক্ষর",
      step2_descTitle: "বিস্তারিত বিবরণ *",
      step2_descPlaceholder: "সমস্যা সম্পর্কে সমস্ত প্রাসঙ্গিক বিবরণ দিন...",
      step2_descHint: "ন্যূনতম ১০টি অক্ষর",
      step2_audioTitle: "অথবা অডিও বিবরণ রেকর্ড করুন",
      // Step 3
      step3_title: "ছবি যোগ করুন *",
      step3_subtext:
        "একটি ছবি হাজার শব্দের সমান। সমস্যাটি বুঝতে আমাদের সাহায্য করার জন্য ছবি যোগ করুন।",
      // Step 4
      step4_title: "সমস্যার অবস্থান নিশ্চিত করুন",
      step4_subtext:
        "মানচিত্রে অবস্থানটি চিহ্নিত করুন যাতে আমরা এটি খুঁজে পেতে পারি।",
      step4_buttonUpdate: "অবস্থান আপডেট করুন",
      step4_buttonSelect: "মানচিত্রে নির্বাচন করুন",
      step4_locationAdded: "অবস্থান যোগ করা হয়েছে",
      // Step 5
      step5_title: "চূড়ান্ত পর্যালোচনা",
      step5_subtext:
        "আপনার রিপোর্ট জমা দেওয়ার আগে অনুগ্রহ করে নীচের বিবরণ পর্যালোচনা করুন।",
      step5_cardDetails: "রিপোর্টের বিবরণ",
      step5_cardDesc: "বিবরণ",
      step5_cardPhotos: "সংযুক্ত ছবি",
      step5_cardLocation: "অবস্থান",
      step5_rowTitle: "শিরোনাম",
      step5_rowCategory: "বিভাগ",
      step5_rowPriority: "অগ্রাধিকার",
      step5_rowAddress: "ঠিকানা",
      step5_rowCoords: "স্থানাঙ্ক",
      step5_noDesc: "কোনো বিবরণ দেওয়া হয়নি।",
      step5_noPhotos: "কোনো ছবি সংযুক্ত নেই।",
      step5_noLocation: "কোনো অবস্থান নির্বাচন করা হয়নি।",
      step5_photosAttached_one: "{{count}}টি ছবি সংযুক্ত",
      step5_photosAttached_other: "{{count}}টি ছবি সংযুক্ত",
      // Camera
      cameraProcessing: "ছবি প্রসেস করা হচ্ছে...",
      cameraProcessingSubtext:
        "ছবির অপ্টিমাইজেশন এবং মেটাডেটা অপসারণ করা হচ্ছে",
      // Audio
      audioAddVoiceNote: "একটি ভয়েস নোট যোগ করুন",
      audioInstructions:
        "সমস্যা সম্পর্কে আরও বিস্তারিত জানাতে আপনি একটি ভয়েস নোট যোগ করতে পারেন।",
      audioNoteRecorded: "ভয়েস নোট রেকর্ড করা হয়েছে।",
      audioPlay: "চালান",
      audioRerecord: "পুনরায় রেকর্ড করুন",

      // =================================================================
      // 5. Report Details Screen
      // =================================================================
      reportDetailsLoading: "রিপোর্ট লোড হচ্ছে...",
      reportDetailsNotFound: "রিপোর্ট পাওয়া যায়নি।",
      reportDetailsHistory: "ইতিহাস",
      reportDetailsComments: "মন্তব্য",

      // =================================================================
      // 6. Modals (Edit Profile, Badges, Language, Emergency)
      // =================================================================
      selectLanguage: "একটি ভাষা নির্বাচন করুন",
      english: "English",
      hindi: "हिन्दी (Hindi)",
      bengali: "বাংলা (Bengali)",
      editProfileTitle: "প্রোফাইল সম্পাদনা করুন",
      nameLabel: "নাম",
      newNamePlaceholder: "আপনার নতুন নাম লিখুন",
      newPasswordLabel: "নতুন পাসওয়ার্ড",
      newPasswordPlaceholder: "নতুন পাসওয়ার্ড লিখুন",
      editProfileConfirmPasswordLabel: "নতুন পাসওয়ার্ড নিশ্চিত করুন",
      editProfileConfirmPasswordPlaceholder: "আপনার পাসওয়ার্ড নিশ্চিত করুন",
      badgeCollectionTitle: "আপনার ব্যাজ সংগ্রহ",
      emergency_title: "জরুরী অগ্রাধিকার",
      emergency_body:
        "জরুরী রিপোর্টগুলি অবিলম্বে নিরাপত্তা ঝুঁকির জন্য যা فوری প্রতিক্রিয়া প্রয়োজন। আপনি কি নিশ্চিত যে এই সমস্যাটির জন্য জরুরি মনোযোগ প্রয়োজন?",

      // =================================================================
      // 7. Constants (Categories, Priorities, Templates, Statuses)
      // =================================================================
      // Statuses
      reportsStatusAll: "সব",
      reportsStatusReported: "রিপোর্ট করা হয়েছে",
      reportsStatusInProgress: "চলছে",
      reportsStatusResolved: "সমাধান হয়েছে",
      reportsStatusClosed: "বন্ধ",
      // Task Statuses
      task_status_pending: "মুলতুবি",
      task_status_pending_desc: "কাজ নির্ধারিত কিন্তু এখনও শুরু হয়নি",
      task_status_active: "সক্রিয়",
      task_status_active_desc: "কাজটি বর্তমানে কাজ করা হচ্ছে",
      task_status_completed: "সম্পন্ন",
      task_status_completed_desc: "কাজটি সফলভাবে সম্পন্ন হয়েছে",
      task_status_rejected: "প্রত্যাখ্যাত",
      task_status_rejected_desc: "কাজটি কর্মী দ্বারা প্রত্যাখ্যাত হয়েছে",
      // Categories
      category_publicWorks: "পাবলিক ওয়ার্কস",
      subcategory_potholes: "গর্ত",
      subcategory_road_maintenance: "রাস্তা রক্ষণাবেক্ষণ",
      subcategory_street_cleaning: "রাস্তা পরিষ্কার",
      subcategory_street_lighting: "রাস্তার আলো",
      subcategory_publicWorks_other: "অন্যান্য",
      category_utilities: "ইউটিলিটিস",
      subcategory_water_leak: "জল লিকেজ",
      subcategory_sewer_backup: " পয়ঃনিষ্কাশন ব্যবস্থা",
      subcategory_power_outage: "বিদ্যুৎ বিভ্রাট",
      subcategory_gas_leak: "গ্যাস লিকেজ",
      subcategory_utilities_other: "অন্যান্য",
      category_parksAndRec: "পার্ক ও বিনোদন",
      subcategory_playground_issue: "খেলার মাঠের সমস্যা",
      subcategory_park_maintenance: "পার্ক রক্ষণাবেক্ষণ",
      subcategory_tree_issue: "গাছের সমস্যা",
      subcategory_trail_maintenance: "ট্রেইল রক্ষণাবেক্ষণ",
      subcategory_parksAndRec_other: "অন্যান্য",
      category_publicSafety: "জননিরাপত্তা",
      subcategory_graffiti: "গ্রাফিতি",
      subcategory_abandoned_vehicle: "পরিত্যক্ত যানবাহন",
      subcategory_noise_complaint: "শব্দ দূষণের অভিযোগ",
      subcategory_illegal_parking: "অবৈধ পার্কিং",
      subcategory_publicSafety_other: "অন্যান্য",
      category_codeEnforcement: "কোড প্রয়োগ",
      subcategory_zoning_violation: "জোনিং লঙ্ঘন",
      subcategory_property_maintenance: "সম্পত্তি রক্ষণাবেক্ষণ",
      subcategory_unpermitted_construction: "অনুমতিহীন নির্মাণ",
      subcategory_signage_violation: "সাইনেজ লঙ্ঘন",
      subcategory_codeEnforcement_other: "অন্যান্য",
      category_other: "অন্যান্য",
      subcategory_general_feedback: "সাধারণ মতামত",
      subcategory_service_request: "নতুন পরিষেবা অনুরোধ",
      subcategory_information_request: "তথ্য অনুরোধ",
      subcategory_website_issue: "ওয়েবসাইট/অ্যাপ সমস্যা",
      subcategory_other_other: "অন্যান্য",
      // Priorities
      priority_Low_label: "নিম্ন",
      priority_Low_desc: "ছোটখাটো সমস্যা, সময়-সংবেদনশীল নয়।",
      priority_Medium_label: "মাঝারি",
      priority_Medium_desc: "সাধারণ সমস্যাগুলির প্রতি মনোযোগ প্রয়োজন।",
      priority_High_label: "উচ্চ",
      priority_High_desc: "দ্রুত মনোযোগ প্রয়োজন।",
      priority_Critical_label: "গুরুতর",
      priority_Critical_desc: "জরুরী নিরাপত্তা ঝুঁকি।",
      // Templates
      template_pothole_title: "গর্ত",
      template_pothole_desc: "এই স্থানে একটি বড় গর্ত আছে।",
      template_streetlight_title: "রাস্তার আলো বন্ধ",
      template_streetlight_desc: "রাস্তার আলো কাজ করছে না।",
      template_graffiti_title: "গ্রাফিতি",
      template_graffiti_desc: "একটি পাবলিক দেয়ালে গ্রাফিতি পাওয়া গেছে।",
      template_waterLeak_title: "জল লিকেজ",
      template_waterLeak_desc: "এই স্থানে জল লিকেজ হচ্ছে।",

      // =================================================================
      // 8. Validation & Alerts
      // =================================================================
      alertLoginFailedTitle: "লগইন ব্যর্থ হয়েছে",
      alertLoginFailedMessage:
        "অবৈধ শংসাপত্র। আপনার ইমেল এবং পাসওয়ার্ড চেক করুন।",
      alertRegisterFailedTitle: "নিবন্ধন ব্যর্থ হয়েছে",
      alertRegisterFailedMessage:
        "অ্যাকাউন্ট তৈরি করা যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।",
      alertLocationRequired:
        "সমস্যা রিপোর্ট করার জন্য লোকেশন অ্যাক্সেস প্রয়োজন। অনুগ্রহ করে সেটিংসে এটি সক্ষম করুন।",
      reportsErrorTitle: "ত্রুটি",
      reportsErrorBody:
        "রিপোর্ট লোড করা যায়নি। একটি ডাটাবেস ইনডেক্স প্রয়োজন হতে পারে। অনুগ্রহ করে একটি ত্রুটি বার্তার জন্য ডেভেলপার কনসোল চেক করুন যেখানে ইনডেক্স তৈরির লিঙ্ক রয়েছে।",
      reportsAlertMarkAsSolvedTitle: "সমাধান হিসাবে চিহ্নিত করুন",
      reportsAlertMarkAsSolvedBody:
        "আপনি কি নিশ্চিত যে এই রিপোর্টটি সমাধান হিসাবে চিহ্নিত করতে চান?",
      reportsAlertUpdateError: "রিপোর্টের অবস্থা আপডেট করা যায়নি।",
      reportsAlertConfirm: "নিশ্চিত করুন",
      reportsAlertDeleteTitle: "রিপোর্ট মুছুন",
      reportsAlertDeleteBody:
        "আপনি কি নিশ্চিত যে এই রিপোর্টটি স্থায়ীভাবে মুছতে চান? এই কাজটি আর ফেরানো যাবে না।",
      reportsAlertDeleteError: "রিপোর্ট মোছা যায়নি।",
      alert_uploadErrorTitle: "আপলোড ত্রুটি",
      alert_uploadErrorMessage:
        "ছবি আপলোড করতে ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
      alert_permissionTitle: "অনুমতি প্রয়োজন",
      alert_permissionMessage:
        "দুঃখিত, এটি কাজ করার জন্য আমাদের ক্যামেরা রোলের অনুমতি প্রয়োজন!",
      alert_reportSuccessTitle: "রিপোর্ট তৈরি হয়েছে",
      alert_reportSuccessMessage:
        "আপনার রিপোর্ট আইডি: {{reportId}} সহ সফলভাবে জমা দেওয়া হয়েছে",
      alert_genericErrorTitle: "একটি ত্রুটি ঘটেছে",
      alert_genericErrorMessage:
        "একটি অপ্রত্যাশিত ত্রুটি ঘটেছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।",
      cameraProcessingErrorTitle: "প্রসেসিং ত্রুটি",
      cameraProcessingErrorMessage:
        "ছবিটি প্রসেস করতে ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
      audioErrorPermission: "মাইক্রোফোন অ্যাক্সেস করার জন্য অনুমতি প্রয়োজন!",
      validation_selectCategory: "অনুগ্রহ করে একটি বিভাগ নির্বাচন করুন",
      validation_selectSubcategory: "অনুগ্রহ করে একটি উপবিভাগ নির্বাচন করুন",
      validation_addPhoto: "অনুগ্রহ করে অন্তত একটি ছবি যোগ করুন",
      validation_selectLocation: "অনুগ্রহ করে একটি অবস্থান নির্বাচন করুন",
      errorEmailRequired: "ইমেইল প্রয়োজন",
      errorEmailInvalid: "অনুগ্রহ করে একটি বৈধ ইমেল লিখুন",
      errorPasswordRequired: "পাসওয়ার্ড প্রয়োজন",
      errorPasswordLength: "পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে",
      errorConfirmPasswordRequired: "আপনার পাসওয়ার্ড নিশ্চিত করুন",
      errorPasswordsDoNotMatch: "পাসওয়ার্ড মেলে না",
      errorEmailOrPhone: "অনুগ্রহ করে একটি ইমেল বা ফোন নম্বর দিন",
      errorNameRequired: "নাম প্রয়োজন",
      errorNameLength: "নাম অন্তত ২ অক্ষরের হতে হবে",
      errorPhoneRequired: "ফোন নম্বর প্রয়োজন",
      errorPhoneInvalid: "অনুগ্রহ করে একটি বৈধ ফোন নম্বর লিখুন",

      // =================================================================
      // 9. Location Screen
      // =================================================================
      location_title: "অবস্থান নিশ্চিত করুন",
      location_enterCoordsTitle: "স্থানাঙ্ক লিখুন",
      location_latitudeLabel: "অক্ষাংশ",
      location_latitudePlaceholder: "উদাঃ, 28.6139",
      location_longitudeLabel: "দ্রাঘিমাংশ",
      location_longitudePlaceholder: "উদাঃ, 77.2090",
      location_confirmCoordsButton: "স্থানাঙ্ক নিশ্চিত করুন",
      location_dontKnowCoordsLink: "স্থানাঙ্ক জানেন না?",
      location_useCurrentLocationButton: "আমার বর্তমান অবস্থান ব্যবহার করুন",
      location_currentAddressLabel: "বর্তমান ঠিকানা: {{address}}",
      location_confirmAndGoBackButton: "নিশ্চিত করুন এবং ফিরে যান",
      location_modalTitle: "স্থানাঙ্ক খুঁজুন",
      location_modalBody: "মানচিত্র খুলতে নীচের লিঙ্কে ক্লিক করুন। সমস্যার অবস্থান খুঁজুন, তারপর অক্ষাংশ এবং দ্রাঘিমাংশ কপি করে ইনপুট ফিল্ডে পেস্ট করুন।",
      location_modalLink: "জিপিএস স্থানাঙ্ক মানচিত্র খুলুন",
      location_alertInvalidCoordsTitle: "অবৈধ স্থানাঙ্ক",
      location_alertInvalidCoordsBody: "অনুগ্রহ করে বৈধ অক্ষাংশ (-90 থেকে 90) এবং দ্রাঘিমাংশ (-180 থেকে 180) লিখুন।",

      // =================================================================
      // 10. About Us Screen
      // =================================================================
      about_title: "আমাদের সম্পর্কে",
      about_header: "আমাদের দল",
      about_subheader: "সিভিক রিপোর্টের পেছনের মানুষদের সাথে দেখা করুন",
      about_team_rizwan_bio: "ফুল স্ট্যাক ডেভেলপার, প্রজেক্ট লিড",
      about_team_rizwan_work: "প্রকল্পের নেতৃত্ব দিয়েছেন এবং সিটিজেন ও অ্যাডমিন উভয় প্ল্যাটফর্মের জন্য ফুল-স্ট্যাক অ্যাপ্লিকেশন তৈরি করেছেন।",
      about_team_suhani_bio: "ফ্রন্টএন্ড ডেভেলপার, কো-লিড",
      about_team_suhani_work: "অ্যাডমিন পোর্টালের ফ্রন্টএন্ড ডেভেলপমেন্টে অবদান রেখেছেন।",
      about_team_mriganka_bio: "ব্যাকএন্ড ডেভেলপার",
      about_team_mriganka_work: "অ্যাডমিন পোর্টালের ব্যাকএন্ড ডেভেলপমেন্টে অবদান রেখেছেন।",
      about_team_mahika_bio: "ফুল স্ট্যাক ডেভেলপার",
      about_team_mahika_work: "সিটিজেন অ্যাপের ব্যাকএন্ড ডেভেলপমেন্টে অবদান রেখেছেন।",
      about_team_apurba_bio: "ফ্রন্টএন্ড ডেভেলপার",
      about_team_apurba_work: "সিটিজেন অ্যাপের ফ্রন্টএন্ড ডেভেলপমেন্টে অবদান রেখেছেন।",
      about_team_subhrajeet_bio: "ফ্রন্টএন্ড ডেভেলপার",
      about_team_subhrajeet_work: "অ্যাডমিন পোর্টালের ফ্রন্টএন্ড ডেভেলপমেন্টে অবদান রেখেছেন।",

      // =================================================================
      // 11. Help & Support Screen
      // =================================================================
      help_title: "সহায়তা এবং সমর্থন",
      help_video_title: "ভিডিও টিউটোরিয়াল",
      help_video_link: "কিভাবে একটি রিপোর্ট জমা দেবেন",
      help_video_subtitle: "আমাদের ধাপে ধাপে নির্দেশিকা দেখুন।",
      help_faq_title: "সচরাচর জিজ্ঞাস্য প্রশ্ন",
      help_faq1_question: "আমি কিভাবে একটি নতুন রিপোর্ট জমা দেব?",
      help_faq1_answer: "'হোম' স্ক্রিনে যান এবং 'একটি নতুন সমস্যা রিপোর্ট করুন'-এ আলতো চাপুন। প্রয়োজনীয় বিবরণ পূরণ করুন, সম্ভব হলে একটি ছবি সংযুক্ত করুন এবং অবস্থান নিশ্চিত করুন। অবশেষে, 'জমা দিন' বোতামে আলতো চাপুন।",
      help_faq2_question: "আমি কিভাবে আমার রিপোর্টের অবস্থা ট্র্যাক করতে পারি?",
      help_faq2_answer: "নীচের মেনু থেকে 'রিপোর্ট' ট্যাবে যান। আপনি আপনার জমা দেওয়া সমস্ত রিপোর্টের একটি তালিকা তাদের বর্তমান অবস্থা সহ দেখতে পাবেন (যেমন, রিপোর্ট করা হয়েছে, প্রক্রিয়াধীন, সমাধান হয়েছে)।",
      help_faq3_question: "আমার ব্যক্তিগত তথ্য কি গোপন রাখা হয়?",
      help_faq3_answer: "হ্যাঁ। আপনি আপনার প্রোফাইল সেটিংসে 'নামবিহীন রিপোর্টিং' সক্ষম করে বেনামে রিপোর্ট জমা দিতে পারেন। আরও বিস্তারিত জানার জন্য, অনুগ্রহ করে আমাদের গোপনীয়তা নীতি পর্যালোচনা করুন।",
      help_contact_title: "এখনও সাহায্য প্রয়োজন?",
      help_contact_link: "সহায়তার সাথে যোগাযোগ করুন",

      // =================================================================
      // 12. Privacy Policy Screen
      // =================================================================
      privacy_title: "গোপনীয়তা নীতি",
      privacy_last_updated: "শেষ আপডেট: {{date}}",
      privacy_intro_title: "ভূমিকা",
      privacy_intro_body: "সিভিক রিপোর্টে স্বাগতম। আমরা আপনার গোপনীয়তা রক্ষা করতে প্রতিশ্রুতিবদ্ধ। আপনি যখন আমাদের মোবাইল অ্যাপ্লিকেশন ব্যবহার করেন তখন আমরা কীভাবে আপনার তথ্য সংগ্রহ, ব্যবহার, প্রকাশ এবং সুরক্ষিত করি তা এই গোপনীয়তা নীতি ব্যাখ্যা করে।",
      privacy_collect_title: "আমরা যে তথ্য সংগ্রহ করি",
      privacy_collect_body: "আমরা বিভিন্ন উপায়ে আপনার সম্পর্কে তথ্য সংগ্রহ করতে পারি। অ্যাপ্লিকেশনের মাধ্যমে আমরা যে তথ্য সংগ্রহ করতে পারি তার মধ্যে আপনার নাম এবং ইমেলের মতো ব্যক্তিগত ডেটা, রিপোর্ট ট্যাগ করার জন্য অবস্থানের ডেটা এবং রিপোর্ট জমা দেওয়ার সময় আপনি স্বেচ্ছায় দেওয়া ফটোগুলি অন্তর্ভুক্ত রয়েছে।",
      privacy_use_title: "আমরা আপনার তথ্য কীভাবে ব্যবহার করি",
      privacy_use_body: "সঠিক তথ্য থাকা আমাদের আপনাকে একটি মসৃণ, দক্ষ এবং কাস্টমাইজড অভিজ্ঞতা প্রদান করতে দেয়। বিশেষত, আমরা আপনার নাগরিক রিপোর্টগুলি উপযুক্ত পৌর কর্তৃপক্ষের কাছে ফরোয়ার্ড করতে এবং আপনাকে স্ট্যাটাস আপডেট সম্পর্কে অবহিত করতে অ্যাপ্লিকেশনের মাধ্যমে আপনার সম্পর্কে সংগৃহীত তথ্য ব্যবহার করতে পারি।",
      privacy_sharing_title: "ডেটা শেয়ারিং এবং প্রকাশ",
      privacy_sharing_body: "আমরা কিছু পরিস্থিতিতে আপনার সম্পর্কে সংগৃহীত তথ্য শেয়ার করতে পারি। আপনি যে সমস্যাগুলি রিপোর্ট করেন তা সমাধান করার জন্য আপনার তথ্য পৌর সংস্থা এবং সরকারী সংস্থাগুলির কাছে প্রকাশ করা হতে পারে। আপনি যদি বেনামী রিপোর্টিং বেছে নেন, তাহলে আপনার ব্যক্তিগত শনাক্তকরণযোগ্য তথ্য শেয়ার করা হবে না।",
      privacy_security_title: "ডেটা সুরক্ষা",
      privacy_security_body: "আমরা আপনার ব্যক্তিগত তথ্য রক্ষা করতে সাহায্য করার জন্য প্রশাসনিক, প্রযুক্তিগত এবং শারীরিক নিরাপত্তা ব্যবস্থা ব্যবহার করি। যদিও আমরা আপনার দ্বারা প্রদত্ত ব্যক্তিগত তথ্য সুরক্ষিত করার জন্য যুক্তিসঙ্গত পদক্ষেপ নিয়েছি, অনুগ্রহ করে সচেতন থাকুন যে কোনও নিরাপত্তা ব্যবস্থা নিখুঁত বা দুর্ভেদ্য নয়।",
      privacy_contact_title: "যোগাযোগ করুন",
      privacy_contact_body: "এই গোপনীয়তা নীতি সম্পর্কে আপনার যদি প্রশ্ন বা মন্তব্য থাকে, অনুগ্রহ করে আমাদের সাথে যোগাযোগ করুন:",

      // =================================================================
      // 13. Achievement System (Home Screen)
      // =================================================================
      achievements_title: "আপনার অর্জন",
      achievements_level: "স্তর {{level}}",
      achievements_resolvedReports_one: "{{count}}টি সমাধান করা রিপোর্ট",
      achievements_resolvedReports_other: "{{count}}টি সমাধান করা রিপোর্ট",
      achievements_none: "এখনও কোন অর্জন নেই। রিপোর্ট করতে থাকুন!",
      achievements_nextGoal: "পরবর্তী লক্ষ্য: {{count}}টি রিপোর্টে স্তর {{level}}",

      // =================================================================
      // 14. Audio Recorder Component
      // =================================================================
      audio_transcribing: "প্রতিলিপি করা হচ্ছে...",

      // =================================================================
      // 15. Camera View
      // =================================================================
      camera_loading: "ক্যামেরা লোড হচ্ছে...",
      camera_accessRequired: "ক্যামেরা অ্যাক্সেস প্রয়োজন",
      camera_accessRequiredBody: "আপনার রিপোর্টের জন্য ছবি তুলতে আমাদের আপনার ক্যামেরা অ্যাক্সেস প্রয়োজন",
      camera_grantPermission: "অনুমতি দিন",
      camera_errorTitle: "ক্যামেরা ত্রুটি",
      camera_errorMessage: "ছবি তুলতে ব্যর্থ। অনুগ্রহ করে আবার চেষ্টা করুন।",
      camera_guidelineText: "সমস্যাটি ফ্রেমের মধ্যে রাখুন",
      camera_instructionText: "ছবি তুলতে ট্যাপ করুন",
    },
  },
};

i18next.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

export default i18next;
/* ============================================
   LEAP Business Solutions – Gazette Notifications data
   Add a new object to the top of this array for each new
   notification. Newest first. Dates in YYYY-MM-DD.
   ============================================ */
const NOTIFICATIONS = [
  {
    title: "EPFO Extends VISHWAS 2026 Scheme up to 28 June 2027",
    tag: "PF / EPFO",
    region: "Central",
    releasedDate: "2026-12-23",
    effectiveDate: null,
    excerpt: "EPFO has extended the validity of VISHWAS, 2026, notified by G.S.R. 525(E) dated 29 June 2026, by six months, up to 28 June 2027. Field offices are asked to follow up with establishments that have pending litigation or finalised but unpaid Section 14B damages orders, and applications returned for correction can be resubmitted. See the scheme notification for eligibility and settlement terms.",
    downloadUrl: "/assets/notifications/epfo-vishwas-2026-extension-23dec2026.pdf",
    source: "Employees' Provident Fund Organisation, Head Office, No. Compliance/Vishwas 2026/E-954704/2093 dated 23 December 2026"
  },
  {
    title: "Maharashtra Notifies 24 Public Holidays for 2027",
    tag: "Holidays",
    region: "Maharashtra",
    releasedDate: "2026-12-21",
    effectiveDate: "2027-01-01",
    excerpt: "Maharashtra has declared 24 public holidays for 2027, including Chhatrapati Shivaji Maharaj Jayanti on 19 February, Gudi Padwa on 7 April, Maharashtra Day on 1 May and Diwali on 29 and 30 October. 1 April is a holiday for banks only, and a separate notification adds Bhaubeej on 31 October for State Government offices.",
    link: "/knowledge/holidays-2027/",
    linkLabel: "Open Holiday List 2027",
    downloadUrl: "/assets/notifications/holidays-2027/maharashtra-holidays-2027.pdf",
    source: "General Administration Department, Government of Maharashtra, Notification No. Sarvasu-1126/C.R.146/Japuk (29), 21 December 2026"
  },
  {
    title: "Draft: Himachal Pradesh Code on Wages Rules, 2026",
    tag: "Labour Codes",
    region: "Himachal Pradesh",
    releasedDate: "2026-12-18",
    effectiveDate: null,
    excerpt: "This is a draft and is not in force. Himachal Pradesh proposes an eight-hour normal working day, a wage slip on or before payment of wages, and three registers in Forms I, IV and IX. Objections and suggestions can be sent to the Directorate of Labour and Employment, Shimla within 45 days of publication.",
    link: "/labour-codes.html",
    linkLabel: "Labour Codes Guide",
    downloadUrl: "/assets/notifications/himachal-pradesh-draft-code-on-wages-rules-2026.pdf",
    source: "Rajpatra Himachal Pradesh, 18 December 2026, Notification No. LEP/A003/13/2025 dated 17 December 2026"
  },
  {
    title: "Holiday Lists for 2027: 20 States and UTs in One Table",
    tag: "Holidays",
    region: "Multiple States",
    releasedDate: "2026-12-16",
    effectiveDate: "2027-01-01",
    excerpt: "We have put the official 2027 holiday lists of 20 states and Union Territories and the Central Government in one table. They include Gujarat, Karnataka, Tamil Nadu, Delhi, Goa, Haryana, Rajasthan, Telangana and West Bengal. General and optional holidays are marked, and each original notification can be downloaded.",
    link: "/knowledge/holidays-2027/",
    linkLabel: "Open Holiday List 2027",
    source: "Official notifications of the governments concerned, July to December 2026"
  },
  {
    title: "Rajasthan Revises Its 2027 Bank Holiday List",
    tag: "Holidays",
    region: "Rajasthan",
    releasedDate: "2026-12-15",
    effectiveDate: "2027-01-01",
    excerpt: "The Finance Department has declared 15 public holidays for 2027 under the Negotiable Instruments Act, 1881. This order replaces the one dated 14 December 2026. 1 April is the annual bank closing day. State Government offices follow a separate list.",
    link: "/knowledge/holidays-2027/",
    linkLabel: "Open Holiday List 2027",
    downloadUrl: "/assets/notifications/holidays-2027/rajasthan-bank-holidays-2027.pdf",
    source: "Finance (Ways and Means) Department, Government of Rajasthan, No. F.16(1)Vi.Ma./2024 dated 15 December 2026"
  },
  {
    title: "Chandigarh Notifies Final Rules under Three Labour Codes",
    tag: "Labour Codes",
    region: "Chandigarh",
    releasedDate: "2026-12-15",
    effectiveDate: null,
    excerpt: "Chandigarh has published its final Code on Wages Rules (10 December 2026), Social Security Rules (12 December 2026) and Occupational Safety, Health and Working Conditions Rules (15 December 2026). Each came into force on its date of publication.",
    link: "/labour-codes.html",
    linkLabel: "Labour Codes Guide",
    downloads: [
      {
        url: "/assets/notifications/chandigarh-code-on-wages-rules-2026.pdf",
        label: "Wages Rules"
      },
      {
        url: "/assets/notifications/chandigarh-social-security-rules-2026.pdf",
        label: "Social Security Rules"
      },
      {
        url: "/assets/notifications/chandigarh-osh-rules-2026.pdf",
        label: "OSH Rules"
      }
    ],
    source: "Chandigarh Administration Gazette Nos. 149, 151 and 153, December 2026"
  },
  {
    title: "Tripura Revises Minimum Wages from 1 October 2026",
    tag: "Minimum Wages",
    region: "Tripura",
    releasedDate: "2026-12-14",
    effectiveDate: "2026-10-01",
    excerpt: "Tripura has raised the Variable Dearness Allowance for 12 scheduled employments. In Shops and Establishments the monthly minimum is now ₹9,959 for skilled, ₹8,905 for semi-skilled and ₹8,118 for unskilled workers. The rates apply from 1 October 2026, so check whether a difference is payable for the months already paid.",
    link: "/knowledge/minimum-wages/",
    linkLabel: "See Minimum Wages",
    downloads: [{"url": "/assets/notifications/tripura-shops-vda-oct2026.pdf", "label": "Shops and Establishments"}, {"url": "/assets/notifications/tripura-minimum-wages-vda-oct2026.pdf", "label": "Other Employments"}],
    source: "Labour Department, Government of Tripura, notifications dated 8 December 2026, Tripura Gazette, December 2026"
  },
  {
    title: "Gurugram Asks All Organisations for the 2026 POSH Annual Report",
    tag: "POSH",
    region: "Haryana",
    releasedDate: "2026-12-14",
    effectiveDate: null,
    excerpt: "The District Officer, Gurugram has written to all government and private organisations asking for the annual report under the POSH Act for January to December 2026, along with answers to a detailed compliance checklist.",
    link: "/blog/posh-annual-report-2026-checklist/",
    linkLabel: "See What to Prepare",
    downloadUrl: "/assets/notifications/gurugram-posh-compliance-checklist-dec2026.pdf",
    source: "D.O. Nos. 122 and 123, Additional Deputy Commissioner, Gurugram"
  },
  {
    title: "ESIC Sets a 15-Day Limit for Resolving Grievances",
    tag: "ESIC",
    region: "Central",
    releasedDate: "2026-12-11",
    effectiveDate: null,
    excerpt: "ESIC Headquarters has issued a modified procedure for grievances. Complaints and appeals are to be resolved within 15 days, with up to 21 days only in exceptional cases. Each office must display the name and contact details of its grievance officer. Complaints can be lodged on CPGRAMS, the ESIC website, by email, by post or in person.",
    link: "/contact.html",
    linkLabel: "Need Help with ESIC?",
    downloadUrl: "/assets/notifications/esic-grievance-sop-11dec2026.pdf",
    source: "ESIC Headquarters, No. PG-01/41/2022-PG dated 11 December 2026"
  },
  {
    title: "Karnataka Removes Renewal of Shops and Establishments Registration",
    tag: "Shops & Establishments",
    region: "Karnataka",
    releasedDate: "2026-12-10",
    effectiveDate: null,
    excerpt: "Registrations under the Karnataka Shops and Commercial Establishments Act, 1961 now stay valid until the establishment closes. Labour Inspectors have been told not to issue renewal notices, and pending renewals are to be closed on the portal.",
    link: "/blog/karnataka-shops-registration-renewal-removed/",
    linkLabel: "Read Full Update",
    downloadUrl: "/assets/notifications/karnataka-shops-renewal-removed-circular-10dec2026.pdf",
    source: "Circular of the Commissioner of Labour, Karnataka, dated 10 December 2026"
  },
  {
    title: "Delhi Names the Authorities under the Industrial Relations Code",
    tag: "Labour Codes",
    region: "Delhi",
    releasedDate: "2026-12-08",
    effectiveDate: "2026-12-08",
    excerpt: "Delhi has named the officers who will act under the Industrial Relations Code, 2020. The Labour Commissioner is the Registrar of Trade Unions. Additional, Joint and Deputy Labour Commissioners certify standing orders, and Inspecting Officers can also act as Conciliation Officers.",
    link: "/labour-codes.html",
    linkLabel: "Labour Codes Guide",
    downloadUrl: "/assets/notifications/delhi-ir-code-authorities-dec2026.pdf",
    source: "Delhi Gazette, Extraordinary, Part IV, No. 373 dated 8 December 2026"
  },
  {
    title: "Delhi Notifies Industrial Relations Rules, 2026",
    tag: "Labour Codes",
    region: "Delhi",
    releasedDate: "2026-12-08",
    effectiveDate: "2026-12-08",
    excerpt: "The Industrial Relations (Delhi) Rules, 2026 are in force from 8 December 2026. They cover works committees, grievance redressal committees, negotiating unions and dispute procedures, and replace the Delhi Trade Union Regulations, 1927.",
    link: "/labour-codes.html",
    linkLabel: "Labour Codes Guide",
    downloadUrl: "/assets/notifications/delhi-industrial-relations-rules-2026.pdf",
    source: "Delhi Gazette, Extraordinary, Part IV, No. 371 dated 8 December 2026"
  },
  {
    title: "Draft: New Inspection Scheme for EPFO and ESIC",
    tag: "Inspections",
    region: "Central",
    releasedDate: "2026-12-04",
    effectiveDate: null,
    excerpt: "This is a draft and is not in force. G.S.R. 1034(E) proposes risk scores, web-based inspections first, and a two-year gap between random inspections of the same establishment. Objections and suggestions can be sent within 45 days of publication.",
    link: "/blog/draft-inspection-scheme-2026/",
    linkLabel: "Read Full Update",
    downloadUrl: "/assets/notifications/draft-fci-scheme-epfo-esic-gsr1034-4dec2026.pdf",
    source: "Gazette of India G.S.R. 1034(E), Ministry of Labour & Employment, 4 December 2026"
  },
  {
    title: "Apprenticeship Rules Amended: New Trades Added",
    tag: "Apprenticeship",
    region: "Central",
    releasedDate: "2026-12-03",
    effectiveDate: "2026-12-03",
    excerpt: "The Apprenticeship (Amendment) Rules, 2026 update the list of trades in Schedule I of the Apprenticeship Rules, 1992. New trades include Finance Assistant, Industrial Internet of Things Technician, Artificial Intelligence Programming Assistant and Drone Technician-cum-Operator. Entries for many existing trades are also revised.",
    link: "/contact.html",
    linkLabel: "Need Help with Apprentices?",
    downloadUrl: "/assets/notifications/apprenticeship-amendment-rules-2026.pdf",
    source: "Ministry of Skill Development and Entrepreneurship, G.S.R. 1029(E) dated 3 December 2026"
  },
  {
    title: "Jharkhand Notifies Public Holidays for 2027",
    tag: "Holidays",
    region: "Jharkhand",
    releasedDate: "2026-12-02",
    effectiveDate: "2027-01-01",
    excerpt: "Jharkhand has declared 23 holidays for 2027 under the Negotiable Instruments Act, 1881 and 18 more by executive order for State Government and revenue offices. They include Sarhul on 9 April, Karma Puja on 11 September and Chhath Puja on 4 and 5 November. 1 April is a holiday for banks only.",
    link: "/knowledge/holidays-2027/",
    linkLabel: "Open Holiday List 2027",
    downloadUrl: "/assets/notifications/holidays-2027/jharkhand-holidays-2027.pdf",
    source: "Jharkhand Gazette Extraordinary No. 571 dated 2 December 2026"
  },
  {
    title: "Draft: New Inspection Scheme for Central Labour Commissioner Establishments",
    tag: "Inspections",
    region: "Central",
    releasedDate: "2026-12-02",
    effectiveDate: null,
    excerpt: "This is a draft and is not in force. G.S.R. 1026(E) proposes randomised, risk-based inspections for establishments under the Central Government, with a one-year cooling-off period and a 30-day improvement notice. Objections and suggestions can be sent within 45 days of publication.",
    link: "/blog/draft-inspection-scheme-2026/",
    linkLabel: "Read Full Update",
    downloadUrl: "/assets/notifications/draft-fci-scheme-clc-central-gsr1026-2dec2026.pdf",
    source: "Gazette of India G.S.R. 1026(E), Ministry of Labour & Employment, 2 December 2026"
  },
  {
    title: "Maharashtra Notifies Final Industrial Relations and Social Security Rules",
    tag: "Labour Codes",
    region: "Maharashtra",
    releasedDate: "2026-12-01",
    effectiveDate: "2026-12-01",
    excerpt: "Maharashtra has published two final rule sets under the Labour Codes: the Maharashtra Industrial Relations Rules, 2026 and the Social Security (Maharashtra) Rules, 2026. They replace the state's earlier rules on industrial disputes, standing orders, trade unions, gratuity, maternity benefit and employees' compensation.",
    link: "/blog/maharashtra-labour-code-rules-2026/",
    linkLabel: "Read Full Update",
    downloads: [
      {
        url: "/assets/notifications/maharashtra-industrial-relations-rules-2026-1dec2026.pdf",
        label: "Industrial Relations Rules"
      },
      {
        url: "/assets/notifications/maharashtra-social-security-rules-2026-1dec2026.pdf",
        label: "Social Security Rules"
      }
    ],
    source: "Maharashtra Government Gazette, Extraordinary, Part I-L, Nos. 102 and 103 dated 1 December 2026"
  },
  {
    title: "EPFO Board Approves Easier Withdrawals and a Systematic Withdrawal Plan",
    tag: "PF / EPFO",
    region: "Central",
    releasedDate: "2026-11-19",
    effectiveDate: null,
    excerpt: "The 240th meeting of the Central Board of Trustees approved cutting the minimum balance from 25% to 10%, cutting the wait for final withdrawal from 12 months to 2 months, and letting retiring members draw their PF in instalments. The Scheme amendment has not been notified yet, so current rules continue.",
    link: "/blog/epf-withdrawal-changes-cbt-240/",
    linkLabel: "Read Full Update",
    downloadUrl: "/assets/notifications/epfo-cbt-240-press-release-19nov2026.pdf",
    source: "PIB Delhi, Ministry of Labour & Employment, 19 November 2026"
  },
  {
    title: "EPFO Bars Blanket Freezing of Bank Accounts",
    tag: "PF / EPFO",
    region: "Central",
    releasedDate: "2026-11-18",
    effectiveDate: null,
    excerpt: "EPFO Head Office has directed its field offices that attachment orders must name the account and the amount, stay within the dues outstanding, and end once the amount is paid. One order cannot cover all accounts or all property of an establishment.",
    link: "/blog/epfo-bank-account-attachment-guidelines/",
    linkLabel: "Read Full Update",
    downloadUrl: "/assets/notifications/epfo-attachment-guidelines-circular-18nov2026.pdf",
    source: "EPFO Head Office Circular dated 18 November 2026"
  },
  {
    title: "Maharashtra Notifies Final Wages Rules, 2026",
    tag: "Labour Codes",
    region: "Maharashtra",
    releasedDate: "2026-11-05",
    effectiveDate: "2026-11-05",
    excerpt: "The Maharashtra Wages Rules, 2026 are in force from 5 November 2026. They replace the 1963 state rules on minimum wages and payment of wages, and prescribe new registers, wage slip timing, weekly rest and deduction limits.",
    link: "/blog/maharashtra-labour-code-rules-2026/",
    linkLabel: "Read Full Update",
    downloadUrl: "/assets/notifications/maharashtra-wages-rules-2026-5nov2026.pdf",
    source: "Maharashtra Government Gazette, Extraordinary, Part I-L, No. 98 dated 5 November 2026"
  },
  {
    title: "PMVBRY: Second Instalment Goes to the PF Account with a 777-Day Lock-in",
    tag: "PF / EPFO",
    region: "Central",
    releasedDate: "2026-10-19",
    effectiveDate: null,
    excerpt: "The Labour Ministry has decided how the second instalment under Part A of the Pradhan Mantri Viksit Bharat Rojgar Yojana will be paid. It will be credited to the employee's PF account through a separate ledger, locked in for at least 777 days, and then paid to the member's bank account.",
    link: "/contact.html",
    linkLabel: "Ask Us About PMVBRY",
    downloadUrl: "/assets/notifications/pmvbry-second-instalment-om-19oct2026.pdf",
    source: "Office Memorandum No. G-20025/13/2021-SS-II(part) dated 19 October 2026, Ministry of Labour & Employment"
  },
  {
    title: "EPFO Extends September 2026 ECR Filing and Remittance Due Date to 31 October 2026",
    tag: "PF / EPFO",
    region: "Central",
    releasedDate: "2026-10-13",
    effectiveDate: null,
    excerpt: "EPFO Head Office circular dated 13 October 2026 extends the due date for filing the Electronic Challan-cum-Return (ECR) and remitting the contributions for the wage month of September 2026 from 15 October 2026 to 31 October 2026. The circular cites the difficulties employers reported after the wage ceiling revision took effect on 17 September 2026. The extension is confined to the September 2026 wage month and is not a general extension for any other month.",
    link: "/calculators/epf-wage-ceiling/",
    linkLabel: "Open the Wage Ceiling Calculator",
    downloadUrl: "/assets/notifications/epfo-ecr-sep2026-due-date-extended-circular-13oct2026.pdf",
    source: "EPFO Head Office, Compliance Division, Circular No. Compliance/AnnAcPlan/2022-23/RationalizationofECR-Part(1)/e-704368 dated 13 October 2026"
  },
  {
    title: "EPFO Circulates 48-Question FAQ on the Wage Ceiling Revision",
    tag: "PF / EPFO",
    region: "Central",
    releasedDate: "2026-09-30",
    effectiveDate: "2026-09-17",
    excerpt: "EPFO's Head Office FAQ on the ₹25,000 wage ceiling, circulated through the Zonal Office to the Regional Office, Mumbai (Bandra), vide Note No. MH/BAN/Co-Ord/2026-27/182 dated 30 September 2026. Confirms the September split-month treatment, ECR filing, and enrolment of newly eligible employees. All 48 questions are reproduced and searchable on our Govt. FAQs page.",
    link: "/govt-faqs/",
    linkLabel: "Browse All 48 FAQs",
    downloadUrl: "/assets/notifications/epfo-wage-ceiling-faqs-ro-mumbai-30sep2026.pdf",
    source: "EPFO Regional Office, Mumbai (Bandra), Note No. MH/BAN/Co-Ord/2026-27/182 dated 30 September 2026"
  },
  {
    title: "EPS Amended: Some EPF-Only Members Now Qualify for Pension Too",
    tag: "EPS / Pension",
    region: "Central",
    releasedDate: "2026-09-25",
    effectiveDate: "2026-09-17",
    excerpt: "Gazette Notification G.S.R. 847(E) amends the Employees' Pension Scheme, 2026. An employee who is an EPF member but was never enrolled in EPS now qualifies for EPS membership too, if their wage on 17 September 2026 is at or below the new ₹25,000 ceiling. Effective retroactively from 17 September 2026, the same day as the wage ceiling hike.",
    link: "/blog/eps-amendment-2026/",
    linkLabel: "Read Full Update",
    downloadUrl: "/assets/notifications/eps-2026-para7-amendment-gsr847.pdf",
    source: "Gazette of India G.S.R. 847(E), Ministry of Labour & Employment"
  },
  {
    title: "EPFO Wage Ceiling Officially Notified at ₹25,000",
    tag: "PF / EPFO",
    region: "Central",
    releasedDate: "2026-09-17",
    effectiveDate: "2026-09-17",
    excerpt: "Gazette Notification S.O. 5109(E) dated 17 September 2026 makes it official: the EPF statutory wage ceiling rises from ₹15,000 to ₹25,000 per month, effective the same day, superseding S.O. 2702(E) dated 29 May 2026.",
    link: "/blog/epfo-2026/",
    linkLabel: "Read Full Update",
    downloads: [
      { url: "/assets/notifications/epfo-gazette-so-5109-2026.pdf", label: "Gazette Notification" },
      { url: "/assets/notifications/epfo-press-release-17sep2026.pdf", label: "EPFO Press Release" }
    ],
    source: "Gazette of India S.O. 5109(E); EPFO Regional Office Thane South (Ghatkopar)"
  },
  {
    title: "West Bengal Revises Professional Tax Slabs from 1 October 2026",
    tag: "Professional Tax",
    region: "West Bengal",
    releasedDate: "2026-09-16",
    effectiveDate: "2026-10-01",
    excerpt: "The new schedule exempts monthly salaries up to ₹20,000 and sets a top rate of ₹208 a month above ₹1,00,000. New rates for professionals, traders and the fixed-rate list apply from 1 April 2027.",
    link: "/blog/west-bengal-professional-tax-october-2026/",
    linkLabel: "Read Full Update",
    downloadUrl: "/assets/notifications/west-bengal-professional-tax-schedule-16sep2026.pdf",
    source: "Kolkata Gazette, Notification No. 1607-F.T. dated 16 September 2026"
  },
  {
    title: "Cabinet Approves EPFO Wage Ceiling Hike to ₹25,000",
    tag: "PF / EPFO",
    region: "Central",
    releasedDate: "2026-09-16",
    effectiveDate: null,
    excerpt: "Union Cabinet approved raising the EPFO wage ceiling for mandatory coverage from ₹15,000 to ₹25,000 per month. Over 51 lakh additional employees are expected to come under mandatory PF, Pension, and EDLI coverage once formally notified.",
    link: "/blog/epfo-2026/",
    linkLabel: "Read Full Update",
    downloadUrl: "/assets/notifications/epfo-wage-ceiling-25000-2026.pdf",
    source: "PIB Delhi, Ministry of Labour & Employment"
  },
  {
    title: "Maharashtra Brings Professional Tax Due Dates Forward to the 15th",
    tag: "Professional Tax",
    region: "Maharashtra",
    releasedDate: "2026-02-28",
    effectiveDate: null,
    excerpt: "Maharashtra has amended Rule 11(3) of its Professional Tax Rules. Monthly returns and payments that were due on the last date are now due on the 15th day, and the annual date moves from 31 March to 15 March.",
    link: "/knowledge/professional-tax/",
    linkLabel: "Professional Tax Reference",
    downloadUrl: "/assets/notifications/maharashtra-pt-due-dates-notification-28feb2026.pdf",
    source: "Maharashtra Finance Department, Notification No. 2026/C.R.4/Taxation-3 dated 28 February 2026"
  },
  {
    title: "Madhya Pradesh Raises Employer Contribution to the Labour Welfare Fund",
    tag: "LWF",
    region: "Madhya Pradesh",
    releasedDate: "2026-01-30",
    effectiveDate: "2026-01-30",
    excerpt: "The employer contribution goes from ₹30 to ₹50 and the employer minimum from ₹1,500 to ₹2,500, under section 9 of the Madhya Pradesh Shram Kalyan Nidhi Adhiniyam, 1982.",
    link: "/knowledge/labour-welfare-fund/",
    linkLabel: "Open LWF rates",
    downloadUrl: "/assets/notifications/madhya-pradesh-lwf-amendment-2026.pdf",
    source: "Labour Department, Government of Madhya Pradesh, Notification No. LAB-8-0003-2025-Sec-1-XVI(LAB) dated 28 January 2026, Madhya Pradesh Gazette dated 30 January 2026",
  },
  {
    title: "West Bengal Fixes Employer Contribution to the Labour Welfare Fund at ₹30",
    tag: "LWF",
    region: "West Bengal",
    releasedDate: "2024-12-02",
    effectiveDate: "2024-01-01",
    excerpt: "The employer contribution is ₹30 and the employee contribution stays ₹3 for each half-year ending 30 June and 31 December. It applies from 1 January 2024.",
    link: "/knowledge/labour-welfare-fund/",
    linkLabel: "Open LWF rates",
    downloadUrl: "/assets/notifications/west-bengal-lwf-rates-2024.pdf",
    source: "Labour Department, Government of West Bengal, Notification No. Labr/576641/2024/(LC-LW/MW) dated 19 November 2024, Kolkata Gazette Extraordinary dated 2 December 2024",
  }
];

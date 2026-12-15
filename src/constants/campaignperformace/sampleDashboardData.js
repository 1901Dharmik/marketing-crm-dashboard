  export const kpiData = [
    {
      title: "Campaigns",
      value: 24,
      change: "+12.5%",
      isPositive: true,
      changeLabel: "vs last month",
    },
    {
      title: "Messages Sent",
      value: 18,
      change: "+5.2%",
      isPositive: true,
      changeLabel: "vs last month",
    },
    {
      title: "Read Rate",
      value: "125.4K",
      change: "+8.3%",
      isPositive: true,
      changeLabel: "vs last month",
    },
    {
      title: "Clicks",
      value: "3.2%",
      change: "-10%",
      isPositive: false,
      changeLabel: "vs last month",
    },
    {
      title: "Engagement Rate",
      value: "3.2%",
      change: "-10%",
      isPositive: false,
      changeLabel: "vs last month",
      showTooltip: true,
      tooltipContent:"The percentage of users who converted after seeing your campaign ads.",
    },
  ];
   export const campaignInsights = [
    "Customers read more evening messages than morning messages.",
    "Discount campaigns generate the highest clicks.",
    "BOGO offers get high reads but low clicks, etc."
  ];

export const conversionFunnelData = [
    { name: "Sent", value: 100000 },
    { name: "Delivered", value: 50000 },
    { name: "Read", value: 20000 },
    { name: "Clicked", value: 10000 },
  ];

// Campaign Details Page - Conversion Funnel Data
export const campaignDetailsFunnelData = [
  { name: "Sent", value: 100000 },
  { name: "Delivered", value: 50000 },
  { name: "Read", value: 20000 },
  { name: "Clicked", value: 10000 },
];

// Campaign Details Page - Performance Over Time Data
export const campaignDetailsPerformanceData = {
  sent: [62, 80, 78, 50, 55, 65, 99, 76, 82, 77, 15, 42, 45, 62, 25],
  read: [45, 60, 58, 38, 42, 50, 75, 58, 62, 58, 12, 32, 34, 47, 19],
  clicked: [20, 30, 28, 18, 22, 25, 40, 28, 32, 29, 6, 16, 17, 24, 10],
};

// Campaign Details Page - Chart Dates
export const campaignDetailsDates = Array.from({ length: 15 }, (_, i) => {
  const date = new Date(2024, 10, i + 1); // November 2024
  return `${date.getDate()} Nov`;
});

// Campaign Details Page - Sample Contacts
export const campaignDetailsSampleContacts = [
  { id: 1, name: 'Karan Shah', phone: '+91 98734 21265', email: 'karan.s@petpooja.com', status: 'Read' },
  { id: 2, name: 'Karan Shah', phone: '+91 98734 21265', email: null, status: 'Clicked' },
  { id: 3, name: 'Suresh Kumar', phone: '+91 83456 78901', email: null, status: 'Read' },
  { id: 4, name: 'Vikram Singh', phone: '+91 94567 89012', email: null, status: 'Read' },
  { id: 5, name: 'Priya Verma', phone: '+91 76543 21098', email: null, status: 'Clicked' },
  { id: 6, name: 'Anita Desai', phone: '+91 87654 32100', email: null, status: 'Clicked' },
  { id: 7, name: 'Nisha Patel', phone: '+91 12345 67890', email: null, status: 'Read' },
  { id: 8, name: 'Karan Shah', phone: '+91 98734 21265', email: null, status: 'Clicked' },
  { id: 9, name: 'Meera Nair', phone: '+91 99876 54321', email: null, status: 'Clicked' },
  { id: 10, name: 'Raj Mehta', phone: '+91 91234 56789', email: null, status: 'Read' },
  // Add more for pagination
  ...Array.from({ length: 113 }, (_, i) => ({
    id: i + 11,
    name: `Contact ${i + 11}`,
    phone: `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`,
    email: Math.random() > 0.5 ? `contact${i + 11}@petpooja.com` : null,
    status: Math.random() > 0.5 ? 'Read' : 'Clicked',
  })),
];

export const performanceOverTimeData = [
  {
    name: "Sent",
    data: [85, 90, 95, 88, 82, 78, 85, 90, 88, 82, 45, 35, 28, 25, 30],
  },
  {
    name: "Read",
    data: [25, 30, 35, 45, 55, 60, 65, 68, 70, 65, 58, 52, 48, 42, 55],
  },
  {
    name: "Clicked",
    data: [45, 50, 55, 60, 65, 70, 75, 78, 82, 95, 88, 75, 68, 70, 75],
  },
];

export const topCampaignsData = [
  {
    name: "Navratri Dhamaka",
    readRate: 15,
    clickCount: 15,
  },
  {
    name: "Diwali Days",
    readRate: 110,
    clickCount: 110,
  },
  {
    name: "Midnight Cravings",
    readRate: 92,
    clickCount: 92,
  },
  {
    name: "Sunday Brunch",
    readRate: 40,
    clickCount: 40,
  },
  {
    name: "Coffee Club",
    readRate: 85,
    clickCount: 85,
  },
];

// Heatmap data: day (0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat), hour (0-23), value
export const bestTimeToEngageData = {
  overall: [
    // Sunday (day 0) - 24 hours
    { day: 0, hour: 0, value: 2000 }, { day: 0, hour: 1, value: 2200 }, { day: 0, hour: 2, value: 2400 }, { day: 0, hour: 3, value: 2600 }, { day: 0, hour: 4, value: 2800 }, { day: 0, hour: 5, value: 3000 },
    { day: 0, hour: 6, value: 18000 }, { day: 0, hour: 7, value: 20000 }, { day: 0, hour: 8, value: 22000 }, { day: 0, hour: 9, value: 20000 }, { day: 0, hour: 10, value: 6000 }, { day: 0, hour: 11, value: 6500 },
    { day: 0, hour: 12, value: 7000 }, { day: 0, hour: 13, value: 7500 }, { day: 0, hour: 14, value: 8000 }, { day: 0, hour: 15, value: 7000 }, { day: 0, hour: 16, value: 8000 }, { day: 0, hour: 17, value: 9000 },
    { day: 0, hour: 18, value: 19000 }, { day: 0, hour: 19, value: 21000 }, { day: 0, hour: 20, value: 22000 }, { day: 0, hour: 21, value: 20000 }, { day: 0, hour: 22, value: 5000 }, { day: 0, hour: 23, value: 6000 },
    // Monday (day 1) - 24 hours
    { day: 1, hour: 0, value: 2000 }, { day: 1, hour: 1, value: 2200 }, { day: 1, hour: 2, value: 2400 }, { day: 1, hour: 3, value: 2600 }, { day: 1, hour: 4, value: 2800 }, { day: 1, hour: 5, value: 3000 },
    { day: 1, hour: 6, value: 19000 }, { day: 1, hour: 7, value: 21000 }, { day: 1, hour: 8, value: 22000 }, { day: 1, hour: 9, value: 20000 }, { day: 1, hour: 10, value: 6000 }, { day: 1, hour: 11, value: 6500 },
    { day: 1, hour: 12, value: 7000 }, { day: 1, hour: 13, value: 7500 }, { day: 1, hour: 14, value: 8000 }, { day: 1, hour: 15, value: 7000 }, { day: 1, hour: 16, value: 8000 }, { day: 1, hour: 17, value: 9000 },
    { day: 1, hour: 18, value: 10000 }, { day: 1, hour: 19, value: 12000 }, { day: 1, hour: 20, value: 14000 }, { day: 1, hour: 21, value: 16000 }, { day: 1, hour: 22, value: 5000 }, { day: 1, hour: 23, value: 6000 },
    // Tuesday (day 2) - 24 hours
    { day: 2, hour: 0, value: 18000 }, { day: 2, hour: 1, value: 19000 }, { day: 2, hour: 2, value: 20000 }, { day: 2, hour: 3, value: 19000 }, { day: 2, hour: 4, value: 2800 }, { day: 2, hour: 5, value: 3000 },
    { day: 2, hour: 6, value: 20000 }, { day: 2, hour: 7, value: 22000 }, { day: 2, hour: 8, value: 21000 }, { day: 2, hour: 9, value: 20000 }, { day: 2, hour: 10, value: 6000 }, { day: 2, hour: 11, value: 6500 },
    { day: 2, hour: 12, value: 19000 }, { day: 2, hour: 13, value: 20000 }, { day: 2, hour: 14, value: 21000 }, { day: 2, hour: 15, value: 20000 }, { day: 2, hour: 16, value: 8000 }, { day: 2, hour: 17, value: 9000 },
    { day: 2, hour: 18, value: 20000 }, { day: 2, hour: 19, value: 22000 }, { day: 2, hour: 20, value: 21000 }, { day: 2, hour: 21, value: 20000 }, { day: 2, hour: 22, value: 5000 }, { day: 2, hour: 23, value: 6000 },
    // Wednesday (day 3) - 24 hours
    { day: 3, hour: 0, value: 2000 }, { day: 3, hour: 1, value: 2200 }, { day: 3, hour: 2, value: 2400 }, { day: 3, hour: 3, value: 2600 }, { day: 3, hour: 4, value: 2800 }, { day: 3, hour: 5, value: 3000 },
    { day: 3, hour: 6, value: 8000 }, { day: 3, hour: 7, value: 9000 }, { day: 3, hour: 8, value: 10000 }, { day: 3, hour: 9, value: 11000 }, { day: 3, hour: 10, value: 6000 }, { day: 3, hour: 11, value: 6500 },
    { day: 3, hour: 12, value: 7000 }, { day: 3, hour: 13, value: 7500 }, { day: 3, hour: 14, value: 8000 }, { day: 3, hour: 15, value: 19000 }, { day: 3, hour: 16, value: 20000 }, { day: 3, hour: 17, value: 21000 },
    { day: 3, hour: 18, value: 20000 }, { day: 3, hour: 19, value: 12000 }, { day: 3, hour: 20, value: 14000 }, { day: 3, hour: 21, value: 16000 }, { day: 3, hour: 22, value: 5000 }, { day: 3, hour: 23, value: 6000 },
    // Thursday (day 4) - 24 hours
    { day: 4, hour: 0, value: 2000 }, { day: 4, hour: 1, value: 2200 }, { day: 4, hour: 2, value: 2400 }, { day: 4, hour: 3, value: 2600 }, { day: 4, hour: 4, value: 2800 }, { day: 4, hour: 5, value: 3000 },
    { day: 4, hour: 6, value: 20000 }, { day: 4, hour: 7, value: 22000 }, { day: 4, hour: 8, value: 21000 }, { day: 4, hour: 9, value: 20000 }, { day: 4, hour: 10, value: 6000 }, { day: 4, hour: 11, value: 6500 },
    { day: 4, hour: 12, value: 7000 }, { day: 4, hour: 13, value: 7500 }, { day: 4, hour: 14, value: 8000 }, { day: 4, hour: 15, value: 7000 }, { day: 4, hour: 16, value: 8000 }, { day: 4, hour: 17, value: 9000 },
    { day: 4, hour: 18, value: 20000 }, { day: 4, hour: 19, value: 22000 }, { day: 4, hour: 20, value: 21000 }, { day: 4, hour: 21, value: 20000 }, { day: 4, hour: 22, value: 5000 }, { day: 4, hour: 23, value: 6000 },
    // Friday (day 5) - 24 hours
    { day: 5, hour: 0, value: 18000 }, { day: 5, hour: 1, value: 19000 }, { day: 5, hour: 2, value: 20000 }, { day: 5, hour: 3, value: 19000 }, { day: 5, hour: 4, value: 2800 }, { day: 5, hour: 5, value: 3000 },
    { day: 5, hour: 6, value: 19000 }, { day: 5, hour: 7, value: 21000 }, { day: 5, hour: 8, value: 20000 }, { day: 5, hour: 9, value: 19000 }, { day: 5, hour: 10, value: 6000 }, { day: 5, hour: 11, value: 6500 },
    { day: 5, hour: 12, value: 7000 }, { day: 5, hour: 13, value: 7500 }, { day: 5, hour: 14, value: 8000 }, { day: 5, hour: 15, value: 7000 }, { day: 5, hour: 16, value: 8000 }, { day: 5, hour: 17, value: 9000 },
    { day: 5, hour: 18, value: 20000 }, { day: 5, hour: 19, value: 22000 }, { day: 5, hour: 20, value: 21000 }, { day: 5, hour: 21, value: 20000 }, { day: 5, hour: 22, value: 5000 }, { day: 5, hour: 23, value: 6000 },
    // Saturday (day 6) - 24 hours
    { day: 6, hour: 0, value: 18000 }, { day: 6, hour: 1, value: 19000 }, { day: 6, hour: 2, value: 20000 }, { day: 6, hour: 3, value: 19000 }, { day: 6, hour: 4, value: 2800 }, { day: 6, hour: 5, value: 3000 },
    { day: 6, hour: 6, value: 19000 }, { day: 6, hour: 7, value: 21000 }, { day: 6, hour: 8, value: 20000 }, { day: 6, hour: 9, value: 19000 }, { day: 6, hour: 10, value: 6000 }, { day: 6, hour: 11, value: 6500 },
    { day: 6, hour: 12, value: 7000 }, { day: 6, hour: 13, value: 7500 }, { day: 6, hour: 14, value: 8000 }, { day: 6, hour: 15, value: 7000 }, { day: 6, hour: 16, value: 8000 }, { day: 6, hour: 17, value: 9000 },
    { day: 6, hour: 18, value: 20000 }, { day: 6, hour: 19, value: 22000 }, { day: 6, hour: 20, value: 21000 }, { day: 6, hour: 21, value: 20000 }, { day: 6, hour: 22, value: 5000 }, { day: 6, hour: 23, value: 6000 },
  ],
  read: [
    // Sunday (day 0) - 24 hours (70% of overall)
    { day: 0, hour: 0, value: 1400 }, { day: 0, hour: 1, value: 1540 }, { day: 0, hour: 2, value: 1680 }, { day: 0, hour: 3, value: 1820 }, { day: 0, hour: 4, value: 1960 }, { day: 0, hour: 5, value: 2100 },
    { day: 0, hour: 6, value: 12600 }, { day: 0, hour: 7, value: 14000 }, { day: 0, hour: 8, value: 15400 }, { day: 0, hour: 9, value: 14000 }, { day: 0, hour: 10, value: 4200 }, { day: 0, hour: 11, value: 4550 },
    { day: 0, hour: 12, value: 4900 }, { day: 0, hour: 13, value: 5250 }, { day: 0, hour: 14, value: 5600 }, { day: 0, hour: 15, value: 4900 }, { day: 0, hour: 16, value: 5600 }, { day: 0, hour: 17, value: 6300 },
    { day: 0, hour: 18, value: 13300 }, { day: 0, hour: 19, value: 14700 }, { day: 0, hour: 20, value: 15400 }, { day: 0, hour: 21, value: 14000 }, { day: 0, hour: 22, value: 3500 }, { day: 0, hour: 23, value: 4200 },
    // Monday (day 1) - 24 hours
    { day: 1, hour: 0, value: 1400 }, { day: 1, hour: 1, value: 1540 }, { day: 1, hour: 2, value: 1680 }, { day: 1, hour: 3, value: 1820 }, { day: 1, hour: 4, value: 1960 }, { day: 1, hour: 5, value: 2100 },
    { day: 1, hour: 6, value: 13300 }, { day: 1, hour: 7, value: 14700 }, { day: 1, hour: 8, value: 15400 }, { day: 1, hour: 9, value: 14000 }, { day: 1, hour: 10, value: 4200 }, { day: 1, hour: 11, value: 4550 },
    { day: 1, hour: 12, value: 4900 }, { day: 1, hour: 13, value: 5250 }, { day: 1, hour: 14, value: 5600 }, { day: 1, hour: 15, value: 4900 }, { day: 1, hour: 16, value: 5600 }, { day: 1, hour: 17, value: 6300 },
    { day: 1, hour: 18, value: 7000 }, { day: 1, hour: 19, value: 8400 }, { day: 1, hour: 20, value: 9800 }, { day: 1, hour: 21, value: 11200 }, { day: 1, hour: 22, value: 3500 }, { day: 1, hour: 23, value: 4200 },
    // Tuesday (day 2) - 24 hours
    { day: 2, hour: 0, value: 12600 }, { day: 2, hour: 1, value: 13300 }, { day: 2, hour: 2, value: 14000 }, { day: 2, hour: 3, value: 13300 }, { day: 2, hour: 4, value: 1960 }, { day: 2, hour: 5, value: 2100 },
    { day: 2, hour: 6, value: 14000 }, { day: 2, hour: 7, value: 15400 }, { day: 2, hour: 8, value: 14700 }, { day: 2, hour: 9, value: 14000 }, { day: 2, hour: 10, value: 4200 }, { day: 2, hour: 11, value: 4550 },
    { day: 2, hour: 12, value: 13300 }, { day: 2, hour: 13, value: 14000 }, { day: 2, hour: 14, value: 14700 }, { day: 2, hour: 15, value: 14000 }, { day: 2, hour: 16, value: 5600 }, { day: 2, hour: 17, value: 6300 },
    { day: 2, hour: 18, value: 14000 }, { day: 2, hour: 19, value: 15400 }, { day: 2, hour: 20, value: 14700 }, { day: 2, hour: 21, value: 14000 }, { day: 2, hour: 22, value: 3500 }, { day: 2, hour: 23, value: 4200 },
    // Wednesday (day 3) - 24 hours
    { day: 3, hour: 0, value: 1400 }, { day: 3, hour: 1, value: 1540 }, { day: 3, hour: 2, value: 1680 }, { day: 3, hour: 3, value: 1820 }, { day: 3, hour: 4, value: 1960 }, { day: 3, hour: 5, value: 2100 },
    { day: 3, hour: 6, value: 5600 }, { day: 3, hour: 7, value: 6300 }, { day: 3, hour: 8, value: 7000 }, { day: 3, hour: 9, value: 7700 }, { day: 3, hour: 10, value: 4200 }, { day: 3, hour: 11, value: 4550 },
    { day: 3, hour: 12, value: 4900 }, { day: 3, hour: 13, value: 5250 }, { day: 3, hour: 14, value: 5600 }, { day: 3, hour: 15, value: 13300 }, { day: 3, hour: 16, value: 14000 }, { day: 3, hour: 17, value: 14700 },
    { day: 3, hour: 18, value: 14000 }, { day: 3, hour: 19, value: 8400 }, { day: 3, hour: 20, value: 9800 }, { day: 3, hour: 21, value: 11200 }, { day: 3, hour: 22, value: 3500 }, { day: 3, hour: 23, value: 4200 },
    // Thursday (day 4) - 24 hours
    { day: 4, hour: 0, value: 1400 }, { day: 4, hour: 1, value: 1540 }, { day: 4, hour: 2, value: 1680 }, { day: 4, hour: 3, value: 1820 }, { day: 4, hour: 4, value: 1960 }, { day: 4, hour: 5, value: 2100 },
    { day: 4, hour: 6, value: 14000 }, { day: 4, hour: 7, value: 15400 }, { day: 4, hour: 8, value: 14700 }, { day: 4, hour: 9, value: 14000 }, { day: 4, hour: 10, value: 4200 }, { day: 4, hour: 11, value: 4550 },
    { day: 4, hour: 12, value: 4900 }, { day: 4, hour: 13, value: 5250 }, { day: 4, hour: 14, value: 5600 }, { day: 4, hour: 15, value: 4900 }, { day: 4, hour: 16, value: 5600 }, { day: 4, hour: 17, value: 6300 },
    { day: 4, hour: 18, value: 14000 }, { day: 4, hour: 19, value: 15400 }, { day: 4, hour: 20, value: 14700 }, { day: 4, hour: 21, value: 14000 }, { day: 4, hour: 22, value: 3500 }, { day: 4, hour: 23, value: 4200 },
    // Friday (day 5) - 24 hours
    { day: 5, hour: 0, value: 12600 }, { day: 5, hour: 1, value: 13300 }, { day: 5, hour: 2, value: 14000 }, { day: 5, hour: 3, value: 13300 }, { day: 5, hour: 4, value: 1960 }, { day: 5, hour: 5, value: 2100 },
    { day: 5, hour: 6, value: 13300 }, { day: 5, hour: 7, value: 14700 }, { day: 5, hour: 8, value: 14000 }, { day: 5, hour: 9, value: 13300 }, { day: 5, hour: 10, value: 4200 }, { day: 5, hour: 11, value: 4550 },
    { day: 5, hour: 12, value: 4900 }, { day: 5, hour: 13, value: 5250 }, { day: 5, hour: 14, value: 5600 }, { day: 5, hour: 15, value: 4900 }, { day: 5, hour: 16, value: 5600 }, { day: 5, hour: 17, value: 6300 },
    { day: 5, hour: 18, value: 14000 }, { day: 5, hour: 19, value: 15400 }, { day: 5, hour: 20, value: 14700 }, { day: 5, hour: 21, value: 14000 }, { day: 5, hour: 22, value: 3500 }, { day: 5, hour: 23, value: 4200 },
    // Saturday (day 6) - 24 hours
    { day: 6, hour: 0, value: 12600 }, { day: 6, hour: 1, value: 13300 }, { day: 6, hour: 2, value: 14000 }, { day: 6, hour: 3, value: 13300 }, { day: 6, hour: 4, value: 1960 }, { day: 6, hour: 5, value: 2100 },
    { day: 6, hour: 6, value: 13300 }, { day: 6, hour: 7, value: 14700 }, { day: 6, hour: 8, value: 14000 }, { day: 6, hour: 9, value: 13300 }, { day: 6, hour: 10, value: 4200 }, { day: 6, hour: 11, value: 4550 },
    { day: 6, hour: 12, value: 4900 }, { day: 6, hour: 13, value: 5250 }, { day: 6, hour: 14, value: 5600 }, { day: 6, hour: 15, value: 4900 }, { day: 6, hour: 16, value: 5600 }, { day: 6, hour: 17, value: 6300 },
    { day: 6, hour: 18, value: 14000 }, { day: 6, hour: 19, value: 15400 }, { day: 6, hour: 20, value: 14700 }, { day: 6, hour: 21, value: 14000 }, { day: 6, hour: 22, value: 3500 }, { day: 6, hour: 23, value: 4200 },
  ],
  clicked: [
    // Sunday (day 0) - 24 hours (50% of overall)
    { day: 0, hour: 0, value: 1000 }, { day: 0, hour: 1, value: 1100 }, { day: 0, hour: 2, value: 1200 }, { day: 0, hour: 3, value: 1300 }, { day: 0, hour: 4, value: 1400 }, { day: 0, hour: 5, value: 1500 },
    { day: 0, hour: 6, value: 9000 }, { day: 0, hour: 7, value: 10000 }, { day: 0, hour: 8, value: 11000 }, { day: 0, hour: 9, value: 10000 }, { day: 0, hour: 10, value: 3000 }, { day: 0, hour: 11, value: 3250 },
    { day: 0, hour: 12, value: 3500 }, { day: 0, hour: 13, value: 3750 }, { day: 0, hour: 14, value: 4000 }, { day: 0, hour: 15, value: 3500 }, { day: 0, hour: 16, value: 4000 }, { day: 0, hour: 17, value: 4500 },
    { day: 0, hour: 18, value: 9500 }, { day: 0, hour: 19, value: 10500 }, { day: 0, hour: 20, value: 11000 }, { day: 0, hour: 21, value: 10000 }, { day: 0, hour: 22, value: 2500 }, { day: 0, hour: 23, value: 3000 },
    // Monday (day 1) - 24 hours
    { day: 1, hour: 0, value: 1000 }, { day: 1, hour: 1, value: 1100 }, { day: 1, hour: 2, value: 1200 }, { day: 1, hour: 3, value: 1300 }, { day: 1, hour: 4, value: 1400 }, { day: 1, hour: 5, value: 1500 },
    { day: 1, hour: 6, value: 9500 }, { day: 1, hour: 7, value: 10500 }, { day: 1, hour: 8, value: 11000 }, { day: 1, hour: 9, value: 10000 }, { day: 1, hour: 10, value: 3000 }, { day: 1, hour: 11, value: 3250 },
    { day: 1, hour: 12, value: 3500 }, { day: 1, hour: 13, value: 3750 }, { day: 1, hour: 14, value: 4000 }, { day: 1, hour: 15, value: 3500 }, { day: 1, hour: 16, value: 4000 }, { day: 1, hour: 17, value: 4500 },
    { day: 1, hour: 18, value: 5000 }, { day: 1, hour: 19, value: 6000 }, { day: 1, hour: 20, value: 7000 }, { day: 1, hour: 21, value: 8000 }, { day: 1, hour: 22, value: 2500 }, { day: 1, hour: 23, value: 3000 },
    // Tuesday (day 2) - 24 hours
    { day: 2, hour: 0, value: 9000 }, { day: 2, hour: 1, value: 9500 }, { day: 2, hour: 2, value: 10000 }, { day: 2, hour: 3, value: 9500 }, { day: 2, hour: 4, value: 1400 }, { day: 2, hour: 5, value: 1500 },
    { day: 2, hour: 6, value: 10000 }, { day: 2, hour: 7, value: 11000 }, { day: 2, hour: 8, value: 10500 }, { day: 2, hour: 9, value: 10000 }, { day: 2, hour: 10, value: 3000 }, { day: 2, hour: 11, value: 3250 },
    { day: 2, hour: 12, value: 9500 }, { day: 2, hour: 13, value: 10000 }, { day: 2, hour: 14, value: 10500 }, { day: 2, hour: 15, value: 10000 }, { day: 2, hour: 16, value: 4000 }, { day: 2, hour: 17, value: 4500 },
    { day: 2, hour: 18, value: 10000 }, { day: 2, hour: 19, value: 11000 }, { day: 2, hour: 20, value: 10500 }, { day: 2, hour: 21, value: 10000 }, { day: 2, hour: 22, value: 2500 }, { day: 2, hour: 23, value: 3000 },
    // Wednesday (day 3) - 24 hours
    { day: 3, hour: 0, value: 1000 }, { day: 3, hour: 1, value: 1100 }, { day: 3, hour: 2, value: 1200 }, { day: 3, hour: 3, value: 1300 }, { day: 3, hour: 4, value: 1400 }, { day: 3, hour: 5, value: 1500 },
    { day: 3, hour: 6, value: 4000 }, { day: 3, hour: 7, value: 4500 }, { day: 3, hour: 8, value: 5000 }, { day: 3, hour: 9, value: 5500 }, { day: 3, hour: 10, value: 3000 }, { day: 3, hour: 11, value: 3250 },
    { day: 3, hour: 12, value: 3500 }, { day: 3, hour: 13, value: 3750 }, { day: 3, hour: 14, value: 4000 }, { day: 3, hour: 15, value: 9500 }, { day: 3, hour: 16, value: 10000 }, { day: 3, hour: 17, value: 10500 },
    { day: 3, hour: 18, value: 10000 }, { day: 3, hour: 19, value: 6000 }, { day: 3, hour: 20, value: 7000 }, { day: 3, hour: 21, value: 8000 }, { day: 3, hour: 22, value: 2500 }, { day: 3, hour: 23, value: 3000 },
    // Thursday (day 4) - 24 hours
    { day: 4, hour: 0, value: 1000 }, { day: 4, hour: 1, value: 1100 }, { day: 4, hour: 2, value: 1200 }, { day: 4, hour: 3, value: 1300 }, { day: 4, hour: 4, value: 1400 }, { day: 4, hour: 5, value: 1500 },
    { day: 4, hour: 6, value: 10000 }, { day: 4, hour: 7, value: 11000 }, { day: 4, hour: 8, value: 10500 }, { day: 4, hour: 9, value: 10000 }, { day: 4, hour: 10, value: 3000 }, { day: 4, hour: 11, value: 3250 },
    { day: 4, hour: 12, value: 3500 }, { day: 4, hour: 13, value: 3750 }, { day: 4, hour: 14, value: 4000 }, { day: 4, hour: 15, value: 3500 }, { day: 4, hour: 16, value: 4000 }, { day: 4, hour: 17, value: 4500 },
    { day: 4, hour: 18, value: 10000 }, { day: 4, hour: 19, value: 11000 }, { day: 4, hour: 20, value: 10500 }, { day: 4, hour: 21, value: 10000 }, { day: 4, hour: 22, value: 2500 }, { day: 4, hour: 23, value: 3000 },
    // Friday (day 5) - 24 hours
    { day: 5, hour: 0, value: 9000 }, { day: 5, hour: 1, value: 9500 }, { day: 5, hour: 2, value: 10000 }, { day: 5, hour: 3, value: 9500 }, { day: 5, hour: 4, value: 1400 }, { day: 5, hour: 5, value: 1500 },
    { day: 5, hour: 6, value: 9500 }, { day: 5, hour: 7, value: 10500 }, { day: 5, hour: 8, value: 10000 }, { day: 5, hour: 9, value: 9500 }, { day: 5, hour: 10, value: 3000 }, { day: 5, hour: 11, value: 3250 },
    { day: 5, hour: 12, value: 3500 }, { day: 5, hour: 13, value: 3750 }, { day: 5, hour: 14, value: 4000 }, { day: 5, hour: 15, value: 3500 }, { day: 5, hour: 16, value: 4000 }, { day: 5, hour: 17, value: 4500 },
    { day: 5, hour: 18, value: 10000 }, { day: 5, hour: 19, value: 11000 }, { day: 5, hour: 20, value: 10500 }, { day: 5, hour: 21, value: 10000 }, { day: 5, hour: 22, value: 2500 }, { day: 5, hour: 23, value: 3000 },
    // Saturday (day 6) - 24 hours
    { day: 6, hour: 0, value: 9000 }, { day: 6, hour: 1, value: 9500 }, { day: 6, hour: 2, value: 10000 }, { day: 6, hour: 3, value: 9500 }, { day: 6, hour: 4, value: 1400 }, { day: 6, hour: 5, value: 1500 },
    { day: 6, hour: 6, value: 9500 }, { day: 6, hour: 7, value: 10500 }, { day: 6, hour: 8, value: 10000 }, { day: 6, hour: 9, value: 9500 }, { day: 6, hour: 10, value: 3000 }, { day: 6, hour: 11, value: 3250 },
    { day: 6, hour: 12, value: 3500 }, { day: 6, hour: 13, value: 3750 }, { day: 6, hour: 14, value: 4000 }, { day: 6, hour: 15, value: 3500 }, { day: 6, hour: 16, value: 4000 }, { day: 6, hour: 17, value: 4500 },
    { day: 6, hour: 18, value: 10000 }, { day: 6, hour: 19, value: 11000 }, { day: 6, hour: 20, value: 10500 }, { day: 6, hour: 21, value: 10000 }, { day: 6, hour: 22, value: 2500 }, { day: 6, hour: 23, value: 3000 },
  ],
};

export const automatedCampaignsData = [
  { name: "Birthday", value: 24 },
  { name: "Anniversary", value: 25 },
  { name: "Reward Loyalty", value: 32 },
  { name: "Low Spenders", value: 26 },
  { name: "First Time", value: 23 },
  { name: "Win Back", value: 34 },
];

export const engagementByCampaignTypeData = [
  { name: "Discount", clickRate: 43, readRate: 52 },
  { name: "BOGO", clickRate: 27, readRate: 28 },
  { name: "Promotional", clickRate: 34, readRate: 11 },
  { name: "Free Item", clickRate: 5, readRate: 40 },
];

export const sampleCampaigns = [
  {
    id: 1,
    title: "Chilling Winters",
    sentDate: "2025-06-03",
    status: "Completed",
    campaignTypes: ["Discount"],
    thumbnail: null,
    metrics: {
      messagesSent: 12121,
      delivered: 12121,
      read: 10012,
      clicks: 4521,
      readRate: 120,
    },
    sentVsReadData: {
      dates: ["3 Jun", "4 Jun", "5 Jun", "6 Jun", "7 Jun", "8 Jun", "9 Jun"],
      sent: [60, 80, 50, 100, 30, 60, 70],
      read: [20, 35, 15, 40, 10, 25, 30],
    },
    trendData: {
      messagesSent: [60, 80, 50, 100, 30, 60, 70],
      delivered: [60, 80, 50, 100, 30, 60, 70],
      read: [20, 35, 15, 40, 10, 25, 30],
      clicks: [10, 15, 8, 20, 5, 12, 15],
    },
  },
  {
    id: 2,
    title: "Chilling Winters",
    sentDate: "2025-06-03",
    status: "Completed",
    campaignTypes: ["Discount"],
    thumbnail: null,
    metrics: {
      messagesSent: 12121,
      delivered: 12121,
      read: 10012,
      clicks: 123,
      readRate: 120,
    },
    sentVsReadData: {
      dates: ["3 Jun", "4 Jun", "5 Jun", "6 Jun", "7 Jun", "8 Jun", "9 Jun"],
      sent: [60, 80, 50, 100, 30, 60, 70],
      read: [20, 35, 15, 40, 10, 25, 30],
    },
    trendData: {
      messagesSent: [60, 80, 50, 100, 30, 60, 70],
      delivered: [60, 80, 50, 100, 30, 60, 70],
      read: [20, 35, 15, 40, 10, 25, 30],
      clicks: [10, 15, 8, 20, 5, 12, 15],
    },
  },
  {
    id: 3,
    title: "Chilling Winters",
    sentDate: "2025-06-03",
    status: "Automated Campaign",
    campaignTypes: ["Birthday"],
    thumbnail: null,
    metrics: {
      messagesSent: 12121,
      delivered: 12121,
      read: 10012,
      clicks: 123,
      readRate: 120,
    },
    sentVsReadData: {
      dates: ["3 Jun", "4 Jun", "5 Jun", "6 Jun", "7 Jun", "8 Jun", "9 Jun"],
      sent: [60, 80, 50, 100, 30, 60, 70],
      read: [20, 35, 15, 40, 10, 25, 30],
    },
    trendData: {
      messagesSent: [60, 80, 50, 100, 30, 60, 70],
      delivered: [60, 80, 50, 100, 30, 60, 70],
      read: [20, 35, 15, 40, 10, 25, 30],
      clicks: [10, 15, 8, 20, 5, 12, 15],
    },
  },
  {
    id: 4,
    title: "Autumn Specials",
    sentDate: "2025-09-25",
    status: "Completed",
    campaignTypes: ["Discount"],
    thumbnail: null,
    metrics: {
      messagesSent: 12121,
      delivered: 12121,
      read: 10012,
      clicks: 123,
      readRate: 120,
    },
    sentVsReadData: {
      dates: ["25 Sep", "26 Sep", "27 Sep", "28 Sep", "29 Sep", "30 Sep", "1 Oct"],
      sent: [70, 85, 60, 95, 40, 65, 75],
      read: [25, 40, 20, 45, 15, 30, 35],
    },
    trendData: {
      messagesSent: [70, 85, 60, 95, 40, 65, 75],
      delivered: [70, 85, 60, 95, 40, 65, 75],
      read: [25, 40, 20, 45, 15, 30, 35],
      clicks: [12, 18, 10, 22, 8, 15, 18],
    },
  },
];

// Sample campaigns data grouped by status for performance & calendar views
// This structure mirrors the one previously defined in `sampleCampaignsData.js`
// so components like `CalendarSidebar` and `CampaignPerformanceCard` can reuse it.

// COMPLETED campaigns
export const SAMPLE_COMPLETED_CAMPAIGNS = {
  campaigns: [
    {
      id: "completed_1",
      title: "Navratri Dhamaka",
      thumbnail:
        "https://google-action-feed.s3.ap-south-1.amazonaws.com/icecream.jpeg",
      channel: "WhatsApp",
      status: "Completed",
      sentDate: "2025-10-15 10:00:00",
      campaignTypes: ["Discount", "Festival"],
      metrics: {
        messagesSent: 12000,
        delivered: 12121,
        read: 10012,
        clicks: 4521,
        leads: 130,
        // percentage value used in cards as "Read Rate"
        readRate: 83.4,
      },
      sentVsReadData: {
        dates: ["15 Oct", "16 Oct", "17 Oct", "18 Oct", "19 Oct", "20 Oct", "21 Oct"],
        sent: [2000, 2200, 1800, 1600, 1500, 1400, 1500],
        read: [1600, 1700, 1500, 1400, 1300, 1200, 1312],
      },
      trendData: {
        messagesSent: [2000, 2200, 1800, 1600, 1500, 1400, 1500],
        delivered: [1980, 2150, 1760, 1580, 1480, 1380, 1393],
        read: [1600, 1700, 1500, 1400, 1300, 1200, 1312],
        clicks: [600, 650, 610, 590, 580, 560, 631],
      },
    },
    {
      id: "completed_2",
      title: "Diwali Days",
      thumbnail: null,
      channel: "WhatsApp",
      status: "Completed",
      sentDate: "2025-11-04 18:30:00",
      campaignTypes: ["Discount"],
      metrics: {
        messagesSent: 9000,
        delivered: 8820,
        read: 7200,
        clicks: 3200,
        leads: 90,
        readRate: 80,
      },
      sentVsReadData: {
        dates: ["4 Nov", "5 Nov", "6 Nov", "7 Nov", "8 Nov", "9 Nov", "10 Nov"],
        sent: [1500, 1500, 1300, 1200, 1200, 1100, 1200],
        read: [1200, 1250, 1100, 1000, 980, 960, 1010],
      },
      trendData: {
        messagesSent: [1500, 1500, 1300, 1200, 1200, 1100, 1200],
        delivered: [1480, 1480, 1280, 1180, 1180, 1080, 1122],
        read: [1200, 1250, 1100, 1000, 980, 960, 1010],
        clicks: [400, 420, 380, 360, 350, 340, 350],
      },
    },
  ],
};

// RUNNING campaigns
export const SAMPLE_RUNNING_CAMPAIGNS = {
  campaigns: [
    {
      id: "running_1",
      title: "Weekend Blast",
      thumbnail:
        "https://google-action-feed.s3.ap-south-1.amazonaws.com/icecream.jpeg",
      channel: "WhatsApp",
      status: "Running",
      sentDate: "2025-12-10 09:30:00",
      campaignTypes: ["Broadcast", "Discount 10%"],
      metrics: {
        messagesSent: 8000,
        delivered: 7800,
        read: 4200,
        clicks: 900,
        leads: 60,
        readRate: 53.8,
      },
      sentVsReadData: {
        dates: ["10 Dec", "11 Dec", "12 Dec", "13 Dec", "14 Dec", "15 Dec", "16 Dec"],
        sent: [1200, 1300, 1100, 1000, 900, 800, 700],
        read: [650, 670, 600, 580, 560, 540, 520],
      },
      trendData: {
        messagesSent: [1200, 1300, 1100, 1000, 900, 800, 700],
        delivered: [1180, 1280, 1080, 980, 880, 780, 720],
        read: [650, 670, 600, 580, 560, 540, 520],
        clicks: [140, 135, 130, 125, 120, 120, 130],
      },
    },
  ],
};

// SCHEDULED campaigns
export const SAMPLE_SCHEDULED_CAMPAIGNS = {
  campaigns: [
    {
      id: "scheduled_1",
      title: "New Year Eve Blast",
      thumbnail:
        "https://google-action-feed.s3.ap-south-1.amazonaws.com/icecream.jpeg",
      channel: "WhatsApp",
      status: "Scheduled",
      sentDate: "2025-12-31 20:00:00",
      campaignTypes: ["Discount", "Festival"],
      metrics: {
        messagesSent: 0,
        delivered: 0,
        read: 0,
        clicks: 0,
        leads: 0,
        readRate: 0,
      },
      sentVsReadData: {
        dates: [],
        sent: [],
        read: [],
      },
      trendData: {
        messagesSent: [],
        delivered: [],
        read: [],
        clicks: [],
      },
    },
    {
      id: "scheduled_2",
      title: "Birthday Wishes Flow",
      thumbnail: null,
      channel: "WhatsApp",
      status: "Scheduled",
      sentDate: "2026-01-01 07:00:00",
      campaignTypes: ["Automated", "Birthday"],
      metrics: {
        messagesSent: 0,
        delivered: 0,
        read: 0,
        clicks: 0,
        leads: 0,
        readRate: 0,
      },
      sentVsReadData: {
        dates: [],
        sent: [],
        read: [],
      },
      trendData: {
        messagesSent: [],
        delivered: [],
        read: [],
        clicks: [],
      },
    },
  ],
};

// Helper map for quick lookup by status
export const SAMPLE_CAMPAIGNS_DATA_MAP = {
  completed: SAMPLE_COMPLETED_CAMPAIGNS,
  running: SAMPLE_RUNNING_CAMPAIGNS,
  scheduled: SAMPLE_SCHEDULED_CAMPAIGNS,
};
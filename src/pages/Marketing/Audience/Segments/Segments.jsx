import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  TableEmptyRow,
  TablePageHeader,
  TableSearch,
} from "@/components/shared/TablePageChrome";
import {
  ArrowUpDown,
  ArrowRight,
  AlertCircle,
  Download,
  Mail,
  Phone,
} from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { exportRowsToExcel } from "@/utils/excel";

import CreateSegmentSidebar from "./CreateSegmentSidebar";

// Chart configuration
const chartConfig = {
  customers: {
    label: "Customers",
    color: "#3B82F6",
  },
};

// Sample data for the chart
const chartData = [
  { date: "1 Jan", value: 41, label: "41 customers" },
  { date: "2 Jan", value: 83, label: "83 customers" },
  { date: "3 Jan", value: 83, label: "83 customers" },
  { date: "4 Jan", value: 28, label: "28 customers" },
  { date: "5 Jan", value: 28, label: "28 customers" },
  { date: "6 Jan", value: 90, label: "90 customers" },
  { date: "7 Jan", value: 90, label: "90 customers" },
  { date: "8 Jan", value: 24, label: "24 customers" },
  { date: "9 Jan", value: 89, label: "89 customers" },
  { date: "10 Jan", value: 41, label: "41 customers" },
  { date: "11 Jan", value: 77, label: "77 customers" },
  { date: "12 Jan", value: 24, label: "24 customers" },
  { date: "13 Jan", value: 19, label: "19 customers" },
  { date: "14 Jan", value: 50, label: "50 customers" },
  { date: "15 Jan", value: 33, label: "33 customers" },
];

// Customer data
const allCustomers = [
  { id: 1, name: "Karan Shah", phone: "+91 98734 21265", email: "karan.s@petpooja.com", spend: 5000 },
  { id: 2, name: "Samir Rao", phone: "+91 87654 32100", email: "samir.r@foodhub.com", spend: 2000 },
  { id: 3, name: "Preeti Kumar", phone: "+91 76543 21098", email: "preeti.k@mealbox.com", spend: 3500 },
  { id: 4, name: "Anil Mehta", phone: "+91 65432 10987", email: "anil.m@dinequick.com", spend: 4500 },
  { id: 5, name: "Rahul Tiwari", phone: "+91 54321 09876", email: "rahul.t@tiffinservice.com", spend: 2500 },
  { id: 6, name: "Neha Lal", phone: "+91 43210 98765", email: "neha.l@snackspot.com", spend: 5500 },
  { id: 7, name: "Deepa Patel", phone: "+91 32109 87654", email: "deepa.p@eatsmart.com", spend: 6000 },
  { id: 8, name: "Vijay Singh", phone: "+91 21098 76543", email: "vijay.s@caterworld.com", spend: 3000 },
  { id: 9, name: "Ravi Joshi", phone: "+91 10987 65432", email: "ravi.j@quickbites.com", spend: 7200 },
  { id: 10, name: "Isha Kapoor", phone: "+91 09876 54321", email: "isha.k@mealmates.com", spend: 4800 },
  { id: 11, name: "Amit Verma", phone: "+91 98765 43210", email: "amit.v@tastybites.com", spend: 3200 },
  { id: 12, name: "Priya Singh", phone: "+91 87654 32109", email: "priya.s@foodcourt.com", spend: 5800 },
  { id: 13, name: "Rajesh Kumar", phone: "+91 76543 21087", email: "rajesh.k@quickmeal.com", spend: 4100 },
  { id: 14, name: "Sneha Patel", phone: "+91 65432 10976", email: "sneha.p@dineout.com", spend: 6500 },
  { id: 15, name: "Arjun Sharma", phone: "+91 54321 09865", email: "arjun.s@foodhaven.com", spend: 2800 },
];

// Dummy segments data
const segmentsData = [
  {
    id: 1,
    name: "New Comers",
    description: "First-time visitors or customers who recently joined",
    customers: 12,
    avgOrderValue: 43,
    avgVisits: "2.5/month",
    revenueContribution: "32.1%",
    totalCustomers: 56,
    engagement: 6.3,
    lastMonthEngagement: 8,
  },
  {
    id: 2,
    name: "Loyal Ones",
    description: "Regular customers with high engagement and frequency",
    customers: 45,
    avgOrderValue: 67,
    avgVisits: "8.2/month",
    revenueContribution: "52.8%",
    totalCustomers: 89,
    engagement: 8.7,
    lastMonthEngagement: 8.5,
  },
  {
    id: 3,
    name: "Low Spenders",
    description: "Customers with below-average spending patterns",
    customers: 28,
    avgOrderValue: 18,
    avgVisits: "1.8/month",
    revenueContribution: "8.3%",
    totalCustomers: 35,
    engagement: 4.2,
    lastMonthEngagement: 5.1,
  },
  {
    id: 4,
    name: "At Risk",
    description: "Previously active customers showing declining engagement",
    customers: 19,
    avgOrderValue: 52,
    avgVisits: "0.8/month",
    revenueContribution: "15.6%",
    totalCustomers: 24,
    engagement: 3.1,
    lastMonthEngagement: 6.8,
  },
  {
    id: 5,
    name: "Undefined",
    description: "Customers who don't fit into other segments yet",
    customers: 8,
    avgOrderValue: 31,
    avgVisits: "1.2/month",
    revenueContribution: "4.2%",
    totalCustomers: 12,
    engagement: 5.5,
    lastMonthEngagement: 5.3,
  },
];

export default function Segments() {
  const [sortOrder, setSortOrder] = useState("desc");
  const [createSegmentOpen, setCreateSegmentOpen] = useState(false);
  const [selectedSegment, setSelectedSegment] = useState(segmentsData[0]);
  const [search, setSearch] = useState("");

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matched = query
      ? allCustomers.filter((row) =>
          [row.name, row.phone, row.email].some((field) => field.toLowerCase().includes(query)),
        )
      : allCustomers;
    return [...matched].sort((a, b) =>
      sortOrder === "desc" ? b.spend - a.spend : a.spend - b.spend,
    );
  }, [search, sortOrder]);

  const toggleSort = () => {
    setSortOrder(sortOrder === "desc" ? "asc" : "desc");
  };

  const handleSegmentSelect = (segment) => {
    setSelectedSegment(segment);
    setSearch("");
  };

  const exportCustomers = () => {
    if (!rows.length) {
      toast.info("Nothing to export");
      return;
    }
    exportRowsToExcel({
      rows,
      sheetName: "Customers",
      fileName: `${selectedSegment.name.toLowerCase().replace(/\s+/g, "-")}-${new Date().toISOString().slice(0, 10)}.xlsx`,
      columns: [
        { header: "Name", key: "name", width: 26 },
        { header: "Phone", key: "phone", width: 20 },
        { header: "Email", key: "email", width: 28 },
        { header: "Total Spend", key: "spend", width: 16 },
      ],
    });
  };

  const tableHeader = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <h3 className="text-lg font-semibold text-gray-900">Customers List</h3>
        <Badge variant="outline" className="tabular-nums">
          {rows.length}
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <TableSearch
          value={search}
          onChange={setSearch}
          placeholder="Search name, phone or email..."
          label="Search segment customers"
        />
        <Button variant="outline" size="sm" onClick={toggleSort} aria-label="Sort by spend">
          <ArrowUpDown className="mr-1.5 size-3.5" />
          {sortOrder === "desc" ? "High to low" : "Low to high"}
        </Button>
        <Button variant="outline" size="sm" onClick={exportCustomers}>
          <Download className="mr-1.5 size-3.5" />
          Export
        </Button>
      </div>
    </div>
  );

  const handleCreateSegment = (segmentData) => {
    console.log("New segment created:", segmentData);
    // You can add logic here to add the new segment to your segments list
  };

  return (
    <div className="h-full min-w-0 bg-background">
      <div className="border-b border-neutral-stroke bg-card px-4 py-4">
        <TablePageHeader
          title="Audience segments"
          description="Explore segment performance and inspect the customer records in each audience group. Current metrics and contacts are sample data."
          badge={<Badge variant="outline" className="border-warning-header/20 bg-warning-bg text-warning-header">Sample data</Badge>}
          actions={(
            <Button
              size="sm"
              onClick={() => setCreateSegmentOpen(true)}
              variant="outline"
              className="border-primary text-primary hover:bg-primary-light"
            >
              Create Segment
            </Button>
          )}
        />
      </div>

      <div className="flex h-[calc(100vh-150px)] min-w-0 flex-col lg:flex-row">
        {/* Sidebar Navigation */}
        <div className="w-full shrink-0 px-4 py-3 lg:w-64 lg:py-4 lg:pr-0">
          <ScrollArea className="h-32 rounded-lg bg-muted lg:h-full">
            <div className="p-2">
              <div className="space-y-1">
                {segmentsData?.map((segment) => (
                  <button
                    key={segment.id}
                    onClick={() => handleSegmentSelect(segment)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex cursor-pointer items-center justify-between group ${
                      selectedSegment.id === segment.id
                        ? "bg-primary-light text-primary"
                        : "hover:bg-muted text-foreground"
                    }`}
                  >
                    <span>{segment.name}</span>
                    <ArrowRight className={`h-4 w-4 transition-opacity`} />
                  </button>
                ))}
              </div>
            </div>
          </ScrollArea>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-4 overflow-y-auto">
          {/* Segment Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                {selectedSegment.name}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {selectedSegment.description}
              </p>
            </div>
          </div>

          {/* Rest of your content */}
          <div className="space-y-6">
            <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <KPICard
                title="Customers"
                value={selectedSegment.customers.toString()}
                change="+21%"
                isPositive={true}
                changeLabel="vs last month"
                showTooltip={true}
                tooltipContent="Total number of customers in this segment"
              />
              <KPICard
                title="Average Order Value"
                value={selectedSegment.avgOrderValue.toString()}
                change="+21%"
                isPositive={true}
                changeLabel="vs last month"
                showTooltip={true}
                tooltipContent="Average value of orders placed by customers"
              />
              <KPICard
                title="Average Visits"
                value={selectedSegment.avgVisits}
                change="-21%"
                isPositive={false}
                changeLabel="vs last month"
                showTooltip={true}
                tooltipContent="Average number of visits per customer per month"
              />
              <KPICard
                title="Revenue Contribution"
                value={selectedSegment.revenueContribution}
                change="+21%"
                isPositive={true}
                changeLabel="vs last month"
                showTooltip={true}
                tooltipContent="Percentage of total revenue from this segment"
              />
            </div>

            {/* Chart Section */}
            <Card className="border-gray-300 shadow-none p-2">
              <CardContent className="p-3">
                <div className="flex flex-col lg:flex-row gap-8">
                  <div className="w-full lg:w-32 flex flex-col justify-center">
                    <div className="mb-8">
                      <p className="text-sm text-gray-900 mb-2">Total Customers</p>
                      <div className="text-2xl font-semibold text-gray-900 mb-2">
                        {selectedSegment.totalCustomers}
                      </div>
                      <p className="text-xs">
                        <span className="font-semibold text-green-600">+21%</span>
                        <span className="text-gray-500"> vs last month</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex-1 min-h-50">
                    <ChartContainer config={chartConfig} className="h-50 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                          <XAxis
                            dataKey="date"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 12, fill: "#6B7280" }}
                          />
                          <YAxis hide />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Bar
                            dataKey="value"
                            name="Customers"
                            radius={[4, 4, 0, 0]}
                            fill="#3B82F6"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartContainer>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="p-2 pt-0">
                <div className="bg-[#EEF5FF] rounded-lg p-4 w-full">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm mb-2">Welcome Campaign !</h3>
                      <p className="text-xs text-gray-600">
                        Only 32% of new customers returned in 15 days. Run a welcome offer to
                        improve retention
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-primary border-primary hover:bg-primary-light"
                    >
                      Send Campaign
                    </Button>
                  </div>
                </div>
              </CardFooter>
            </Card>

            {/* Engagement Trend */}
            <div className="flex flex-col gap-4">
              {/* Header Section */}
              <div className="flex flex-col gap-0.5">
                <h3 className="text-base font-semibold text-black leading-6">
                  Customer Engagement Trend
                </h3>
                <p className="text-sm text-[#646464] leading-5">
                  Based on order recency and frequency, the customer engagement rate is derived.
                </p>
              </div>

              {/* Engagement Meter Card */}
              <div className="bg-white border border-[#d2d6db] rounded-lg p-4 flex flex-col gap-6">
                {/* Engagement Scale */}
                <div className="flex flex-col gap-1.5 relative mt-6">
                  {/* Gradient Bar Container */}
                  <div className="relative h-[13.5px]">
                    {/* Current Engagement Badge - Positioned above bar */}
                    <div className="relative">
                      <div
                        className="absolute -top-1.5 transform z-10 flex flex-col items-center"
                        style={{
                          left: `${(selectedSegment.engagement / 10) * 100}%`,
                          transform: "translateX(-50%)",
                        }}
                      >
                        <div className="bg-[#eef5ff] border border-blue rounded-full px-2 py-0.5 flex items-center min-w-max">
                          <span className="text-xs font-semibold text-blue leading-5 whitespace-nowrap">
                            Current: {selectedSegment.engagement}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div
                      className="absolute w-full h-full rounded-full"
                      style={{
                        background:
                          "linear-gradient(90deg, rgba(245, 59, 45, 1) 0%, rgba(245, 88, 46, 1) 12.5%, rgba(248, 218, 25, 1) 49.413%, rgba(106, 183, 59, 1) 87.191%, rgba(83, 171, 64, 1) 100%)",
                      }}
                    />
                  </div>

                  {/* Scale Labels */}
                  <div className="flex justify-between mt-2 text-xs text-black leading-4.5">
                    <span>0</span>
                    <span>2</span>
                    <span>4</span>
                    <span>6</span>
                    <span>8</span>
                    <span className="text-[#039855]">10</span>
                  </div>
                </div>

                {/* Alert Message */}
                <div className="bg-primary-light rounded-lg p-3 flex gap-2 items-center">
                  <AlertCircle className="w-5 h-5 text-primary shrink-0" />
                  <p className="text-sm text-black leading-5">
                    {selectedSegment.engagement < selectedSegment.lastMonthEngagement
                      ? "Customer engagement has dropped compared to last month."
                      : "Customer engagement has improved compared to last month."}
                  </p>
                </div>
              </div>
            </div>

            {/* Customers List */}
            <section aria-label="Segment customers" className="min-w-0 overflow-hidden rounded-lg border border-neutral-stroke bg-card">
              <div className="p-3">{tableHeader}</div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact Details</TableHead>
                    <TableHead>Average Spend</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.length === 0 ? (
                    <TableEmptyRow
                      colSpan={3}
                      title="No customers match this search"
                      description="Try another name, phone number, or email address."
                    />
                  ) : (
                    rows.map((customer) => (
                      <TableRow key={customer.id}>
                        <TableCell>
                          <span className="text-sm font-semibold text-gray-900">{customer.name}</span>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm text-gray-900">
                              <Phone className="h-4 w-4 text-gray-600" />
                              {customer.phone}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-900">
                              <Mail className="h-4 w-4 text-gray-600" />
                              {customer.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-gray-900">
                            ₹ {customer.spend.toLocaleString("en-IN")}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </section>
          </div>
        </div>
      </div>

      <CreateSegmentSidebar
        open={createSegmentOpen}
        onClose={() => setCreateSegmentOpen(false)}
        onCreateSegment={handleCreateSegment}
      />
    </div>
  );
}

const KPICard = ({
  title,
  value,
  change,
  isPositive,
  changeLabel,
  isLoading,
  showTooltip = false,
  tooltipContent = "",
  clickable = false,
  onClick,
  showArrow = false,
  loaderCount = 3,
  padding = "p-4",
  headerPadding = "mb-2",
  headerBgColor = "",
  isSelected = false,
  lineColor = "border-[#4F7D97]",
}) => {
  return (
    <>
      {isLoading ? (
        <>
          {Array.from({ length: loaderCount }).map((_, i) => (
            <div key={i} className="bg-white rounded-lg p-4 border border-[#D2D6DB]">
              <div className="h-4 w-24 bg-gray-200 rounded mb-2 mx-auto"></div>
              <div className="border-b border-dashed border-[#D2D6DB] mb-3"></div>
              <div className="h-6 w-20 bg-gray-200 rounded mb-1 mx-auto"></div>
              <div className="h-3 w-32 bg-gray-200 rounded mt-3 mx-auto"></div>
            </div>
          ))}
        </>
      ) : (
        <div
          className={`relative bg-white rounded-lg ${padding} border border-[#D2D6DB]  text-center transition-all duration-200`}
          onClick={clickable ? () => onClick?.(title) : undefined}
        >
          {showArrow && <ArrowRight size={16} className="absolute right-3 top-3 text-gray-500" />}
          <div
            className={`flex items-center justify-center gap-1 ${headerBgColor} ${headerPadding}`}
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  className={`text-sm text-black relative inline-block ${
                    showTooltip ? "cursor-pointer" : "cursor-default"
                  }`}
                  style={{ width: "fit-content" }}
                >
                  {title || ""}
                  {(title === "At Risk" || !isSelected) && (
                    <span
                      className={`absolute left-0 right-0 -bottom-1 border-t border-dashed ${lineColor}`}
                    />
                  )}
                </span>
              </TooltipTrigger>
              {showTooltip && tooltipContent && (
                <TooltipContent>
                  <p className="max-w-xs">{tooltipContent}</p>
                </TooltipContent>
              )}
            </Tooltip>
          </div>
          <div
            className={`text-xl mt-3 font-semibold ${isSelected ? "text-[#C52031]" : "text-black"} mb-1`}
          >
            {value || 0}
          </div>
          <div
            className={`text-xs font-medium h-10 pt-3 ${isPositive ? "text-green-600" : "text-red-600"}`}
          >
            {change}
            <span className="text-xs text-[#979797] ml-1">{changeLabel || ""}</span>
          </div>
        </div>
      )}
    </>
  );
};

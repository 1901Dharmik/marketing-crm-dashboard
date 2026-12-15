import { ArrowLeft, MessageSquareText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SAMPLE_COMPLETED_CAMPAIGNS } from "@/constants/campaignperformace/sampleDashboardData";
import CampaignDetailsConversionFunnel from "./components/CampaignDetailsConversionFunnel";
import CampaignDetailsPerformanceChart from "./components/CampaignDetailsPerformanceChart";
import { useNavigate, useLocation } from "react-router";

export default function CampaignDetailsPage() {
  const location = useLocation();
  const campaignId = location.state?.campaignId;
  const campaign = SAMPLE_COMPLETED_CAMPAIGNS.campaigns.find(c => c.id === campaignId) || SAMPLE_COMPLETED_CAMPAIGNS.campaigns[0];
  const previewHeight = "470px";
  const navigate = useNavigate();

  return (
    <div className="h-[calc(100vh-52px)] flex flex-col overflow-hidden">
      <div className="sticky top-0 z-10 border-b bg-white px-4 py-2 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h3 className="text-sm font-semibold text-black">{campaign.title}</h3>
            <span className="text-xs text-muted-foreground">Sent On: {campaign.sentDate}</span>
            <Badge className="bg-green-100 text-green-700">{campaign.status}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button size="icon" variant="outline"><MessageSquareText size={18} /></Button>
            <Button onClick={() => navigate("/whatsapp-campaign/performance")} variant="outline" className="gap-1"><ArrowLeft size={16} />Back</Button>
          </div>
        </div>
      </div>

      <div className="flex-1 grid xl:grid-cols-12 gap-4 px-4 pt-4 overflow-hidden">
        <div className="col-span-8 overflow-y-auto pr-2 space-y-4">
          <CampaignDetailsConversionFunnel />
          <CampaignDetailsPerformanceChart />
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Customer Details</CardTitle>
              <Button variant="outline" size="sm">Export CSV</Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                      No customer data available
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <div className="" />
        </div>

        <div className="col-span-4">
          <div
            className="sticky top-0 bg-muted/70 rounded-lg  overflow-hidden flex flex-col items-center justify-center"
            style={{ height: previewHeight }}
          >
            <div className="relative w-[240px] h-[400px]">
              <img
                src="/mobile.svg"
                alt="Phone Frame"
                className="w-full object-contain select-none"
              />
              <div className="absolute top-[14.5%] right-[10%] w-[75%] h-[73%] overflow-hidden">
                <div className="w-full h-full overflow-x-hidden overflow-y-auto px-1.5 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <div className="relative bg-[#e2ffdb] rounded-l-xl rounded-b-xl rounded-tr-none shadow-sm p-3 mt-2 ml-auto">
                    <svg
                      className="absolute -right-2 -top-0.5 w-4 h-6 text-[#e2ffdb]"
                      viewBox="0 0 8 13"
                    >
                      <path
                        d="M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z"
                        fill="currentColor"
                      />
                    </svg>
                    {campaign?.thumbnail && (
                      <div className="mb-2 rounded-lg overflow-hidden">
                        <img
                          src={campaign.thumbnail}
                          alt={campaign.title || "Campaign"}
                          className="w-full h-35 object-cover"
                        />
                      </div>
                    )}
                    <div className="text-xs text-gray-800 mb-3 text-justify whitespace-pre-line">
                      {campaign?.campaignTypes?.join(", ") || "Hello! We have an amazing offer for you."}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

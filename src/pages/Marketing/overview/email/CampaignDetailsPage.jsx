import { ArrowLeft, Mail, Paperclip } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { sampleCampaigns, emailCampaignRecipients } from "./shared/emailDashboardData";
import CampaignDetailsConversionFunnel from "./components/CampaignDetailsConversionFunnel";
import CampaignDetailsPerformanceChart from "./components/CampaignDetailsPerformanceChart";
import { useNavigate, useLocation } from "react-router";

const getStatusBadgeClasses = (status) => {
  const s = String(status || "").toLowerCase();
  if (s === "completed") return "bg-green-100 text-green-700";
  if (s === "running") return "bg-[#FFF0F1] text-[#C52031]";
  if (s === "automated campaign") return "bg-blue-100 text-blue-700";
  return "bg-[#FFF8E5] text-[#D9A541]";
};

export default function CampaignDetailsPage() {
  const location = useLocation();
  const campaignId = location.state?.campaignId;
  const campaign = sampleCampaigns.find((c) => c.id === campaignId) || sampleCampaigns[0];
  const previewHeight = "470px";
  const navigate = useNavigate();

  return (
    <div className="h-[calc(100vh-52px)] flex flex-col overflow-hidden">
      <div className="sticky top-0 z-10 border-b bg-white px-4 py-2 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h3 className="text-sm font-semibold text-black">{campaign.title}</h3>
            <span className="text-xs text-muted-foreground">Sent On: {campaign.sentDate}</span>
            <Badge className={getStatusBadgeClasses(campaign.status)}>{campaign.status}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button size="icon" variant="outline"><Mail size={18} /></Button>
            <Button onClick={() => navigate("/email-campaign-performance")} variant="outline" className="gap-1"><ArrowLeft size={16} />Back</Button>
          </div>
        </div>
      </div>

      <div className="flex-1 grid xl:grid-cols-12 gap-4 px-4 pt-4 overflow-hidden">
        <div className="col-span-8 overflow-y-auto pr-2 space-y-4">
          <CampaignDetailsConversionFunnel />
          <CampaignDetailsPerformanceChart />
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm">Recipient Details</CardTitle>
              <Button variant="outline" size="sm">Export CSV</Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {emailCampaignRecipients.length > 0 ? (
                    emailCampaignRecipients.map((recipient) => (
                      <TableRow key={recipient.id}>
                        <TableCell>{recipient.name}</TableCell>
                        <TableCell className="text-muted-foreground">{recipient.email}</TableCell>
                        <TableCell>
                          <Badge className={getStatusBadgeClasses(recipient.status)}>
                            {recipient.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                        No recipient data available
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <div className="" />
        </div>

        <div className="col-span-4">
          <div
            className="sticky top-0 bg-muted/70 rounded-lg overflow-hidden flex flex-col items-center justify-center"
            style={{ height: previewHeight }}
          >
            {/* Inbox preview in place of WhatsApp's phone frame */}
            <div className="w-[280px] rounded-lg bg-white shadow-sm overflow-hidden">
              <div className="border-b px-3 py-2 space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-500 w-10 shrink-0">From</span>
                  <span className="font-medium truncate">Marketing Team &lt;no-reply@yourdomain.com&gt;</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-500 w-10 shrink-0">To</span>
                  <span className="truncate text-gray-600">All Subscribers</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-500 w-10 shrink-0">Subject</span>
                  <span className="font-semibold truncate">{campaign?.title}</span>
                </div>
              </div>

              <div className="px-3 py-3 h-[300px] overflow-x-hidden overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {campaign?.thumbnail ? (
                  <div className="mb-3 rounded-md overflow-hidden">
                    <img
                      src={campaign.thumbnail}
                      alt={campaign.title || "Campaign"}
                      className="w-full h-32 object-cover"
                    />
                  </div>
                ) : (
                  <div className="mb-3 h-32 rounded-md bg-gray-100 flex items-center justify-center">
                    <Mail size={32} className="text-gray-300" />
                  </div>
                )}
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-full bg-[#C52031] text-white text-[10px] font-semibold flex items-center justify-center">
                    MT
                  </div>
                  <span className="text-xs font-medium">Marketing Team</span>
                </div>
                <div className="text-xs text-gray-700 leading-relaxed whitespace-pre-line">
                  {campaign?.campaignTypes?.length
                    ? `${campaign.campaignTypes.join(", ")} — ${campaign.title}. Open to see what's inside.`
                    : "Hello! We have an amazing offer for you."}
                </div>
              </div>

              <div className="border-t px-3 py-2 flex items-center gap-2 text-[11px] text-gray-400">
                <Paperclip size={12} />
                <span className="truncate">Unsubscribe · View in browser</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

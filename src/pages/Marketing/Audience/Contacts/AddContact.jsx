import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { useNavigate } from "react-router";
import AddManuallyContact from "./components/AddManuallyContact";
import ContactImportUploadStep from "./components/ContactImportUploadStep";

const AddContact = () => {
  const navigate = useNavigate();
  const [addManually, setAddManually] = useState(false);
  const [fileUpload, setFileUpload] = useState(false);

  const actionCards = [
    {
      icon: () => <i className="icon-[solar--user-plus-broken] text-blue size-12" />,
      title: "Add Manually",
      description:
        "Quickly add a single contact by entering their details below. Ideal for adding walk-ins or new regulars you'd like to track and engage with right away.",
      onClick: () => setAddManually(true),
    },
    {
      icon: () => <i className="icon-[solar--upload-minimalistic-line-duotone] text-blue size-12" />,
      title: "Import File",
      description:
        "Import multiple contacts at once using given format file. Download the sample file to ensure your data matches the required format for a smooth upload.",
      onClick: () => setFileUpload(true),
    },
  ];

  return (
    <section className="space-y-8 p-4">
      <div className="">
        <img
          className="h-full w-full rounded-lg"
          alt="Rating"
          src="/customers-banner.svg"
        />
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            How would you like to add contacts ?
          </h3>
          <Button
            size="sm"
            variant="outline"
            className="border-primary text-primary hover:bg-primary/10"
            onClick={() => navigate('/marketing/audience/contacts')}
          >
            View All contacts
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {actionCards.map((action, index) => (
            <Card
              key={index}
              className="p-4 cursor-pointer hover:!border-primary transition-colors group"
              onClick={action.onClick}
            >
              <CardContent className="flex gap-4 items-start p-0">
                <div className="w-11 h-11 flex items-center justify-center p-2.5 bg-blue-50 rounded">
                  <action.icon />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <h4 className="text-base font-semibold text-black">{action.title}</h4>
                    <ArrowRightIcon className="ml-auto w-4 h-4 text-black group-hover:translate-x-1 transition-transform" />
                  </div>
                  <p className="text-xs text-[#686868]">{action.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <AddManuallyContact
        addManually={addManually}
        setAddManually={setAddManually}
      />

      <ContactImportUploadStep
        fileUpload={fileUpload}
        setFileUpload={setFileUpload}
      />

    </section>
  )
}

export default AddContact





import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Info } from "lucide-react"

export default function TemplateForm({ formData, setFormData }) {
  return (
    <div className="flex flex-col gap-[30px]">
      <h2 className="text-xl font-semibold text-black">Template Basics</h2>

      <div className="flex flex-col gap-6 w-full">
        {/* Template Name */}
        <div className="flex flex-col gap-1.5 w-full">
          <label className="flex items-start text-sm font-semibold text-black">
            Template Name
            <span className="text-[#D92D20] text-xs ml-0.5">*</span>
          </label>
          <Input
            value={formData.display_name}
            onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
            className="h-[34px] rounded-[7px] border-[#D2D6DB] bg-white text-sm"
          />
        </div>

        {/* Type */}
        <div className="flex flex-col gap-1.5 w-full">
          <label className="flex items-start text-sm font-semibold text-black">
            Type
            <span className="text-[#D92D20] text-xs ml-0.5">*</span>
          </label>
          <Select
            value={formData.type}
            onValueChange={(val) => setFormData({ ...formData, type: val })}
          >
            <SelectTrigger className="h-[34px] rounded-[8px] border-[#D2D6DB] bg-white text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="no-offer">No offer</SelectItem>
              <SelectItem value="offer">Offer</SelectItem>
              <SelectItem value="alert">Alert</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Category */}
        <div className="flex flex-col gap-1.5 w-full">
          <label className="flex items-start text-sm font-semibold text-black">
            Category
            <span className="text-[#D92D20] text-xs ml-0.5">*</span>
          </label>
          <Select
            value={formData.template_category?.toLowerCase() || "utility"}
            onValueChange={(val) =>
              setFormData({ ...formData, template_category: val.toUpperCase() })
            }
          >
            <SelectTrigger className="h-[34px] rounded-[8px] border-[#D2D6DB] bg-white text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="utility">Utility</SelectItem>
              <SelectItem value="marketing">Marketing</SelectItem>
              <SelectItem value="authentication">Authentication</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-1.5 items-start w-full mt-1">
            <Info className="size-4 shrink-0 text-[#979797]" />
            <p className="text-xs text-[#979797] leading-5">
              Select the category that best matches your message. The final category will be
              assigned by Meta during the approval process.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
import {
  CheckboxControl,
  ComboboxControl,
  CreditCardControl,
  DatePickerControl,
  DatetimePickerControl,
  FileInputControl,
  InputControl,
  InputOtpControl,
  LocationInputControl,
  MultiSelectControl,
  PasswordControl,
  PhoneControl,
  RadioGroupControl,
  RatingControl,
  SelectControl,
  SignatureInputControl,
  SignaturePadControl,
  SliderControl,
  SmartDatetimeInputControl,
  SwitchControl,
  TagsInputControl,
  TextareaControl,
} from "./controls";
import { lit, optionalUnlessRequired, stringSchema } from "./helpers";
import { code, zx } from "./schemaExpr";

export const fieldVariants = [
  {
    name: "Checkbox",
    layout: "control-first",
    defaults: {
      label: "Use different settings for my mobile devices",
      description:
        "You can manage your mobile notifications in the mobile settings page.",
    },
    Control: CheckboxControl,
    defaultValue: () => false,
    schema: (f) =>
      f.required
        ? zx
            .boolean()
            .refine(code((v) => v === true, "(v) => v === true"), {
              message: "Required",
            })
        : zx.boolean().optional(),
    imports: () => ['import { Checkbox } from "@/components/ui/checkbox"'],
    control: (f, b) =>
      `<Checkbox id={${b.id}} checked={${b.value}} onCheckedChange={${b.onChange("checked")}} />`,
  },
  {
    name: "Combobox",
    defaults: {
      label: "Language",
      description: "This is the language that will be used in the dashboard.",
      placeholder: "Select language",
    },
    Control: ComboboxControl,
    defaultValue: () => "",
    schema: (f) => stringSchema(f, "Please select a language."),
    imports: () => ['import { Combobox } from "@/components/ui/combobox"'],
    control: (f, b) =>
      `<Combobox value={${b.value}} onValueChange={${b.onChange("value")}} placeholder=${lit(f.placeholder || "Select language")} />`,
  },
  {
    name: "Date Picker",
    settings: ["locale"],
    defaults: {
      label: "Date of birth",
      description: "Your date of birth is used to calculate your age.",
      placeholder: "Pick a date",
    },
    Control: DatePickerControl,
    defaultValue: () => new Date(),
    schema: (f) => optionalUnlessRequired(f, zx.date()),
    imports: () => ['import { DatePicker } from "@/components/ui/date-picker"'],
    control: (f, b) =>
      `<DatePicker value={${b.value}} onChange={${b.onChange("date")}} />`,
  },
  {
    name: "Datetime Picker",
    settings: ["locale"],
    defaults: {
      label: "Submission Date",
      description: "Add the date of submission with detailly.",
    },
    Control: DatetimePickerControl,
    defaultValue: () => new Date(),
    schema: (f) => optionalUnlessRequired(f, zx.date()),
    imports: () => [
      'import { DatetimePicker } from "@/components/ui/datetime-picker"',
    ],
    control: (f, b) =>
      `<DatetimePicker value={${b.value}} onChange={${b.onChange("date")}} />`,
  },
  {
    name: "File Input",
    defaults: {
      label: "Select File",
      description: "Select a file to upload.",
    },
    Control: FileInputControl,
    defaultValue: () => [],
    schema: (f) =>
      f.required
        ? zx
            .array(zx.any())
            .min(1, { message: "Please select at least one file." })
        : zx.array(zx.any()).optional(),
    imports: () => ['import { FileUploader } from "@/components/ui/file-upload"'],
    control: (f, b) =>
      `<FileUploader value={${b.value}} onValueChange={${b.onChange("files")}} />`,
  },
  {
    name: "Input",
    settings: ["inputType", "range"],
    defaults: {
      label: "Username",
      description: "This is your public display name.",
      placeholder: "shadcn",
      type: "text",
    },
    Control: InputControl,
    defaultValue: () => "",
    schema: (f) => {
      if (f.type === "email") {
        return f.required
          ? zx.string().email({ message: "Invalid email address" })
          : zx.string().email().optional().or(zx.literal(""));
      }
      if (f.type === "number") {
        let num = zx.coerce["number<string>"]();
        if (f.min !== undefined) num = num.min(f.min);
        if (f.max !== undefined) num = num.max(f.max);
        return optionalUnlessRequired(f, num);
      }
      return stringSchema(f);
    },
    imports: () => ['import { Input } from "@/components/ui/input"'],
    control: (f, b) =>
      `<Input id={${b.id}} type=${lit(f.type || "text")} placeholder=${lit(f.placeholder)} value={${b.value}} onChange={(e) => ${b.onChange("e.target.value")}} />`,
  },
  {
    name: "Input OTP",
    defaults: {
      label: "One-Time Password",
      description: "Please enter the one-time password sent to your phone.",
    },
    Control: InputOtpControl,
    defaultValue: () => "",
    schema: (f) =>
      f.required
        ? zx
            .string()
            .min(6, { message: "Your one-time password must be 6 characters." })
        : zx.string().optional(),
    imports: () => [
      'import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"',
    ],
    control: (f, b) =>
      `<InputOTP maxLength={6} value={${b.value}} onChange={${b.onChange("value")}}>\n  <InputOTPGroup>\n    <InputOTPSlot index={0} />\n    <InputOTPSlot index={1} />\n    <InputOTPSlot index={2} />\n    <InputOTPSlot index={3} />\n    <InputOTPSlot index={4} />\n    <InputOTPSlot index={5} />\n  </InputOTPGroup>\n</InputOTP>`,
  },
  {
    name: "Location Input",
    defaults: {
      label: "Select Country",
      description:
        "If your country has states, it will be appear after selecting country",
    },
    Control: LocationInputControl,
    defaultValue: () => ["", ""],
    schema: (f) =>
      f.required
        ? zx.tuple([
            zx.string().min(1, "Country is required"),
            zx.string().optional(),
          ])
        : zx.tuple([zx.string(), zx.string().optional()]).optional(),
    imports: () => [
      'import { LocationSelector } from "@/components/ui/location-input"',
    ],
    control: (f, b) =>
      `<LocationSelector value={${b.value}} onChange={${b.onChange("value")}} />`,
  },
  {
    name: "Multi Select",
    defaults: {
      label: "Select your framework",
      description: "Select multiple options.",
      placeholder: "Select frameworks",
    },
    Control: MultiSelectControl,
    defaultValue: () => [],
    schema: (f) =>
      f.required
        ? zx
            .array(zx.string())
            .min(1, { message: "Select at least one option." })
        : zx.array(zx.string()).optional(),
    imports: () => [
      'import { MultiSelect } from "@/components/ui/multi-select"',
    ],
    control: (f, b) =>
      `<MultiSelect options={[]} value={${b.value}} onValueChange={${b.onChange("value")}} placeholder=${lit(f.placeholder || "Select options")} />`,
  },
  {
    name: "Password",
    settings: ["range"],
    defaults: {
      label: "Password",
      description: "Enter your password.",
      placeholder: "••••••••",
    },
    Control: PasswordControl,
    defaultValue: () => "",
    schema: (f) => stringSchema(f),
    imports: () => [
      'import { PasswordInput } from "@/components/ui/password-input"',
    ],
    control: (f, b) =>
      `<PasswordInput id={${b.id}} placeholder=${lit(f.placeholder)} value={${b.value}} onChange={(e) => ${b.onChange("e.target.value")}} />`,
  },
  {
    name: "Phone",
    defaults: {
      label: "Phone number",
      description: "Enter your phone number.",
      placeholder: "Enter phone number",
    },
    Control: PhoneControl,
    defaultValue: () => "",
    schema: (f) => stringSchema(f, "Phone number is required"),
    imports: () => ['import { PhoneInput } from "@/components/ui/phone-input"'],
    control: (f, b) =>
      `<PhoneInput id={${b.id}} placeholder=${lit(f.placeholder)} value={${b.value}} onChange={${b.onChange("value")}} />`,
  },
  {
    name: "Select",
    defaults: {
      label: "Email",
      description: "You can manage email addresses in your email settings.",
      placeholder: "Select a verified email to display",
    },
    Control: SelectControl,
    defaultValue: () => "",
    schema: (f) => stringSchema(f, "Please select an email to display."),
    imports: () => [
      'import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"',
    ],
    control: (f, b) =>
      `<Select value={${b.value}} onValueChange={${b.onChange("value")}}>\n  <SelectTrigger id={${b.id}}>\n    <SelectValue placeholder=${lit(f.placeholder || "Select an option")} />\n  </SelectTrigger>\n  <SelectContent>\n    <SelectItem value="m@example.com">m@example.com</SelectItem>\n    <SelectItem value="m@google.com">m@google.com</SelectItem>\n    <SelectItem value="m@support.com">m@support.com</SelectItem>\n  </SelectContent>\n</Select>`,
  },
  {
    name: "Signature Input",
    defaults: {
      label: "Sign here",
      description: "Please provide your signature above",
    },
    Control: SignatureInputControl,
    defaultValue: () => "",
    schema: (f) => stringSchema(f, "Signature is required"),
    imports: () => [
      'import { SignatureInput } from "@/components/ui/signature-input"',
    ],
    control: (f, b) =>
      `<SignatureInput value={${b.value}} onChange={${b.onChange("value")}} />`,
  },
  {
    name: "Signature Pad",
    defaults: {
      label: "Signature",
      description: "Draw your signature below",
    },
    Control: SignaturePadControl,
    defaultValue: () => "",
    schema: (f) => stringSchema(f, "Signature is required"),
    imports: () => [
      'import { SignaturePad } from "@/components/ui/signature-pad"',
    ],
    control: (f, b) =>
      `<SignaturePad value={${b.value}} onChange={${b.onChange("value")}} />`,
  },
  {
    name: "Slider",
    settings: ["range", "step"],
    defaults: {
      label: "Set Price",
      description: "Adjust the price by sliding.",
      min: 0,
      max: 100,
      step: 1,
    },
    Control: SliderControl,
    defaultValue: (f) => f.min ?? 0,
    schema: (f) => {
      let num = zx.number();
      if (f.min !== undefined) num = num.min(f.min);
      if (f.max !== undefined) num = num.max(f.max);
      return optionalUnlessRequired(f, num);
    },
    imports: () => ['import { Slider } from "@/components/ui/slider"'],
    control: (f, b) =>
      `<Slider min={${f.min ?? 0}} max={${f.max ?? 100}} step={${f.step ?? 1}} value={[${b.value}]} onValueChange={([val]) => ${b.onChange("val")}} />`,
  },
  {
    name: "Smart Datetime Input",
    settings: ["locale"],
    defaults: {
      label: "What's the best time for you?",
      description: "Please select the full time",
      placeholder: 'e.g. "tomorrow" or "2026-12-20"',
    },
    Control: SmartDatetimeInputControl,
    defaultValue: () => new Date(),
    schema: (f) => optionalUnlessRequired(f, zx.date()),
    imports: () => [
      'import { SmartDatetimeInput } from "@/components/ui/smart-datetime-input"',
    ],
    control: (f, b) =>
      `<SmartDatetimeInput value={${b.value}} onValueChange={${b.onChange("date")}} />`,
  },
  {
    name: "Switch",
    layout: "control-last",
    defaults: {
      label: "Marketing emails",
      description: "Receive emails about new products, features, and more.",
    },
    Control: SwitchControl,
    defaultValue: () => false,
    schema: (f) =>
      f.required
        ? zx
            .boolean()
            .refine(code((v) => v === true, "(v) => v === true"), {
              message: "Required",
            })
        : zx.boolean().optional(),
    imports: () => ['import { Switch } from "@/components/ui/switch"'],
    control: (f, b) =>
      `<Switch id={${b.id}} checked={${b.value}} onCheckedChange={${b.onChange("checked")}} />`,
  },
  {
    name: "Tags Input",
    defaults: {
      label: "Enter your tech stack.",
      description: "Add tags.",
      placeholder: "Add tag...",
    },
    Control: TagsInputControl,
    defaultValue: () => [],
    schema: (f) =>
      f.required
        ? zx.array(zx.string()).min(1, { message: "Add at least one tag." })
        : zx.array(zx.string()).optional(),
    imports: () => ['import { TagInput } from "@/components/ui/tag-input"'],
    control: (f, b) =>
      `<TagInput value={${b.value}} onChange={${b.onChange("tags")}} placeholder=${lit(f.placeholder || "Add tag...")} />`,
  },
  {
    name: "Textarea",
    settings: ["range"],
    defaults: {
      label: "Bio",
      description: "You can @mention other users and organizations.",
      placeholder: "Tell us a little bit about yourself",
    },
    Control: TextareaControl,
    defaultValue: () => "",
    schema: (f) => stringSchema(f),
    imports: () => ['import { Textarea } from "@/components/ui/textarea"'],
    control: (f, b) =>
      `<Textarea id={${b.id}} placeholder=${lit(f.placeholder)} value={${b.value}} onChange={(e) => ${b.onChange("e.target.value")}} />`,
  },
  {
    name: "Rating",
    isNew: true,
    defaults: {
      label: "Rating",
      description: "Please rate your experience.",
    },
    Control: RatingControl,
    defaultValue: () => 0,
    schema: (f) =>
      f.required
        ? zx.number().min(1, { message: "Please select a rating." }).max(5)
        : zx.number().min(0).max(5).optional(),
    imports: () => ['import { Rating } from "@/components/ui/rating"'],
    control: (f, b) =>
      `<Rating value={${b.value}} onChange={${b.onChange("value")}} />`,
  },
  {
    name: "Radio Group",
    isNew: true,
    defaults: {
      label: "Gender",
      description: "Select your gender",
    },
    Control: RadioGroupControl,
    defaultValue: () => "",
    schema: (f) => stringSchema(f, "Please select an option."),
    imports: () => [
      'import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"',
      'import { Label } from "@/components/ui/label"',
    ],
    control: (f, b) =>
      `<RadioGroup value={${b.value}} onValueChange={${b.onChange("value")}}>\n  <div className="flex items-center gap-2">\n    <RadioGroupItem value="male" id="male" />\n    <Label htmlFor="male">Male</Label>\n  </div>\n  <div className="flex items-center gap-2">\n    <RadioGroupItem value="female" id="female" />\n    <Label htmlFor="female">Female</Label>\n  </div>\n  <div className="flex items-center gap-2">\n    <RadioGroupItem value="other" id="other" />\n    <Label htmlFor="other">Other</Label>\n  </div>\n</RadioGroup>`,
  },
  {
    name: "Credit Card",
    isNew: true,
    defaults: {
      label: "Payment Information",
      description: "Enter your credit card details.",
    },
    Control: CreditCardControl,
    defaultValue: () => ({
      cardholderName: "",
      cardNumber: "",
      expiryMonth: "",
      expiryYear: "",
      cvv: "",
    }),
    schema: (f) =>
      optionalUnlessRequired(
        f,
        zx.object({
          cardholderName: zx.string().min(1, "Cardholder name is required"),
          cardNumber: zx.string().min(12, "Card number is required"),
          expiryMonth: zx.string().min(2, "Required"),
          expiryYear: zx.string().min(2, "Required"),
          cvv: zx.string().min(3, "Required"),
        })
      ),
    imports: () => ['import { CreditCard } from "@/components/ui/credit-card"'],
    control: (f, b) =>
      `<CreditCard value={${b.value}} onChange={${b.onChange("value")}} />`,
  },
];

const byName = new Map(fieldVariants.map((variant) => [variant.name, variant]));

export function getFieldVariant(name) {
  const variant = byName.get(name);
  if (!variant) throw new Error(`Unknown field variant: ${name}`);
  return variant;
}

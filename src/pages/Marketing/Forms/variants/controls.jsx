import { useEffect, useRef, useState } from "react";
import { format, addDays, parseISO, isValid } from "date-fns";
import * as Locales from "date-fns/locale";
import {
  CalendarIcon,
  Check,
  ChevronsUpDown,
  CreditCard,
  Eraser,
  Eye,
  EyeOff,
  Star,
  Upload,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { MultiSelect } from "@/components/ui/multi-select";
import { PhoneInput } from "@/components/ui/phone-input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { TagInput } from "@/components/ui/tag-input";
import { Textarea } from "@/components/ui/textarea";

const FRAMEWORK_OPTIONS = [
  { label: "Next.js", value: "nextjs" },
  { label: "React", value: "react" },
  { label: "Remix", value: "remix" },
  { label: "Astro", value: "astro" },
  { label: "SvelteKit", value: "sveltekit" },
];

const LANGUAGES = [
  { label: "English", value: "en" },
  { label: "Spanish", value: "es" },
  { label: "French", value: "fr" },
  { label: "German", value: "de" },
  { label: "Japanese", value: "ja" },
  { label: "Hindi", value: "hi" },
];

const LOCATION_DATA = {
  "United States": ["California", "New York", "Texas", "Florida", "Washington"],
  India: ["Gujarat", "Maharashtra", "Karnataka", "Delhi", "Tamil Nadu"],
  "United Kingdom": ["England", "Scotland", "Wales", "Northern Ireland"],
  Canada: ["Ontario", "Quebec", "British Columbia", "Alberta"],
  Australia: ["New South Wales", "Victoria", "Queensland", "Western Australia"],
};

export function InputControl({ field, id, value, onChange, onBlur, invalid }) {
  return (
    <Input
      id={id}
      type={field.type || "text"}
      placeholder={field.placeholder || ""}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      disabled={field.disabled}
      aria-invalid={invalid}
    />
  );
}

export function TextareaControl({
  field,
  id,
  value,
  onChange,
  onBlur,
  invalid,
}) {
  return (
    <Textarea
      id={id}
      placeholder={field.placeholder || ""}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      disabled={field.disabled}
      aria-invalid={invalid}
    />
  );
}

export function PasswordControl({
  field,
  id,
  value,
  onChange,
  onBlur,
  invalid,
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        type={visible ? "text" : "password"}
        placeholder={field.placeholder || "••••••••"}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        disabled={field.disabled}
        aria-invalid={invalid}
        className="pr-10"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={field.disabled}
        onClick={() => setVisible((prev) => !prev)}
        className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:bg-transparent"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </Button>
    </div>
  );
}

export function CheckboxControl({ field, id, value, onChange, invalid }) {
  return (
    <Checkbox
      id={id}
      checked={Boolean(value)}
      onCheckedChange={(checked) => onChange(Boolean(checked))}
      disabled={field.disabled}
      aria-invalid={invalid}
    />
  );
}

export function SwitchControl({ field, id, value, onChange, invalid }) {
  return (
    <Switch
      id={id}
      checked={Boolean(value)}
      onCheckedChange={(checked) => onChange(Boolean(checked))}
      disabled={field.disabled}
      aria-invalid={invalid}
    />
  );
}

export function SelectControl({ field, id, value, onChange, invalid }) {
  return (
    <Select
      value={value ?? ""}
      onValueChange={onChange}
      disabled={field.disabled}
    >
      <SelectTrigger id={id} aria-invalid={invalid}>
        <SelectValue placeholder={field.placeholder || "Select an option"} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="m@example.com">m@example.com</SelectItem>
        <SelectItem value="m@google.com">m@google.com</SelectItem>
        <SelectItem value="m@support.com">m@support.com</SelectItem>
      </SelectContent>
    </Select>
  );
}

export function ComboboxControl({ field, id, value, onChange, invalid }) {
  const [open, setOpen] = useState(false);
  const selected = LANGUAGES.find((lang) => lang.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-invalid={invalid}
          disabled={field.disabled}
          className={cn(
            "w-full justify-between font-normal",
            !selected && "text-muted-foreground"
          )}
        >
          {selected ? selected.label : field.placeholder || "Select language"}
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[240px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search language..." />
          <CommandList>
            <CommandEmpty>No language found.</CommandEmpty>
            <CommandGroup>
              {LANGUAGES.map((lang) => (
                <CommandItem
                  key={lang.value}
                  value={lang.label}
                  onSelect={() => {
                    onChange(lang.value);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 size-4",
                      value === lang.value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {lang.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export function DatePickerControl({ field, id, value, onChange, invalid }) {
  const dateLocale = field.locale ? Locales[field.locale] : undefined;
  const dateValue =
    value instanceof Date ? value : value ? new Date(value) : undefined;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={field.disabled}
          aria-invalid={invalid}
          className={cn(
            "w-full justify-start text-left font-normal",
            !dateValue && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 size-4" />
          {dateValue ? (
            format(
              dateValue,
              "PPP",
              dateLocale ? { locale: dateLocale } : undefined
            )
          ) : (
            <span>{field.placeholder || "Pick a date"}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={dateValue}
          onSelect={(date) => onChange(date)}
          locale={dateLocale}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}

export function DatetimePickerControl({ field, id, value, onChange, invalid }) {
  const dateLocale = field.locale ? Locales[field.locale] : undefined;
  const current =
    value instanceof Date ? value : value ? new Date(value) : new Date();
  const timeString = `${String(current.getHours()).padStart(2, "0")}:${String(
    current.getMinutes()
  ).padStart(2, "0")}`;

  const handleDateSelect = (selectedDate) => {
    if (!selectedDate) return;
    const next = new Date(selectedDate);
    next.setHours(current.getHours(), current.getMinutes(), 0, 0);
    onChange(next);
  };

  const handleTimeChange = (e) => {
    const [hours, minutes] = e.target.value.split(":").map(Number);
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return;
    const next = new Date(current);
    next.setHours(hours, minutes, 0, 0);
    onChange(next);
  };

  const formattedDate = format(
    current,
    field.hour12 ? "PPP p" : "PPP HH:mm",
    dateLocale ? { locale: dateLocale } : undefined
  );

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={field.disabled}
            aria-invalid={invalid}
            className="flex-1 justify-start text-left font-normal"
          >
            <CalendarIcon className="mr-2 size-4" />
            {formattedDate}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={current}
            onSelect={handleDateSelect}
            locale={dateLocale}
            initialFocus
          />
        </PopoverContent>
      </Popover>
      <Input
        type="time"
        value={timeString}
        onChange={handleTimeChange}
        disabled={field.disabled}
        className="w-full sm:w-32"
      />
    </div>
  );
}

export function SmartDatetimeInputControl({
  field,
  id,
  value,
  onChange,
  invalid,
}) {
  const [text, setText] = useState("");
  const current = value instanceof Date ? value : undefined;

  const parseNaturalText = (raw) => {
    const lower = raw.trim().toLowerCase();
    const now = new Date();
    if (!lower) return null;
    if (lower === "today") return now;
    if (lower === "tomorrow") return addDays(now, 1);
    if (lower === "next week") return addDays(now, 7);
    const iso = parseISO(raw);
    if (isValid(iso)) return iso;
    const parsed = new Date(raw);
    return isValid(parsed) ? parsed : null;
  };

  return (
    <div className="flex gap-2">
      <Input
        id={id}
        value={text}
        placeholder={field.placeholder || 'e.g. "tomorrow" or "2026-12-20"'}
        disabled={field.disabled}
        aria-invalid={invalid}
        onChange={(e) => {
          const val = e.target.value;
          setText(val);
          const parsed = parseNaturalText(val);
          if (parsed) onChange(parsed);
        }}
      />
      <Popover>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={field.disabled}
          >
            <CalendarIcon className="size-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            mode="single"
            selected={current}
            onSelect={(date) => {
              if (date) {
                onChange(date);
                setText(format(date, "PPP"));
              }
            }}
            initialFocus
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function FileInputControl({ field, id, value, onChange, invalid }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const files = Array.isArray(value) ? value : [];

  const handleFiles = (fileList) => {
    onChange([...files, ...Array.from(fileList || [])]);
  };

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={0}
        onClick={() => !field.disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !field.disabled) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!field.disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!field.disabled) handleFiles(e.dataTransfer.files);
        }}
        aria-invalid={invalid}
        className={cn(
          "flex flex-col items-center justify-center rounded-lg border border-dashed p-5 text-center transition-colors cursor-pointer",
          dragging
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-primary/50",
          field.disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <Upload className="mb-2 size-6 text-muted-foreground" />
        <p className="text-sm font-medium">Click or drag files to upload</p>
        <p className="text-xs text-muted-foreground">
          SVG, PNG, JPG or PDF (max 5MB)
        </p>
        <input
          ref={inputRef}
          id={id}
          type="file"
          multiple
          className="hidden"
          disabled={field.disabled}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
      {files.length > 0 && (
        <ul className="space-y-1">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${idx}`}
              className="flex items-center justify-between rounded-md border bg-muted/40 px-2.5 py-1.5 text-xs"
            >
              <span className="truncate">{file.name}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-5"
                onClick={() =>
                  onChange(files.filter((_, itemIdx) => itemIdx !== idx))
                }
              >
                <X className="size-3" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function InputOtpControl({ field, id, value, onChange, invalid }) {
  return (
    <InputOTP
      id={id}
      maxLength={6}
      value={value ?? ""}
      onChange={onChange}
      disabled={field.disabled}
      aria-invalid={invalid}
    >
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
        <InputOTPSlot index={4} />
        <InputOTPSlot index={5} />
      </InputOTPGroup>
    </InputOTP>
  );
}

export function LocationInputControl({ field, id, value, onChange, invalid }) {
  const countries = Object.keys(LOCATION_DATA);
  const [country, state] = Array.isArray(value) ? value : ["", ""];
  const states = country ? LOCATION_DATA[country] ?? [] : [];

  return (
    <div id={id} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <Select
        value={country || ""}
        onValueChange={(nextCountry) => onChange([nextCountry, ""])}
        disabled={field.disabled}
      >
        <SelectTrigger aria-invalid={invalid}>
          <SelectValue placeholder="Select country" />
        </SelectTrigger>
        <SelectContent>
          {countries.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={state || ""}
        onValueChange={(nextState) => onChange([country, nextState])}
        disabled={field.disabled || states.length === 0}
      >
        <SelectTrigger aria-invalid={invalid}>
          <SelectValue placeholder="Select state" />
        </SelectTrigger>
        <SelectContent>
          {states.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function MultiSelectControl({ field, value, onChange }) {
  return (
    <MultiSelect
      options={FRAMEWORK_OPTIONS}
      value={Array.isArray(value) ? value : []}
      onValueChange={onChange}
      placeholder={field.placeholder || "Select frameworks"}
      disabled={field.disabled}
    />
  );
}

export function PhoneControl({ field, id, value, onChange }) {
  return (
    <PhoneInput
      id={id}
      value={value ?? ""}
      onChange={onChange}
      placeholder={field.placeholder || "Enter phone number"}
      disabled={field.disabled}
    />
  );
}

export function TagsInputControl({ field, id, value, onChange }) {
  return (
    <TagInput
      id={id}
      value={Array.isArray(value) ? value : []}
      onChange={onChange}
      placeholder={field.placeholder || "Add tag and press Enter..."}
      disabled={field.disabled}
    />
  );
}

export function SliderControl({ field, id, value, onChange }) {
  const min = field.min ?? 0;
  const max = field.max ?? 100;
  const step = field.step ?? 1;
  const numeric = typeof value === "number" ? value : min;

  return (
    <div className="space-y-2 pt-1">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Min: {min}</span>
        <span className="font-medium text-foreground">{numeric}</span>
        <span>Max: {max}</span>
      </div>
      <Slider
        id={id}
        min={min}
        max={max}
        step={step}
        value={[numeric]}
        onValueChange={([next]) => onChange(next)}
        disabled={field.disabled}
      />
    </div>
  );
}

export function RatingControl({ field, id, value, onChange }) {
  const [hovered, setHovered] = useState(0);
  const current = Number(value) || 0;

  return (
    <div id={id} className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = (hovered || current) >= star;
        return (
          <button
            key={star}
            type="button"
            disabled={field.disabled}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange(star)}
            className="rounded p-0.5 transition-transform hover:scale-110 disabled:opacity-50"
            aria-label={`Rate ${star} out of 5`}
          >
            <Star
              className={cn(
                "size-5 transition-colors",
                active
                  ? "fill-amber-400 text-amber-400"
                  : "text-muted-foreground/40"
              )}
            />
          </button>
        );
      })}
    </div>
  );
}

export function RadioGroupControl({ field, id, value, onChange }) {
  const options = [
    { label: "Male", value: "male" },
    { label: "Female", value: "female" },
    { label: "Other", value: "other" },
  ];

  return (
    <RadioGroup
      id={id}
      value={value ?? ""}
      onValueChange={onChange}
      disabled={field.disabled}
      className="flex flex-col gap-2"
    >
      {options.map((opt) => (
        <div key={opt.value} className="flex items-center gap-2">
          <RadioGroupItem value={opt.value} id={`${id}-${opt.value}`} />
          <Label htmlFor={`${id}-${opt.value}`} className="font-normal">
            {opt.label}
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
}

function CanvasSignature({ id, value, onChange, disabled, withColorPicker }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const [strokeColor, setStrokeColor] = useState("#0f172a");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2;
  }, []);

  const getPoint = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const startDrawing = (e) => {
    if (disabled) return;
    drawing.current = true;
    const ctx = canvasRef.current.getContext("2d");
    const pt = getPoint(e);
    ctx.strokeStyle = strokeColor;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const draw = (e) => {
    if (!drawing.current || disabled) return;
    const ctx = canvasRef.current.getContext("2d");
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!drawing.current) return;
    drawing.current = false;
    onChange(canvasRef.current.toDataURL());
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onChange("");
  };

  return (
    <div id={id} className="space-y-2">
      <div className="relative overflow-hidden rounded-lg border bg-background">
        <canvas
          ref={canvasRef}
          width={420}
          height={130}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="h-[130px] w-full cursor-crosshair touch-none"
        />
        {!value && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
            Sign here
          </span>
        )}
      </div>
      <div className="flex items-center justify-between">
        {withColorPicker ? (
          <div className="flex items-center gap-1.5">
            {["#0f172a", "#2563eb", "#dc2626"].map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setStrokeColor(color)}
                className={cn(
                  "size-4 rounded-full border",
                  strokeColor === color && "ring-2 ring-primary ring-offset-1"
                )}
                style={{ backgroundColor: color }}
                aria-label={`Select pen color ${color}`}
              />
            ))}
          </div>
        ) : (
          <span />
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={clear}
          disabled={disabled}
          className="h-7 px-2 text-xs"
        >
          <Eraser className="mr-1 size-3.5" />
          Clear
        </Button>
      </div>
    </div>
  );
}

export function SignatureInputControl(props) {
  return (
    <CanvasSignature
      id={props.id}
      value={props.value}
      onChange={props.onChange}
      disabled={props.field.disabled}
      withColorPicker={false}
    />
  );
}

export function SignaturePadControl(props) {
  return (
    <CanvasSignature
      id={props.id}
      value={props.value}
      onChange={props.onChange}
      disabled={props.field.disabled}
      withColorPicker={true}
    />
  );
}

export function CreditCardControl({ field, id, value, onChange, invalid }) {
  const card = value && typeof value === "object" ? value : {};
  const update = (patch) => onChange({ ...card, ...patch });

  return (
    <div id={id} className="space-y-2.5 rounded-lg border p-3">
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <CreditCard className="size-4" />
        <span>Card Details</span>
      </div>
      <Input
        placeholder="Cardholder Name"
        value={card.cardholderName ?? ""}
        onChange={(e) => update({ cardholderName: e.target.value })}
        disabled={field.disabled}
        aria-invalid={invalid}
      />
      <Input
        placeholder="1234 5678 9012 3456"
        value={card.cardNumber ?? ""}
        onChange={(e) => update({ cardNumber: e.target.value })}
        disabled={field.disabled}
        aria-invalid={invalid}
      />
      <div className="grid grid-cols-3 gap-2">
        <Input
          placeholder="MM"
          maxLength={2}
          value={card.expiryMonth ?? ""}
          onChange={(e) => update({ expiryMonth: e.target.value })}
          disabled={field.disabled}
        />
        <Input
          placeholder="YY"
          maxLength={2}
          value={card.expiryYear ?? ""}
          onChange={(e) => update({ expiryYear: e.target.value })}
          disabled={field.disabled}
        />
        <Input
          placeholder="CVV"
          maxLength={4}
          value={card.cvv ?? ""}
          onChange={(e) => update({ cvv: e.target.value })}
          disabled={field.disabled}
        />
      </div>
    </div>
  );
}

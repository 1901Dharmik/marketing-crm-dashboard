import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const defaultCountryCodes = [
    { code: "+1", country: "United States", flag: "icon-[circle-flags--us]" },
    { code: "+91", country: "India", flag: "icon-[circle-flags--in]" },
  { code: "+93", country: "Afghanistan", flag: "icon-[circle-flags--af]" },
  { code: "+355", country: "Albania", flag: "icon-[circle-flags--al]" },
  { code: "+213", country: "Algeria", flag: "icon-[circle-flags--dz]" },
  { code: "+376", country: "Andorra", flag: "icon-[circle-flags--ad]" },
  { code: "+244", country: "Angola", flag: "icon-[circle-flags--ao]" },
  {code: "+1-268",country: "Antigua and Barbuda",flag: "icon-[circle-flags--ag]",},
  { code: "+54", country: "Argentina", flag: "icon-[circle-flags--ar]" },
  { code: "+374", country: "Armenia", flag: "icon-[circle-flags--am]" },
  { code: "+61", country: "Australia", flag: "icon-[circle-flags--au]" },
  { code: "+43", country: "Austria", flag: "icon-[circle-flags--at]" },
  { code: "+994", country: "Azerbaijan", flag: "icon-[circle-flags--az]" },
  { code: "+1-242", country: "Bahamas", flag: "icon-[circle-flags--bs]" },
  { code: "+973", country: "Bahrain", flag: "icon-[circle-flags--bh]" },
  { code: "+880", country: "Bangladesh", flag: "icon-[circle-flags--bd]" },
  { code: "+1-246", country: "Barbados", flag: "icon-[circle-flags--bb]" },
  { code: "+375", country: "Belarus", flag: "icon-[circle-flags--by]" },
  { code: "+32", country: "Belgium", flag: "icon-[circle-flags--be]" },
  { code: "+501", country: "Belize", flag: "icon-[circle-flags--bz]" },
  { code: "+229", country: "Benin", flag: "icon-[circle-flags--bj]" },
  { code: "+975", country: "Bhutan", flag: "icon-[circle-flags--bt]" },
  { code: "+591", country: "Bolivia", flag: "icon-[circle-flags--bo]" },
  {code: "+387",country: "Bosnia and Herzegovina",flag: "icon-[circle-flags--ba]",},
  { code: "+267", country: "Botswana", flag: "icon-[circle-flags--bw]" },
  { code: "+55", country: "Brazil", flag: "icon-[circle-flags--br]" },
  { code: "+673", country: "Brunei", flag: "icon-[circle-flags--bn]" },
  { code: "+359", country: "Bulgaria", flag: "icon-[circle-flags--bg]" },
  { code: "+226", country: "Burkina Faso", flag: "icon-[circle-flags--bf]" },
  { code: "+257", country: "Burundi", flag: "icon-[circle-flags--bi]" },
  { code: "+238", country: "Cabo Verde", flag: "icon-[circle-flags--cv]" },
  { code: "+855", country: "Cambodia", flag: "icon-[circle-flags--kh]" },
  { code: "+237", country: "Cameroon", flag: "icon-[circle-flags--cm]" },
  { code: "+1", country: "Canada", flag: "icon-[circle-flags--ca]" },
  {code: "+236",country: "Central African Republic",flag: "icon-[circle-flags--cf]",},
  { code: "+235", country: "Chad", flag: "icon-[circle-flags--td]" },
  { code: "+56", country: "Chile", flag: "icon-[circle-flags--cl]" },
  { code: "+86", country: "China", flag: "icon-[circle-flags--cn]" },
  { code: "+57", country: "Colombia", flag: "icon-[circle-flags--co]" },
  { code: "+269", country: "Comoros", flag: "icon-[circle-flags--km]" },
  { code: "+242", country: "Congo", flag: "icon-[circle-flags--cg]" },
  {code: "+243",country: "Congo (Democratic Republic)",flag: "icon-[circle-flags--cd]",},
  { code: "+506", country: "Costa Rica", flag: "icon-[circle-flags--cr]" },
  { code: "+225", country: "Côte d'Ivoire", flag: "icon-[circle-flags--ci]" },
  { code: "+385", country: "Croatia", flag: "icon-[circle-flags--hr]" },
  { code: "+53", country: "Cuba", flag: "icon-[circle-flags--cu]" },
  { code: "+357", country: "Cyprus", flag: "icon-[circle-flags--cy]" },
  { code: "+420", country: "Czech Republic", flag: "icon-[circle-flags--cz]" },
  { code: "+45", country: "Denmark", flag: "icon-[circle-flags--dk]" },
  { code: "+253", country: "Djibouti", flag: "icon-[circle-flags--dj]" },
  { code: "+1-767", country: "Dominica", flag: "icon-[circle-flags--dm]" },
  {code: "+1-809",country: "Dominican Republic",flag: "icon-[circle-flags--do]",},
  { code: "+593", country: "Ecuador", flag: "icon-[circle-flags--ec]" },
  { code: "+20", country: "Egypt", flag: "icon-[circle-flags--eg]" },
  { code: "+503", country: "El Salvador", flag: "icon-[circle-flags--sv]" },
  {code: "+240",country: "Equatorial Guinea",flag: "icon-[circle-flags--gq]",},
  { code: "+291", country: "Eritrea", flag: "icon-[circle-flags--er]" },
  { code: "+372", country: "Estonia", flag: "icon-[circle-flags--ee]" },
  { code: "+251", country: "Ethiopia", flag: "icon-[circle-flags--et]" },
  { code: "+679", country: "Fiji", flag: "icon-[circle-flags--fj]" },
  { code: "+358", country: "Finland", flag: "icon-[circle-flags--fi]" },
  { code: "+33", country: "France", flag: "icon-[circle-flags--fr]" },
  { code: "+241", country: "Gabon", flag: "icon-[circle-flags--ga]" },
  { code: "+220", country: "Gambia", flag: "icon-[circle-flags--gm]" },
  { code: "+995", country: "Georgia", flag: "icon-[circle-flags--ge]" },
  { code: "+49", country: "Germany", flag: "icon-[circle-flags--de]" },
  { code: "+233", country: "Ghana", flag: "icon-[circle-flags--gh]" },
  { code: "+30", country: "Greece", flag: "icon-[circle-flags--gr]" },
  { code: "+1-473", country: "Grenada", flag: "icon-[circle-flags--gd]" },
  { code: "+502", country: "Guatemala", flag: "icon-[circle-flags--gt]" },
  { code: "+224", country: "Guinea", flag: "icon-[circle-flags--gn]" },
  { code: "+245", country: "Guinea-Bissau", flag: "icon-[circle-flags--gw]" },
  { code: "+592", country: "Guyana", flag: "icon-[circle-flags--gy]" },
  { code: "+509", country: "Haiti", flag: "icon-[circle-flags--ht]" },
  { code: "+504", country: "Honduras", flag: "icon-[circle-flags--hn]" },
  { code: "+36", country: "Hungary", flag: "icon-[circle-flags--hu]" },
  { code: "+354", country: "Iceland", flag: "icon-[circle-flags--is]" },

  { code: "+62", country: "Indonesia", flag: "icon-[circle-flags--id]" },
  { code: "+98", country: "Iran", flag: "icon-[circle-flags--ir]" },
  { code: "+964", country: "Iraq", flag: "icon-[circle-flags--iq]" },
  { code: "+353", country: "Ireland", flag: "icon-[circle-flags--ie]" },
  { code: "+972", country: "Israel", flag: "icon-[circle-flags--il]" },
  { code: "+39", country: "Italy", flag: "icon-[circle-flags--it]" },
  { code: "+1-876", country: "Jamaica", flag: "icon-[circle-flags--jm]" },
  { code: "+81", country: "Japan", flag: "icon-[circle-flags--jp]" },
  { code: "+962", country: "Jordan", flag: "icon-[circle-flags--jo]" },
  { code: "+7", country: "Kazakhstan", flag: "icon-[circle-flags--kz]" },
  { code: "+254", country: "Kenya", flag: "icon-[circle-flags--ke]" },
  { code: "+686", country: "Kiribati", flag: "icon-[circle-flags--ki]" },
  { code: "+850", country: "North Korea", flag: "icon-[circle-flags--kp]" },
  { code: "+82", country: "South Korea", flag: "icon-[circle-flags--kr]" },
  { code: "+965", country: "Kuwait", flag: "icon-[circle-flags--kw]" },
  { code: "+996", country: "Kyrgyzstan", flag: "icon-[circle-flags--kg]" },
  { code: "+856", country: "Laos", flag: "icon-[circle-flags--la]" },
  { code: "+371", country: "Latvia", flag: "icon-[circle-flags--lv]" },
  { code: "+961", country: "Lebanon", flag: "icon-[circle-flags--lb]" },
  { code: "+266", country: "Lesotho", flag: "icon-[circle-flags--ls]" },
  { code: "+231", country: "Liberia", flag: "icon-[circle-flags--lr]" },
  { code: "+218", country: "Libya", flag: "icon-[circle-flags--ly]" },
  { code: "+423", country: "Liechtenstein", flag: "icon-[circle-flags--li]" },
  { code: "+370", country: "Lithuania", flag: "icon-[circle-flags--lt]" },
  { code: "+352", country: "Luxembourg", flag: "icon-[circle-flags--lu]" },
  { code: "+261", country: "Madagascar", flag: "icon-[circle-flags--mg]" },
  { code: "+265", country: "Malawi", flag: "icon-[circle-flags--mw]" },
  { code: "+60", country: "Malaysia", flag: "icon-[circle-flags--my]" },
  { code: "+960", country: "Maldives", flag: "icon-[circle-flags--mv]" },
  { code: "+223", country: "Mali", flag: "icon-[circle-flags--ml]" },
  { code: "+356", country: "Malta", flag: "icon-[circle-flags--mt]" },
  {
    code: "+692",
    country: "Marshall Islands",
    flag: "icon-[circle-flags--mh]",
  },
  { code: "+222", country: "Mauritania", flag: "icon-[circle-flags--mr]" },
  { code: "+230", country: "Mauritius", flag: "icon-[circle-flags--mu]" },
  { code: "+52", country: "Mexico", flag: "icon-[circle-flags--mx]" },
  { code: "+691", country: "Micronesia", flag: "icon-[circle-flags--fm]" },
  { code: "+373", country: "Moldova", flag: "icon-[circle-flags--md]" },
  { code: "+377", country: "Monaco", flag: "icon-[circle-flags--mc]" },
  { code: "+976", country: "Mongolia", flag: "icon-[circle-flags--mn]" },
  { code: "+382", country: "Montenegro", flag: "icon-[circle-flags--me]" },
  { code: "+212", country: "Morocco", flag: "icon-[circle-flags--ma]" },
  { code: "+258", country: "Mozambique", flag: "icon-[circle-flags--mz]" },
  { code: "+95", country: "Myanmar", flag: "icon-[circle-flags--mm]" },
  { code: "+264", country: "Namibia", flag: "icon-[circle-flags--na]" },
  { code: "+674", country: "Nauru", flag: "icon-[circle-flags--nr]" },
  { code: "+977", country: "Nepal", flag: "icon-[circle-flags--np]" },
  { code: "+31", country: "Netherlands", flag: "icon-[circle-flags--nl]" },
  { code: "+64", country: "New Zealand", flag: "icon-[circle-flags--nz]" },
  { code: "+505", country: "Nicaragua", flag: "icon-[circle-flags--ni]" },
  { code: "+227", country: "Niger", flag: "icon-[circle-flags--ne]" },
  { code: "+234", country: "Nigeria", flag: "icon-[circle-flags--ng]" },
  { code: "+389", country: "North Macedonia", flag: "icon-[circle-flags--mk]" },
  { code: "+47", country: "Norway", flag: "icon-[circle-flags--no]" },
  { code: "+968", country: "Oman", flag: "icon-[circle-flags--om]" },
  { code: "+92", country: "Pakistan", flag: "icon-[circle-flags--pk]" },
  { code: "+680", country: "Palau", flag: "icon-[circle-flags--pw]" },
  { code: "+507", country: "Panama", flag: "icon-[circle-flags--pa]" },
  {
    code: "+675",
    country: "Papua New Guinea",
    flag: "icon-[circle-flags--pg]",
  },
  { code: "+595", country: "Paraguay", flag: "icon-[circle-flags--py]" },
  { code: "+51", country: "Peru", flag: "icon-[circle-flags--pe]" },
  { code: "+63", country: "Philippines", flag: "icon-[circle-flags--ph]" },
  { code: "+48", country: "Poland", flag: "icon-[circle-flags--pl]" },
  { code: "+351", country: "Portugal", flag: "icon-[circle-flags--pt]" },
  { code: "+974", country: "Qatar", flag: "icon-[circle-flags--qa]" },
  { code: "+40", country: "Romania", flag: "icon-[circle-flags--ro]" },
  { code: "+7", country: "Russia", flag: "icon-[circle-flags--ru]" },
  { code: "+250", country: "Rwanda", flag: "icon-[circle-flags--rw]" },
  {
    code: "+1-869",
    country: "Saint Kitts and Nevis",
    flag: "icon-[circle-flags--kn]",
  },
  { code: "+1-758", country: "Saint Lucia", flag: "icon-[circle-flags--lc]" },
  {
    code: "+1-784",
    country: "Saint Vincent and the Grenadines",
    flag: "icon-[circle-flags--vc]",
  },
  { code: "+685", country: "Samoa", flag: "icon-[circle-flags--ws]" },
  { code: "+378", country: "San Marino", flag: "icon-[circle-flags--sm]" },
  {
    code: "+239",
    country: "Sao Tome and Principe",
    flag: "icon-[circle-flags--st]",
  },
  { code: "+966", country: "Saudi Arabia", flag: "icon-[circle-flags--sa]" },
  { code: "+221", country: "Senegal", flag: "icon-[circle-flags--sn]" },
  { code: "+381", country: "Serbia", flag: "icon-[circle-flags--rs]" },
  { code: "+248", country: "Seychelles", flag: "icon-[circle-flags--sc]" },
  { code: "+232", country: "Sierra Leone", flag: "icon-[circle-flags--sl]" },
  { code: "+65", country: "Singapore", flag: "icon-[circle-flags--sg]" },
  { code: "+421", country: "Slovakia", flag: "icon-[circle-flags--sk]" },
  { code: "+386", country: "Slovenia", flag: "icon-[circle-flags--si]" },
  { code: "+677", country: "Solomon Islands", flag: "icon-[circle-flags--sb]" },
  { code: "+252", country: "Somalia", flag: "icon-[circle-flags--so]" },
  { code: "+27", country: "South Africa", flag: "icon-[circle-flags--za]" },
  { code: "+211", country: "South Sudan", flag: "icon-[circle-flags--ss]" },
  { code: "+34", country: "Spain", flag: "icon-[circle-flags--es]" },
  { code: "+94", country: "Sri Lanka", flag: "icon-[circle-flags--lk]" },
  { code: "+249", country: "Sudan", flag: "icon-[circle-flags--sd]" },
  { code: "+597", country: "Suriname", flag: "icon-[circle-flags--sr]" },
  { code: "+46", country: "Sweden", flag: "icon-[circle-flags--se]" },
  { code: "+41", country: "Switzerland", flag: "icon-[circle-flags--ch]" },
  { code: "+963", country: "Syria", flag: "icon-[circle-flags--sy]" },
  { code: "+992", country: "Tajikistan", flag: "icon-[circle-flags--tj]" },
  { code: "+255", country: "Tanzania", flag: "icon-[circle-flags--tz]" },
  { code: "+66", country: "Thailand", flag: "icon-[circle-flags--th]" },
  { code: "+670", country: "Timor-Leste", flag: "icon-[circle-flags--tl]" },
  { code: "+228", country: "Togo", flag: "icon-[circle-flags--tg]" },
  { code: "+676", country: "Tonga", flag: "icon-[circle-flags--to]" },
  {
    code: "+1-868",
    country: "Trinidad and Tobago",
    flag: "icon-[circle-flags--tt]",
  },
  { code: "+216", country: "Tunisia", flag: "icon-[circle-flags--tn]" },
  { code: "+90", country: "Turkey", flag: "icon-[circle-flags--tr]" },
  { code: "+993", country: "Turkmenistan", flag: "icon-[circle-flags--tm]" },
  { code: "+688", country: "Tuvalu", flag: "icon-[circle-flags--tv]" },
  { code: "+256", country: "Uganda", flag: "icon-[circle-flags--ug]" },
  { code: "+380", country: "Ukraine", flag: "icon-[circle-flags--ua]" },
  {
    code: "+971",
    country: "United Arab Emirates",
    flag: "icon-[circle-flags--ae]",
  },
  { code: "+44", country: "United Kingdom", flag: "icon-[circle-flags--gb]" },
  { code: "+598", country: "Uruguay", flag: "icon-[circle-flags--uy]" },
  { code: "+998", country: "Uzbekistan", flag: "icon-[circle-flags--uz]" },
  { code: "+678", country: "Vanuatu", flag: "icon-[circle-flags--vu]" },
  { code: "+58", country: "Venezuela", flag: "icon-[circle-flags--ve]" },
  { code: "+84", country: "Vietnam", flag: "icon-[circle-flags--vn]" },
  { code: "+967", country: "Yemen", flag: "icon-[circle-flags--ye]" },
  { code: "+260", country: "Zambia", flag: "icon-[circle-flags--zm]" },
  { code: "+263", country: "Zimbabwe", flag: "icon-[circle-flags--zw]" },
];
export const PhoneInput = ({
  countryCodes = defaultCountryCodes,
  value,
  onChange,
  defaultCountry = "United States",
  placeholder = "Enter phone number",
  maxLength = 15,
  required = false,
  className,
}) => {
  const [open, setOpen] = React.useState(false);
  const [selectedCode, setSelectedCode] = React.useState(
    countryCodes.find((c) => c.country === defaultCountry || c.code === defaultCountry) || countryCodes[0]
  );
  const [phoneNumber, setPhoneNumber] = React.useState("");
  const [isFocused, setIsFocused] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const filteredCountries = React.useMemo(() => {
    if (!search) return countryCodes;
    const lower = search.toLowerCase();
    return countryCodes.filter((c) => 
      c.country.toLowerCase().includes(lower) || 
      c.code.includes(lower)
    );
  }, [search, countryCodes]);

  const [parentElement, setParentElement] = React.useState(null);

  const rowVirtualizer = useVirtualizer({
    count: filteredCountries.length,
    getScrollElement: () => parentElement,
    estimateSize: () => 32,
    overscan: 5,
  });

  React.useEffect(() => {
    if (value) {
      const foundCountry = countryCodes.find((c) => value.startsWith(c.code));
      if (foundCountry) {
        setSelectedCode(foundCountry);
        setPhoneNumber(value.substring(foundCountry.code.length));
      } else {
        setPhoneNumber(value);
      }
    }
  }, [value, countryCodes]);

  const handlePhoneChange = (e) => {
    const inputValue = e.target.value.replace(/\D/g, "");
    if (inputValue.length <= maxLength) {
      setPhoneNumber(inputValue);
      if (onChange) {
        onChange(`${selectedCode.code}${inputValue}`);
      }
    }
  };

  const handleSelectCode = (country) => {
    setSelectedCode(country);
    setOpen(false);
    if (onChange) {
      onChange(`${country.code}${phoneNumber}`);
    }
  };

  return (
    <div
      className={cn(
        "flex h-9 items-center rounded-md border transition-all duration-200 bg-transparent",
        isFocused
          ? "border-ring ring-1 ring-ring"
          : "border-input bg-white hover:bg-accent/50",
        className,
      )}
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            role="combobox"
            aria-expanded={open}
            className="flex h-full items-center gap-2 rounded-l-md rounded-r-none border-r border-input px-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
          >
            <span className={cn(selectedCode.flag, "h-4 w-4")} />
            {selectedCode.code}
            <ChevronsUpDown className="h-3 w-3 shrink-0 opacity-50 ml-1" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="max-w-sm p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput 
              placeholder="Search country..." 
              className="h-6" 
              value={search}
              onValueChange={setSearch}
            />
            <CommandList ref={setParentElement}>
              {filteredCountries.length === 0 && (
                <div className="py-6 text-center text-sm">No country found.</div>
              )}
              <CommandGroup>
                <div
                  style={{
                    height: `${rowVirtualizer.getTotalSize()}px`,
                    width: "100%",
                    position: "relative",
                  }}
                >
                  {rowVirtualizer.getVirtualItems().map((virtualItem) => {
                    const country = filteredCountries[virtualItem.index];
                    return (
                      <CommandItem
                        key={`${country.code}-${country.country}`} // Unique key
                        value={`${country.country} ${country.code}`}
                        onSelect={() => handleSelectCode(country)}
                        className="text-xs flex items-center gap-2 absolute top-0 left-0 w-full"
                        style={{
                          height: `${virtualItem.size}px`,
                          transform: `translateY(${virtualItem.start}px)`,
                        }}
                      >
                        <Check
                          className={cn(
                            "h-4 w-4",
                            selectedCode.code === country.code
                              ? "opacity-100"
                              : "opacity-0",
                          )}
                        />
                        <span className={cn(country.flag, "h-4 w-4")} />
                        <span className="flex-1 font-medium">{country.code}</span>
                        <span className="text-muted-foreground">
                          {country.country}
                        </span>
                      </CommandItem>
                    );
                  })}
                </div>
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <input
        type="tel"
        value={phoneNumber}
        onChange={handlePhoneChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        required={required}
        className="flex-1 bg-transparent h-full px-3 py-1 text-sm outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
};

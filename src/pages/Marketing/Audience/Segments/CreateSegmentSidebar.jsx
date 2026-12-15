import { useState } from "react";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

import { CONTACTS, SPEND_BANDS, contactsIn } from "./segmentData";

/** Every day window the pills offer, in order. */
const DAY_WINDOWS = [3, 7, 9, 15, 30, 60];

const SPEND_OPTIONS = [
  { label: "High", hint: "₹5,000+", band: "high" },
  { label: "Medium", hint: "₹2,000–4,999", band: "medium" },
  { label: "Low", hint: "Under ₹2,000", band: "low" },
];

const TYPE_OPTIONS = [
  { label: "New Comers", key: "new", min: 0, max: 2 },
  { label: "Returning", key: "returning", min: 2, max: 10 },
  { label: "Loyal", key: "loyal", min: 10, max: Infinity },
];

const countBand = (bandId) => {
  const band = SPEND_BANDS.find((item) => item.id === bandId);
  return CONTACTS.filter((row) => row.spend >= band.min && row.spend < band.max).length;
};

const countType = ({ min, max }) =>
  CONTACTS.filter((row) => row.orders >= min && row.orders < max).length;

/**
 * The AI panel is a rule matcher, not a model: it reads the prompt for the same
 * signals the manual builder exposes and hands back a filled-in rule.
 *
 * shortcut: keyword matching over the prompt. Swap for a real model call when
 * the segment service lands.
 */
const draftFromPrompt = (prompt) => {
  const text = prompt.toLowerCase();
  const draft = { visited: [], notVisited: [], spend: [], type: [] };
  const notes = [];

  const days = text.match(/(\d+)\s*(?:days?|d)\b/);
  const window = days ? [Number.parseInt(days[1], 10)] : [];

  if (/\b(haven'?t|not|no|inactive|dormant|lapsed|churn|stopped|without)\b/.test(text)) {
    draft.notVisited = window.length ? window : [30];
    notes.push(`No order in ${draft.notVisited[0]} days`);
  } else if (window.length || /\b(visited|active|recent|bought|ordered|visit)\b/.test(text)) {
    draft.visited = window.length ? window : [7];
    notes.push(`Ordered in the last ${draft.visited[0]} days`);
  }

  if (/\b(high|premium|top|big|vip)\b/.test(text)) {
    draft.spend = ["high"];
    notes.push("Spending is high");
  } else if (/\b(low|small|cheap)\b/.test(text)) {
    draft.spend = ["low"];
    notes.push("Spending is low");
  } else if (/\b(medium|mid|average)\b/.test(text)) {
    draft.spend = ["medium"];
    notes.push("Spending is medium");
  }

  if (/\b(loyal|regular|repeat|frequent|vip)\b/.test(text)) {
    draft.type = ["loyal"];
    notes.push("Loyal customers");
  } else if (/\b(return(ing)?|existing)\b/.test(text)) {
    draft.type = ["returning"];
    notes.push("Returning customers");
  } else if (/\b(new|first|recent(ly)? (joined|signed)|fresh)\b/.test(text)) {
    draft.type = ["new"];
    notes.push("New comers");
  }

  return { draft, notes };
};

const CreateSegmentSidebar = ({ open, onClose, onCreateSegment }) => {
  const [segmentName, setSegmentName] = useState("");
  const [filters, setFilters] = useState({
    visited: [],
    notVisited: [],
    spend: [],
    type: [],
  });
  const [prompt, setPrompt] = useState("");
  const [thinking, setThinking] = useState(false);
  const [draftSummary, setDraftSummary] = useState(null);

  const toggle = (key, value) =>
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter((item) => item !== value)
        : [...prev[key], value],
    }));

  const preview = contactsIn({ rule: filters }).length;
  const canCreate = Boolean(segmentName.trim()) && preview > 0;

  const generate = () => {
    if (!prompt.trim() || thinking) return;
    setThinking(true);

    // A beat of latency so the draft reads as work rather than a jump cut.
    window.setTimeout(() => {
      const { draft, notes } = draftFromPrompt(prompt);
      setFilters(draft);
      setDraftSummary(notes.length ? notes : ["Broad match — no filters applied yet"]);
      setThinking(false);
    }, 600);
  };

  const reset = () => {
    setSegmentName("");
    setFilters({ visited: [], notVisited: [], spend: [], type: [] });
    setPrompt("");
    setDraftSummary(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleCreate = () => {
    onCreateSegment?.({ name: segmentName.trim(), filters });
    reset();
  };

  /** Pill row: single-select day window, empty selection means "any window". */
  const dayRow = (key) => (
    <div className="flex flex-wrap gap-2">
      {DAY_WINDOWS.map((days) => {
        const active = filters[key][0] === days;
        return (
          <Button
            key={days}
            type="button"
            variant={active ? "default" : "outline"}
            size="sm"
            aria-pressed={active}
            onClick={() => setFilters((prev) => ({ ...prev, [key]: active ? [] : [days] }))}
            className="h-8 cursor-pointer rounded-full px-3.5 text-xs"
          >
            {days} Days
          </Button>
        );
      })}
    </div>
  );

  return (
    <Sheet open={open} onOpenChange={(next) => !next && handleClose()}>
      <SheetContent
        side="right"
        className="flex w-full! max-w-full! flex-col gap-0 rounded-l-xl p-0 sm:max-w-[700px]!"
      >
        <SheetHeader className="border-b border-border">
          <SheetTitle className="text-h3">Create Segment</SheetTitle>
          <p className="text-info text-muted-foreground">
            Describe the audience and let AI draft it, or build the rules by hand
          </p>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-6">
            {/* AI Generation */}
            <section className="overflow-hidden rounded-lg border border-neutral-stroke bg-neutral-white">
              <header className="flex items-start gap-3 border-b border-neutral-stroke bg-neutral-background px-4 py-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-light text-primary-brand">
                  <Sparkles className="size-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-h4 text-neutral-text">Generate with AI</h3>
                  <p className="text-info text-neutral-content">
                    Describe an audience in plain English and the filters fill in below.
                  </p>
                </div>
              </header>

              <div className="space-y-3 p-4">
                <div className="flex gap-2">
                  <Input
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    onKeyDown={(event) => event.key === "Enter" && generate()}
                    placeholder="e.g. loyal customers who haven't bought in 30 days"
                    className="flex-1"
                  />
                  <Button onClick={generate} disabled={!prompt.trim() || thinking} className="shrink-0">
                    {thinking ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <>
                        <Sparkles className="mr-1.5 size-4" />
                        Generate
                      </>
                    )}
                  </Button>
                </div>

                <div>
                  <p className="text-info mb-1.5 font-medium text-neutral-sub-content">
                    Try one of these
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "High spenders active in 7 days",
                      "Loyal customers who haven't bought in 30 days",
                      "New comers who spent under ₹2,000",
                    ].map((example) => (
                      <button
                        key={example}
                        type="button"
                        onClick={() => setPrompt(example)}
                        className="border-neutral-stroke text-info cursor-pointer rounded-full border px-2.5 py-1 text-neutral-content transition-colors hover:border-primary-stroke hover:bg-primary-light hover:text-primary-brand"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>

                {draftSummary && (
                  <div
                    role="status"
                    className="flex gap-2.5 rounded-md border border-primary-stroke bg-primary-light p-3"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary-brand" />
                    <div className="min-w-0">
                      <p className="text-info font-semibold text-primary-brand">Drafted from your prompt</p>
                      <ul className="text-info mt-1 space-y-0.5 text-neutral-content">
                        {draftSummary.map((note) => (
                          <li key={note}>{note}</li>
                        ))}
                      </ul>
                      <p className="text-info mt-1.5 text-neutral-sub-content">
                        Adjust anything below before creating.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* OR Divider */}
            <div className="flex items-center gap-3">
              <Separator className="flex-1 bg-neutral-stroke" />
              <span className="text-info font-medium text-neutral-sub-content">or build it manually</span>
              <Separator className="flex-1 bg-neutral-stroke" />
            </div>

            {/* Manual Selection */}
            <div className="space-y-6">
              {/* Segment Name */}
              <div className="w-100 space-y-2">
                <Label className="text-sm font-semibold">
                  Segment Name <span className="text-red-600">*</span>
                </Label>
                <Input
                  placeholder="Enter segment name"
                  value={segmentName}
                  onChange={(event) => setSegmentName(event.target.value)}
                />
              </div>

              {/* Visited */}
              <div>
                <h4 className="text-h4 mb-3">Customers who visited in the last</h4>
                {dayRow("visited")}
              </div>

              {/* Not Visited */}
              <div>
                <h4 className="text-h4 mb-3">Customers who haven't visited in the last</h4>
                {dayRow("notVisited")}
              </div>

              {/* Spending */}
              <div>
                <h4 className="text-h4 mb-3">Customers whose spending is</h4>
                <div className="grid grid-cols-3 gap-4">
                  {SPEND_OPTIONS.map((option) => (
                    <Card
                      key={option.band}
                      role="checkbox"
                      tabIndex={0}
                      aria-checked={filters.spend.includes(option.band)}
                      className={`cursor-pointer py-0 transition-all ${
                        filters.spend.includes(option.band)
                          ? "border-blue-600 bg-blue-50"
                          : "border-gray-300 hover:border-gray-400"
                      }`}
                      onClick={() => toggle("spend", option.band)}
                      onKeyDown={(event) => {
                        if (event.key === " " || event.key === "Enter") {
                          event.preventDefault();
                          toggle("spend", option.band);
                        }
                      }}
                    >
                      <CardContent className="flex items-center justify-between p-4">
                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex items-center gap-2">
                            <span className="text-sm font-semibold">{option.label}</span>
                            <Badge className="bg-blue-100 text-blue-600">
                              {countBand(option.band)}
                            </Badge>
                          </div>
                          <p className="text-info text-gray-600">{option.hint}</p>
                        </div>
                        {/* The card already toggles; swallow the click so this doesn't cancel it out. */}
                        <span
                          onClick={(event) => event.stopPropagation()}
                          onKeyDown={(event) => event.stopPropagation()}
                        >
                          <Checkbox
                            checked={filters.spend.includes(option.band)}
                            tabIndex={-1}
                            onCheckedChange={() => toggle("spend", option.band)}
                          />
                        </span>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Customer Type */}
              <div>
                <h4 className="text-h4 mb-3">Customers who are</h4>
                <div className="grid grid-cols-3 gap-4">
                  {TYPE_OPTIONS.map((option) => (
                    <Card
                      key={option.key}
                      role="checkbox"
                      tabIndex={0}
                      aria-checked={filters.type.includes(option.key)}
                      className={`cursor-pointer py-0 transition-all ${
                        filters.type.includes(option.key)
                          ? "border-blue-600 bg-blue-50"
                          : "border-gray-300 hover:border-gray-400"
                      }`}
                      onClick={() => toggle("type", option.key)}
                      onKeyDown={(event) => {
                        if (event.key === " " || event.key === "Enter") {
                          event.preventDefault();
                          toggle("type", option.key);
                        }
                      }}
                    >
                      <CardContent className="flex items-center justify-between p-4">
                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex items-center gap-2">
                            <span className="text-sm font-semibold">{option.label}</span>
                            <Badge className="bg-blue-100 text-blue-600">{countType(option)}</Badge>
                          </div>
                          <p className="text-info text-gray-600">Recent purchase</p>
                        </div>
                        {/* The card already toggles; swallow the click so this doesn't cancel it out. */}
                        <span
                          onClick={(event) => event.stopPropagation()}
                          onKeyDown={(event) => event.stopPropagation()}
                        >
                          <Checkbox
                            checked={filters.type.includes(option.key)}
                            tabIndex={-1}
                            onCheckedChange={() => toggle("type", option.key)}
                          />
                        </span>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <SheetFooter className="flex-row items-center justify-between gap-3 border-t border-border">
          <p className="text-info text-muted-foreground">
            {preview > 0 ? (
              <>
                <span className="font-semibold text-neutral-text">{preview}</span> of{" "}
                {CONTACTS.length} customers match
              </>
            ) : (
              "No customers match these filters yet"
            )}
          </p>
          <div className="flex gap-3">
            <Button size="sm" variant="outline" className="w-28" onClick={handleClose}>
              Cancel
            </Button>
            <Button size="sm" className="w-32" onClick={handleCreate} disabled={!canCreate}>
              Create Segment
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default CreateSegmentSidebar;

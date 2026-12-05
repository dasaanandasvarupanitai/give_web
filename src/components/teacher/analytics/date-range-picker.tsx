"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

interface DateRange {
    from: Date | undefined;
    to: Date | undefined;
}

interface DateRangePickerProps {
    dateRange: DateRange;
    setDateRange: (range: DateRange) => void;
    popoverOpen: boolean;
    setPopoverOpen: (open: boolean) => void;
}

export function DateRangePicker({
    dateRange,
    setDateRange,
    popoverOpen,
    setPopoverOpen,
}: DateRangePickerProps) {
    const isMobile = useIsMobile();

    return (
        <Popover
            open={popoverOpen}
            onOpenChange={(open) => {
                setPopoverOpen(open);
            }}
        >
            <PopoverTrigger asChild>
                <Button
                    id="date"
                    variant={"outline"}
                    className={cn(
                        "w-full sm:w-[280px] md:w-[300px] justify-start text-left font-normal border-gray-300",
                        !dateRange.from && "text-muted-foreground"
                    )}
                >
                    <CalendarIcon className="mr-2 h-4 w-4 flex-shrink-0" />
                    <span className="truncate">
                        {dateRange.from ? (
                            dateRange.to ? (
                                <>
                                    {format(dateRange.from, "LLL dd, y")} -{" "}
                                    {format(dateRange.to, "LLL dd, y")}
                                </>
                            ) : (
                                <>
                                    {format(dateRange.from, "LLL dd, y")} - Select end date
                                </>
                            )
                        ) : (
                            <span>Pick a date range</span>
                        )}
                    </span>
                </Button>
            </PopoverTrigger>
            <PopoverContent
                className="w-auto p-0"
                align="center"
                alignOffset={0}
                sideOffset={8}
                side="bottom"
                collisionPadding={16}
            >
                <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={dateRange.from}
                    selected={{
                        from: dateRange.from,
                        to: dateRange.to,
                    }}
                    onSelect={(range) => {
                        if (range) {
                            const hasStart = !!range.from;
                            const hasEnd = !!range.to;
                            const isSameDate =
                                hasStart &&
                                hasEnd &&
                                range.from!.getTime() === range.to!.getTime();

                            setDateRange({
                                from: range.from ?? undefined,
                                to: range.to ?? undefined,
                            });

                            if (hasStart && hasEnd && !isSameDate) {
                                setPopoverOpen(false);
                            }
                        } else {
                            setDateRange({ from: undefined, to: undefined });
                        }
                    }}
                    numberOfMonths={isMobile ? 1 : 2}
                    classNames={{
                        day_selected:
                            "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground rounded-md",
                        range_start:
                            "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground rounded-l-md",
                        range_end:
                            "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground rounded-r-md",
                        day_range_middle:
                            "bg-primary/20 text-primary-foreground hover:bg-primary/30 aria-selected:bg-primary/20 aria-selected:text-primary-foreground rounded-none",
                        day_button: "aria-selected:bg-primary/20 aria-selected:text-primary-foreground",
                    }}
                />
            </PopoverContent>
        </Popover>
    );
}

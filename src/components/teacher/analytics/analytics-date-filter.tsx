"use client";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
} from "@/components/ui/card";
import { DateRangePicker } from "./date-range-picker";

interface DateRange {
    from: Date | undefined;
    to: Date | undefined;
}

interface AnalyticsDateFilterProps {
    dateRange: DateRange;
    setDateRange: (range: DateRange) => void;
    appliedDateRange: DateRange;
    dateRangePreset: string;
    popoverOpen: boolean;
    setPopoverOpen: (open: boolean) => void;
    onApplyDateRange: () => void;
    onAllTimeClick: () => void;
}

function isSameDay(a?: Date, b?: Date): boolean {
    if (!a && !b) return true;
    if (!a || !b) return false;
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

export function AnalyticsDateFilter({
    dateRange,
    setDateRange,
    appliedDateRange,
    dateRangePreset,
    popoverOpen,
    setPopoverOpen,
    onApplyDateRange,
    onAllTimeClick,
}: AnalyticsDateFilterProps) {
    const effectiveTo = dateRange.to ?? dateRange.from;
    const hasPendingChange =
        !!dateRange.from &&
        (!isSameDay(dateRange.from, appliedDateRange.from) ||
            !isSameDay(effectiveTo, appliedDateRange.to));

    return (
        <Card>
            <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
                        <span className="text-sm font-medium whitespace-nowrap">Filter by Date:</span>
                        <DateRangePicker
                            dateRange={dateRange}
                            setDateRange={setDateRange}
                            popoverOpen={popoverOpen}
                            setPopoverOpen={setPopoverOpen}
                        />
                    </div>
                    <Button
                        size="sm"
                        onClick={onApplyDateRange}
                        disabled={!hasPendingChange}
                        className="w-full sm:w-auto"
                    >
                        Apply
                    </Button>
                    <Button
                        variant={dateRangePreset === "all" ? "default" : "outline"}
                        size="sm"
                        onClick={onAllTimeClick}
                        disabled={dateRangePreset === "all"}
                        className="w-full sm:w-auto"
                    >
                        All Time
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

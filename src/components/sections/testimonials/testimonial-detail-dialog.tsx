"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { RichTextContent } from '@/components/ui/rich-text-content';
import type { Testimonial } from '@/lib/models/testimonial';

interface TestimonialDetailDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    testimonial: Testimonial | null;
}

export function TestimonialDetailDialog({ open, onOpenChange, testimonial }: TestimonialDetailDialogProps) {
    if (!testimonial) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-[90vw] sm:w-full max-w-2xl max-h-[85vh] sm:max-h-[90vh] overflow-y-auto p-3 sm:p-6 mx-auto">
                <>
                    <DialogHeader className="text-left space-y-1.5 sm:space-y-2">
                        <DialogTitle className="text-base sm:text-xl md:text-2xl font-bold pr-6">{testimonial.name}</DialogTitle>
                        {(testimonial.designation || testimonial.address) && (
                            <DialogDescription className="text-xs sm:text-base">
                                {testimonial.designation && (
                                    <span className="font-normal block whitespace-pre-line">{testimonial.designation}</span>
                                )}
                                {testimonial.address && (
                                    <span className="font-normal block">{testimonial.address}</span>
                                )}
                            </DialogDescription>
                        )}
                    </DialogHeader>
                    <div className="mt-3 sm:mt-6">
                        <RichTextContent
                            html={testimonial.description}
                            className="text-xs sm:text-base"
                        />
                    </div>
                </>
            </DialogContent>
        </Dialog>
    );
}

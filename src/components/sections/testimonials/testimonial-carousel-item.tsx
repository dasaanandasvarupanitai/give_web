"use client";

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { RichTextContent } from '@/components/ui/rich-text-content';
import type { Testimonial } from '@/lib/models/testimonial';
import Image from 'next/image';

interface TestimonialCardProps {
    testimonial: Testimonial;
    onReadMore: (testimonial: Testimonial) => void;
}

export function TestimonialPublicCard({ testimonial, onReadMore }: TestimonialCardProps) {
    const contentRef = React.useRef<HTMLDivElement>(null);
    const [isOverflowing, setIsOverflowing] = React.useState(false);

    React.useEffect(() => {
        const el = contentRef.current;
        if (!el) return;

        const checkOverflow = () => {
            setIsOverflowing(el.scrollHeight > el.clientHeight + 2);
        };

        checkOverflow();

        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(checkOverflow);
        observer.observe(el);
        return () => observer.disconnect();
    }, [testimonial.description]);

    return (
        <Card className="flex flex-col overflow-hidden h-[25rem] sm:h-[26rem] transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
            <CardHeader className="min-h-[4.5rem] flex flex-row items-start gap-3 flex-shrink-0 p-4">
                <div
                    className="relative w-12 h-12 sm:w-14 sm:h-14 flex-shrink-0 rounded-full overflow-hidden"
                    onContextMenu={(e) => e.preventDefault()}
                    style={{ userSelect: 'none', pointerEvents: 'none' }}
                >
                    <Image
                        src={testimonial.imageUrl}
                        alt={testimonial.name}
                        fill
                        className="object-cover"
                        draggable={false}
                    />
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                    <CardTitle className="font-headline text-base sm:text-lg font-semibold leading-tight">{testimonial.name}</CardTitle>
                    {testimonial.designation && (
                        <p className="text-xs sm:text-sm text-muted-foreground font-normal mt-0.5 leading-tight whitespace-pre-line">{testimonial.designation}</p>
                    )}
                    {testimonial.address && (
                        <p className="text-xs sm:text-sm text-muted-foreground font-normal leading-tight">{testimonial.address}</p>
                    )}
                </div>
            </CardHeader>
            <CardContent className="flex-1 min-h-0 flex flex-col pt-2 pb-2">
                <div ref={contentRef} className="relative flex-1 min-h-0 overflow-hidden">
                    <RichTextContent html={testimonial.description} variant="compact" />
                    {isOverflowing && (
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-card via-card/85 to-transparent"
                        />
                    )}
                </div>
            </CardContent>
            <CardFooter className="mt-auto flex-shrink-0 pt-2">
                <Button
                    variant="outline"
                    className="w-full text-sm sm:text-base border-primary hover:bg-primary hover:text-primary-foreground"
                    onClick={() => onReadMore(testimonial)}
                >
                    Read More
                </Button>
            </CardFooter>
        </Card>
    );
}

export function TestimonialCarouselItem({ testimonial, onReadMore }: TestimonialCardProps) {
    return (
        <div className="p-2 sm:p-4 h-full">
            <TestimonialPublicCard testimonial={testimonial} onReadMore={onReadMore} />
        </div>
    );
}

"use client";

import { AnimatedSection } from '@/components/layout/animated-section';
import { TestimonialPublicCard } from '@/components/sections/testimonials/testimonial-carousel-item';
import { TestimonialDetailDialog } from '@/components/sections/testimonials/testimonial-detail-dialog';
import { Card, CardContent } from '@/components/ui/card';
import type { Testimonial } from '@/lib/models/testimonial';
import { subscribeTestimonials } from '@/lib/services/firestore';
import { Loader2, User } from 'lucide-react';
import * as React from 'react';

export default function TestimonialsPage() {
    const [testimonials, setTestimonials] = React.useState<Testimonial[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [selectedTestimonial, setSelectedTestimonial] = React.useState<Testimonial | null>(null);
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);

    React.useEffect(() => {
        const unsubscribe = subscribeTestimonials(
            (testimonialsList) => {
                setTestimonials(testimonialsList);
                setLoading(false);
            },
            (error) => {
                console.error("Error subscribing to testimonials:", error);
                setTestimonials([]);
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, []);

    const handleReadMore = (testimonial: Testimonial) => {
        setSelectedTestimonial(testimonial);
        setIsDialogOpen(true);
    };

    return (
        <div className="bg-background text-foreground">
            <div className="container max-w-screen-2xl py-16 md:py-24">
                <AnimatedSection direction="up">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <h1 className="text-3xl md:text-4xl font-headline font-bold text-foreground mb-4">
                            Words of Gratitude
                        </h1>
                        <p className="sm:text-sm md:text-lg lg:text-lg text-muted-foreground">
                            See how studying at GIVE has impacted the lives of our community members.
                        </p>
                    </div>
                </AnimatedSection>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                ) : testimonials.length === 0 ? (
                    <AnimatedSection direction="up" delay={150}>
                        <Card className="max-w-2xl mx-auto">
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <User className="h-12 w-12 text-muted-foreground mb-4" />
                                <p className="text-muted-foreground text-center">
                                    Nothing is added yet.
                                </p>
                            </CardContent>
                        </Card>
                    </AnimatedSection>
                ) : (
                    <>
                        <AnimatedSection direction="up" delay={150}>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {testimonials.map((testimonial, index) => (
                                    <AnimatedSection
                                        key={testimonial.id}
                                        direction="up"
                                        delay={200 + index * 50}
                                    >
                                        <TestimonialPublicCard
                                            testimonial={testimonial}
                                            onReadMore={handleReadMore}
                                        />
                                    </AnimatedSection>
                                ))}
                            </div>
                        </AnimatedSection>

                        <TestimonialDetailDialog
                            open={isDialogOpen}
                            onOpenChange={setIsDialogOpen}
                            testimonial={selectedTestimonial}
                        />
                    </>
                )}
            </div>
        </div>
    );
}

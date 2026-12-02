"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RichTextContent } from "@/components/ui/rich-text-content";
import type { Course } from "@/lib/models/course";
import { getCourseById } from "@/lib/services/firestore";
import { ArrowLeft, BookOpen, Loader2 } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BatchRequestDialog } from "@/components/public/batch-request-dialog";

export default function CourseDetailPage() {
    const params = useParams();
    const router = useRouter();
    const courseId = params.id as string;
    const [course, setCourse] = useState<Course | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isRequestOpen, setIsRequestOpen] = useState(false);

    useEffect(() => {
        if (!courseId) return;

        const loadCourse = async () => {
            try {
                setLoading(true);
                const courseData = await getCourseById(courseId);
                if (courseData) {
                    setCourse(courseData);
                } else {
                    setError("Course not found");
                }
            } catch (err) {
                console.error("Error loading course:", err);
                setError(err instanceof Error ? err.message : "Failed to load course");
            } finally {
                setLoading(false);
            }
        };

        loadCourse();
    }, [courseId]);

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8 max-w-7xl">
                <div className="flex items-center justify-center min-h-[60vh]">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            </div>
        );
    }

    if (error || !course) {
        return (
            <div className="container mx-auto px-4 py-8 max-w-7xl">
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                    <BookOpen className="h-16 w-16 text-muted-foreground mb-4" />
                    <h1 className="text-2xl font-bold mb-2">Course Not Found</h1>
                    <p className="text-muted-foreground mb-6">
                        {error || "The course you're looking for doesn't exist."}
                    </p>
                    <Button onClick={() => router.push("/")}>Go to Home</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <Button
                variant="ghost"
                onClick={() => router.back()}
                className="mb-6"
            >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
            </Button>

            <Card className="overflow-hidden">
                <div className="relative h-64 md:h-96 w-full">
                    <Image
                        src={course.imageUrl}
                        alt={course.title}
                        fill
                        className="object-cover"
                    />
                </div>
                <CardContent className="p-6 md:p-8">
                    <h1 className="text-3xl md:text-4xl font-headline font-bold text-foreground mb-6 border-b pb-4">
                        {course.title}
                    </h1>
                    <RichTextContent html={course.description} />

                    <div className="mt-8 pt-6 border-t flex flex-col items-center gap-4 text-center">
                        <div className="text-muted-foreground max-w-md text-sm sm:text-base">
                            <span className="font-bold text-foreground block mb-1.5">Interested in taking this course?</span>
                            <span>Request enrollment for a future batch and we will notify you as soon as the schedule is announced.</span>
                        </div>
                        <Button
                            onClick={() => setIsRequestOpen(true)}
                            className="bg-primary text-primary-foreground hover:bg-primary/95 px-8 py-5 text-base font-semibold shadow-lg transition-all hover:scale-[1.03] w-full sm:w-auto"
                        >
                            Request For Future Batch
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <BatchRequestDialog
                course={course}
                isOpen={isRequestOpen}
                onOpenChange={setIsRequestOpen}
            />
        </div>
    );
}


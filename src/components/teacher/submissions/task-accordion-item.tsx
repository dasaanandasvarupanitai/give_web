"use client";

import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Enrollment } from "@/lib/models/enrollment";
import type { Task, TaskType } from "@/lib/models/task";
import type { User } from "@/lib/models/user";
import {
    getTaskDisplayStatus,
    getTaskTypeColor,
    getTaskTypeIcon,
    getTaskTypeLabel,
} from "@/lib/utils/task-helpers";
import { Trash2, Download, Loader2, RefreshCw } from "lucide-react";
import { StudentAccordionItem } from "./student-accordion-item";
import type { StudentFile, StudentSubmission, TaskFiles } from "./types";
import { downloadSubmissionChecklistAsExcel } from "@/lib/utils/export-students";

const CHECKLIST_TASK_TYPES = new Set<TaskType>(["slokaMemorization", "oba", "cba"]);

interface TaskAccordionItemProps {
    task: Task;
    studentSubmissions: StudentSubmission[];
    loaded: boolean;
    loading: boolean;
    onRefreshTask: (taskId: string) => void;
    enrollmentsMap: Map<string, Enrollment>;
    studentsMap: Map<string, User>;
    selectedFiles: Set<string>;
    onSelectFile: (fileUrl: string, checked: boolean) => void;
    onSelectAll: (taskFiles: TaskFiles, checked: boolean) => void;
    onPreview: (fileUrl: string, fileName: string) => void;
    onPreviewText: (text: string, title?: string) => void;
    onDeleteFile: (
        taskId: string,
        submissionId: string,
        fileUrl: string,
        fileName: string,
        studentId: string
    ) => void;
    onDeleteText: (taskId: string, submissionId: string, studentId: string) => void;
    onDeleteSubmission: (
        taskId: string,
        submissionId: string,
        studentName: string,
        fileUrls: string[]
    ) => void;
    onDeleteSelected: () => void;
    getSelectedFilesForTask: (taskFiles: TaskFiles) => StudentFile[];
}

export function TaskAccordionItem({
    task,
    studentSubmissions,
    loaded,
    loading,
    onRefreshTask,
    enrollmentsMap,
    studentsMap,
    selectedFiles,
    onSelectFile,
    onSelectAll,
    onPreview,
    onPreviewText,
    onDeleteFile,
    onDeleteText,
    onDeleteSubmission,
    onDeleteSelected,
    getSelectedFilesForTask,
}: TaskAccordionItemProps) {
    const TaskIcon = getTaskTypeIcon(task.type);
    const taskColor = getTaskTypeColor(task.type);
    const isDailyListening = task.type === "dailyListening";
    const totalFiles = studentSubmissions.reduce(
        (sum, s) => sum + s.files.length,
        0
    );
    const totalTextSubmissions = studentSubmissions.reduce(
        (sum, s) => sum + s.textSubmissions.length,
        0
    );
    const totalSubmissions = studentSubmissions.length;
    const displayStatus = getTaskDisplayStatus(task);

    const handleDownload = (fileUrl: string, fileName: string) => {
        const link = document.createElement("a");
        link.href = fileUrl;
        link.download = fileName;
        link.target = "_blank";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <AccordionItem
            value={task.id}
            className="border rounded-lg px-4 mb-2"
        >
            <div className="flex items-center gap-2">
                <AccordionTrigger className="hover:no-underline py-4 flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div
                            className="p-2 rounded-lg flex-shrink-0"
                            style={{
                                backgroundColor: `${taskColor}20`,
                                color: taskColor,
                            }}
                        >
                            <TaskIcon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0 text-left">
                            <div className="font-semibold text-lg break-words mb-1">
                                {task.title}
                            </div>
                            <div className="text-sm text-muted-foreground">
                                {getTaskTypeLabel(task.type)} • {enrollmentsMap.size} student
                                {enrollmentsMap.size !== 1 ? "s" : ""} •{" "}
                                {loading ? (
                                    <span className="inline-flex items-center gap-1">
                                        <Loader2 className="h-3 w-3 animate-spin inline" />
                                        loading...
                                    </span>
                                ) : loaded ? (
                                    <>
                                        {totalSubmissions} submission
                                        {totalSubmissions !== 1 ? "s" : ""}
                                        {isDailyListening && totalTextSubmissions > 0 && (
                                            <span>
                                                {" "}
                                                ({totalTextSubmissions} text
                                                {totalTextSubmissions !== 1 ? "s" : ""}, {totalFiles} file
                                                {totalFiles !== 1 ? "s" : ""})
                                            </span>
                                        )}
                                    </>
                                ) : (
                                    <span className="italic">open to load submissions</span>
                                )}
                                <Badge
                                    variant="outline"
                                    className={`ml-2 ${displayStatus === "scheduled"
                                        ? "bg-gray-50 text-gray-700 border-gray-200"
                                        : displayStatus === "published"
                                            ? "bg-orange-50 text-orange-700 border-orange-200"
                                            : "bg-red-50 text-red-700 border-red-200"
                                        }`}
                                >
                                    {displayStatus.charAt(0).toUpperCase() +
                                        displayStatus.slice(1)}
                                </Badge>
                            </div>
                        </div>
                    </div>
                </AccordionTrigger>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={loading}
                    onClick={() => onRefreshTask(task.id)}
                    title="Refresh submissions for this task"
                    aria-label={`Refresh submissions for ${task.title}`}
                    className="h-8 w-8 flex-shrink-0 text-muted-foreground hover:text-foreground"
                >
                    <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                </Button>
            </div>
            <AccordionContent className="pt-4 pb-6">
                {!loaded ? (
                    <div className="py-8 text-center text-muted-foreground">
                        {loading ? (
                            <span className="inline-flex items-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Loading submissions...
                            </span>
                        ) : (
                            <p>Open this task to load its submissions.</p>
                        )}
                    </div>
                ) : (
                <>
                {CHECKLIST_TASK_TYPES.has(task.type) && (
                    <div className="flex justify-end mb-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                const submittedIds = new Set(studentSubmissions.map(s => s.studentId));
                                downloadSubmissionChecklistAsExcel(task.title, Array.from(enrollmentsMap.values()), submittedIds);
                            }}
                            className="border-orange-500 hover:bg-orange-50 text-orange-600 h-8 px-3"
                        >
                            <Download className="h-4 w-4 mr-2" />
                            Download Submission Checklist
                        </Button>
                    </div>
                )}
                {studentSubmissions.length === 0 ? (
                    <div className="py-8 text-center text-muted-foreground">
                        <p>No student submissions for this task.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Action buttons for bulk operations */}
                        {totalFiles > 0 && (
                            <div className="flex flex-wrap items-center gap-2 pb-2 border-b">
                                {(() => {
                                    const selectedForTask = getSelectedFilesForTask({
                                        task,
                                        studentSubmissions,
                                    });
                                    const allSelected =
                                        selectedForTask.length > 0 &&
                                        selectedForTask.length === totalFiles;
                                    return (
                                        <>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onSelectAll(
                                                        { task, studentSubmissions },
                                                        !allSelected
                                                    );
                                                }}
                                            >
                                                {allSelected ? "Deselect All" : "Select All"}
                                            </Button>
                                            {selectedForTask.length > 0 && (
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onDeleteSelected();
                                                    }}
                                                >
                                                    <Trash2 className="h-4 w-4 mr-2" />
                                                    Delete Selected ({selectedForTask.length})
                                                </Button>
                                            )}
                                        </>
                                    );
                                })()}
                            </div>
                        )}

                        {/* Student submissions */}
                        <Accordion type="multiple" className="w-full">
                            {studentSubmissions.map((studentSub) => {
                                const student = studentsMap.get(studentSub.studentId);
                                const enrollment = enrollmentsMap.get(studentSub.studentId);
                                return (
                                    <StudentAccordionItem
                                        key={studentSub.studentId}
                                        studentSub={studentSub}
                                        enrollment={enrollment}
                                        student={student}
                                        isDailyListening={isDailyListening}
                                        selectedFiles={selectedFiles}
                                        onSelectFile={onSelectFile}
                                        onPreview={onPreview}
                                        onPreviewText={onPreviewText}
                                        onDeleteFile={(submissionId, fileUrl, fileName, studentId) =>
                                            onDeleteFile(task.id, submissionId, fileUrl, fileName, studentId)
                                        }
                                        onDeleteText={(submissionId, studentId) =>
                                            onDeleteText(task.id, submissionId, studentId)
                                        }
                                        onDeleteSubmission={(submissionId, studentName, fileUrls) =>
                                            onDeleteSubmission(task.id, submissionId, studentName, fileUrls)
                                        }
                                        onDownload={handleDownload}
                                    />
                                );
                            })}
                        </Accordion>
                    </div>
                )}
                </>
                )}
            </AccordionContent>
        </AccordionItem>
    );
}

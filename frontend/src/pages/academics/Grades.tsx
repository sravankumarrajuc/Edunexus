import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/AuthProvider";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";

export default function Grades() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [grades, setGrades] = useState<any[]>([]);
    const [selectedClass, setSelectedClass] = useState("");
    const [selectedSubject, setSelectedSubject] = useState("");

    useEffect(() => {
        fetchGrades();
    }, [selectedClass, selectedSubject]);

    const fetchGrades = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (selectedClass) params.append("classId", selectedClass);
            if (selectedSubject) params.append("subject", selectedSubject);

            const endpoint = user?.role === "student"
                ? `/grades/student/${user._id}`
                : `/grades/class/${selectedClass || "all"}`;

            const { data } = await api.get(`${endpoint}?${params.toString()}`);
            setGrades(data);
        } catch (error) {
            console.error("Failed to load grades", error);
        } finally {
            setLoading(false);
        }
    };

    const getGradeBadge = (percentage: number) => {
        if (percentage >= 90) return <Badge variant="default">A</Badge>;
        if (percentage >= 80) return <Badge variant="secondary">B</Badge>;
        if (percentage >= 70) return <Badge variant="outline">C</Badge>;
        if (percentage >= 60) return <Badge variant="outline">D</Badge>;
        return <Badge variant="destructive">F</Badge>;
    };

    return (
        <div className="flex-1 space-y-6 p-8 pt-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Grades</h2>
                {user?.role === "admin" || user?.role === "teacher" ? (
                    <Button>Add Grade</Button>
                ) : null}
            </div>

            <div className="flex gap-4">
                <Card className="w-64">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Class</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Select value={selectedClass} onValueChange={setSelectedClass}>
                            <SelectTrigger>
                                <SelectValue placeholder="All Classes" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Classes</SelectItem>
                                <SelectItem value="class1">Class 1</SelectItem>
                                <SelectItem value="class2">Class 2</SelectItem>
                            </SelectContent>
                        </Select>
                    </CardContent>
                </Card>
                <Card className="w-64">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Subject</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                            <SelectTrigger>
                                <SelectValue placeholder="All Subjects" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Subjects</SelectItem>
                                <SelectItem value="math">Mathematics</SelectItem>
                                <SelectItem value="science">Science</SelectItem>
                                <SelectItem value="english">English</SelectItem>
                            </SelectContent>
                        </Select>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        Grade Records
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Student</TableHead>
                                <TableHead>Subject</TableHead>
                                <TableHead>Assessment</TableHead>
                                <TableHead>Score</TableHead>
                                <TableHead>Grade</TableHead>
                                <TableHead>Date</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center">Loading...</TableCell>
                                </TableRow>
                            ) : grades.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center">No grade records found</TableCell>
                                </TableRow>
                            ) : (
                                grades.map((grade) => {
                                    const percentage = (grade.score / grade.maxScore) * 100;
                                    return (
                                        <TableRow key={grade._id}>
                                            <TableCell>{grade.student?.name || "N/A"}</TableCell>
                                            <TableCell>{grade.subject?.name || "N/A"}</TableCell>
                                            <TableCell>{grade.title}</TableCell>
                                            <TableCell>{grade.score}/{grade.maxScore} ({percentage.toFixed(1)}%)</TableCell>
                                            <TableCell>{getGradeBadge(percentage)}</TableCell>
                                            <TableCell>{new Date(grade.gradedAt).toLocaleDateString()}</TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

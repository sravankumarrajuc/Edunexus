import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/AuthProvider";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "lucide-react";

export default function Attendance() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [attendanceData, setAttendanceData] = useState<any[]>([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
    const [selectedClass, setSelectedClass] = useState("");

    useEffect(() => {
        fetchAttendance();
    }, [selectedDate, selectedClass]);

    const fetchAttendance = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (selectedDate) params.append("date", selectedDate);
            if (selectedClass) params.append("classId", selectedClass);

            const { data } = await api.get(`/attendance/class/${selectedClass || "all"}?${params.toString()}`);
            setAttendanceData(data);
        } catch (error) {
            console.error("Failed to load attendance", error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, "default" | "destructive" | "secondary" | "outline"> = {
            present: "default",
            absent: "destructive",
            late: "secondary",
            excused: "outline",
        };
        return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
    };

    return (
        <div className="flex-1 space-y-6 p-8 pt-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Attendance</h2>
                {user?.role === "admin" || user?.role === "teacher" ? (
                    <Button>Mark Attendance</Button>
                ) : null}
            </div>

            <div className="flex gap-4">
                <Card className="w-64">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Select Date</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="w-full rounded-md border px-3 py-2"
                        />
                    </CardContent>
                </Card>
                <Card className="w-64">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Select Class</CardTitle>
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
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Attendance Records - {selectedDate}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Student</TableHead>
                                <TableHead>Class</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Remarks</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center">Loading...</TableCell>
                                </TableRow>
                            ) : attendanceData.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center">No attendance records found</TableCell>
                                </TableRow>
                            ) : (
                                attendanceData.map((record) => (
                                    <TableRow key={record._id}>
                                        <TableCell>{record.student?.name || "N/A"}</TableCell>
                                        <TableCell>{record.class?.name || "N/A"}</TableCell>
                                        <TableCell>{new Date(record.date).toLocaleDateString()}</TableCell>
                                        <TableCell>{getStatusBadge(record.status)}</TableCell>
                                        <TableCell>{record.remarks || "-"}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

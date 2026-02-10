import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/AuthProvider";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { User } from "lucide-react";

export default function Salary() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [salaries, setSalaries] = useState<any[]>([]);

    useEffect(() => {
        fetchSalaries();
    }, []);

    const fetchSalaries = async () => {
        try {
            setLoading(true);
            const endpoint = user?.role === "teacher"
                ? `/finance/salary/teacher/${user._id}`
                : "/finance/salary";
            const { data } = await api.get(endpoint);
            setSalaries(Array.isArray(data) ? data : data.salaries || []);
        } catch (error) {
            console.error("Failed to load salaries", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 space-y-6 p-8 pt-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Salary Management</h2>
                {user?.role === "admin" ? <Button>Create Salary Slip</Button> : null}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <User className="h-5 w-5" />
                        Salary Records
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Teacher</TableHead>
                                <TableHead>Month</TableHead>
                                <TableHead>Basic Salary</TableHead>
                                <TableHead>Allowances</TableHead>
                                <TableHead>Deductions</TableHead>
                                <TableHead>Net Salary</TableHead>
                                <TableHead>Status</TableHead>
                                {user?.role === "admin" ? <TableHead>Actions</TableHead> : null}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center">Loading...</TableCell>
                                </TableRow>
                            ) : salaries.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center">No salary records found</TableCell>
                                </TableRow>
                            ) : (
                                salaries.map((salary) => (
                                    <TableRow key={salary._id}>
                                        <TableCell>{salary.teacher?.name || "N/A"}</TableCell>
                                        <TableCell>{salary.month}/{salary.year}</TableCell>
                                        <TableCell>${salary.basicSalary.toFixed(2)}</TableCell>
                                        <TableCell>${salary.allowances?.reduce((s: number, a: any) => s + a.amount, 0).toFixed(2) || "0.00"}</TableCell>
                                        <TableCell>${salary.deductions?.reduce((s: number, d: any) => s + d.amount, 0).toFixed(2) || "0.00"}</TableCell>
                                        <TableCell className="font-medium">${salary.netSalary.toFixed(2)}</TableCell>
                                        <TableCell>
                                            <Badge variant={salary.status === "paid" ? "default" : "secondary"}>
                                                {salary.status}
                                            </Badge>
                                        </TableCell>
                                        {user?.role === "admin" ? (
                                            <TableCell>
                                                {salary.status !== "paid" ? (
                                                    <Button size="sm">Mark Paid</Button>
                                                ) : (
                                                    <Button size="sm" variant="outline">View Slip</Button>
                                                )}
                                            </TableCell>
                                        ) : null}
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

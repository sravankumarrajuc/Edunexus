import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/AuthProvider";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DollarSign } from "lucide-react";

export default function Fees() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [fees, setFees] = useState<any[]>([]);

    useEffect(() => {
        fetchFees();
    }, []);

    const fetchFees = async () => {
        try {
            setLoading(true);
            const endpoint = user?.role === "student" || user?.role === "parent"
                ? `/finance/fees/student/${user._id}`
                : "/finance/fees";
            const { data } = await api.get(endpoint);
            setFees(Array.isArray(data) ? data : data.fees || []);
        } catch (error) {
            console.error("Failed to load fees", error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, "default" | "destructive" | "secondary" | "outline"> = {
            paid: "default",
            pending: "secondary",
            partial: "outline",
            overdue: "destructive",
            waived: "outline",
        };
        return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
    };

    return (
        <div className="flex-1 space-y-6 p-8 pt-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Fee Collection</h2>
                {user?.role === "admin" ? <Button>Create Fee</Button> : null}
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm">Total Fees</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            ${fees.reduce((sum, f) => sum + f.amount, 0).toFixed(2)}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm">Collected</CardTitle>
                        <DollarSign className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                            ${fees.reduce((sum, f) => sum + f.paidAmount, 0).toFixed(2)}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm">Pending</CardTitle>
                        <DollarSign className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">
                            ${fees.reduce((sum, f) => sum + (f.amount - f.paidAmount), 0).toFixed(2)}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Fee Records</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Student</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Due Date</TableHead>
                                <TableHead>Paid</TableHead>
                                <TableHead>Status</TableHead>
                                {user?.role === "admin" ? <TableHead>Actions</TableHead> : null}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center">Loading...</TableCell>
                                </TableRow>
                            ) : fees.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center">No fee records found</TableCell>
                                </TableRow>
                            ) : (
                                fees.map((fee) => (
                                    <TableRow key={fee._id}>
                                        <TableCell>{fee.student?.name || "N/A"}</TableCell>
                                        <TableCell>{fee.feeType}</TableCell>
                                        <TableCell>${fee.amount.toFixed(2)}</TableCell>
                                        <TableCell>{new Date(fee.dueDate).toLocaleDateString()}</TableCell>
                                        <TableCell>${fee.paidAmount.toFixed(2)}</TableCell>
                                        <TableCell>{getStatusBadge(fee.status)}</TableCell>
                                        {user?.role === "admin" ? (
                                            <TableCell>
                                                <Button size="sm" variant="outline">Record Payment</Button>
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

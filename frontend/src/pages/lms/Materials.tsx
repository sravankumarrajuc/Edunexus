import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/AuthProvider";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Eye } from "lucide-react";

export default function Materials() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [materials, setMaterials] = useState<any[]>([]);
    const [viewMode, setViewMode] = useState<"all" | "my">("all");

    useEffect(() => {
        fetchMaterials();
    }, [viewMode]);

    const fetchMaterials = async () => {
        try {
            setLoading(true);
            const endpoint = viewMode === "my" ? "/materials/my-materials" : "/materials";
            const { data } = await api.get(endpoint);
            setMaterials(Array.isArray(data) ? data : data.materials || []);
        } catch (error) {
            console.error("Failed to load materials", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async (id: string) => {
        try {
            await api.post(`/materials/${id}/download`);
            // In real app, would trigger actual download
        } catch (error) {
            console.error("Download failed", error);
        }
    };

    const handleView = async (id: string) => {
        try {
            await api.post(`/materials/${id}/view`);
        } catch (error) {
            console.error("View tracking failed", error);
        }
    };

    return (
        <div className="flex-1 space-y-6 p-8 pt-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Study Materials</h2>
                {user?.role === "admin" || user?.role === "teacher" ? (
                    <Button>Upload Material</Button>
                ) : null}
            </div>

            <div className="flex gap-2">
                <Button
                    variant={viewMode === "all" ? "default" : "outline"}
                    onClick={() => setViewMode("all")}
                >
                    All Materials
                </Button>
                {user?.role === "admin" || user?.role === "teacher" ? (
                    <Button
                        variant={viewMode === "my" ? "default" : "outline"}
                        onClick={() => setViewMode("my")}
                    >
                        My Uploads
                    </Button>
                ) : null}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        Available Materials
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Subject</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Uploaded By</TableHead>
                                <TableHead>Downloads</TableHead>
                                <TableHead>Views</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center">Loading...</TableCell>
                                </TableRow>
                            ) : materials.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center">No materials found</TableCell>
                                </TableRow>
                            ) : (
                                materials.map((material) => (
                                    <TableRow key={material._id}>
                                        <TableCell className="font-medium">{material.title}</TableCell>
                                        <TableCell>{material.subject?.name || "N/A"}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{material.type}</Badge>
                                        </TableCell>
                                        <TableCell>{material.uploadedBy?.name || "N/A"}</TableCell>
                                        <TableCell>{material.downloadCount || 0}</TableCell>
                                        <TableCell>{material.viewCount || 0}</TableCell>
                                        <TableCell className="flex gap-2">
                                            <Button size="sm" variant="outline" onClick={() => handleView(material._id)}>
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button size="sm" variant="outline" onClick={() => handleDownload(material._id)}>
                                                <Download className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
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

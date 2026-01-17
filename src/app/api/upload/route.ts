import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const applicationId = formData.get("applicationId") as string;
        const fileType = formData.get("fileType") as string;
        const file = formData.get("file") as File;

        if (!applicationId || !fileType || !file) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        const supabase = createServerClient();

        // Generate unique filename
        const fileExt = file.name.split(".").pop();
        const fileName = `${applicationId}/${fileType}-${Date.now()}.${fileExt}`;

        // Convert file to buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = new Uint8Array(arrayBuffer);

        // Upload to Supabase Storage
        const { data: uploadData, error: uploadError } = await supabase.storage
            .from("documents")
            .upload(fileName, buffer, {
                contentType: file.type,
                upsert: true,
            });

        if (uploadError) {
            console.error("Upload error:", uploadError);
            return NextResponse.json(
                { error: "Failed to upload file", details: uploadError.message },
                { status: 500 }
            );
        }

        // Get public URL
        const {
            data: { publicUrl },
        } = supabase.storage.from("documents").getPublicUrl(fileName);

        // Update application record with file URL
        const columnMap: Record<string, string> = {
            id_recto: "id_recto_url",
            id_verso: "id_verso_url",
            payslip_1: "payslip_1_url",
            payslip_2: "payslip_2_url",
            payslip_3: "payslip_3_url",
            bank_statement: "bank_statement_url",
        };

        const column = columnMap[fileType];
        if (column) {
            const { error: updateError } = await supabase
                .from("applications")
                .update({ [column]: publicUrl })
                .eq("id", applicationId);

            if (updateError) {
                console.error("Update error:", updateError);
            }
        }

        return NextResponse.json({
            success: true,
            url: publicUrl,
            path: uploadData.path,
        });
    } catch (error) {
        console.error("API error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const {
            // User ID (from logged in user)
            userId,
            // Identity data
            name,
            email,
            phone,
            maritalStatus,
            // Financial data
            income,
            rent,
            // Document data
            nin,
        } = body;

        // Validate required fields
        if (!name || !email || !income || !rent) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Calculate eligibility
        const monthlyInstallment = parseFloat(rent) * 1.15;
        const ratio = monthlyInstallment / parseFloat(income);
        const isEligible = ratio <= 0.4;

        const supabase = createServerClient();

        const { data, error } = await supabase
            .from("applications")
            .insert([
                {
                    user_id: userId || null,
                    name,
                    email,
                    phone,
                    marital_status: maritalStatus,
                    income: parseFloat(income),
                    rent: parseFloat(rent),
                    nin: nin || null,
                    is_eligible: isEligible,
                    eligibility_ratio: ratio,
                    status: "pending",
                    created_at: new Date().toISOString(),
                },
            ])
            .select()
            .single();

        if (error) {
            console.error("Supabase error:", error);
            return NextResponse.json(
                { error: "Failed to save application", details: error.message },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            applicationId: data.id,
            isEligible,
        });
    } catch (error) {
        console.error("API error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

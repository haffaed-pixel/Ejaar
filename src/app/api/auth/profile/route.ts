import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase";

// Get user profile
export async function GET(request: NextRequest) {
    try {
        const userId = request.headers.get("x-user-id");

        if (!userId) {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
        }

        const supabase = createServerClient();

        const { data: user, error } = await supabase
            .from("users")
            .select("id, email, name, phone, created_at")
            .eq("id", userId)
            .single();

        if (error || !user) {
            return NextResponse.json(
                { error: "Utilisateur non trouvé" },
                { status: 404 }
            );
        }

        return NextResponse.json({ user });
    } catch (error) {
        console.error("API error:", error);
        return NextResponse.json(
            { error: "Erreur interne du serveur" },
            { status: 500 }
        );
    }
}

// Update user profile
export async function PATCH(request: NextRequest) {
    try {
        const userId = request.headers.get("x-user-id");

        if (!userId) {
            return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
        }

        const { name, phone } = await request.json();

        const supabase = createServerClient();

        const { data: user, error } = await supabase
            .from("users")
            .update({ name, phone })
            .eq("id", userId)
            .select("id, email, name, phone")
            .single();

        if (error) {
            return NextResponse.json(
                { error: "Erreur lors de la mise à jour" },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true, user });
    } catch (error) {
        console.error("API error:", error);
        return NextResponse.json(
            { error: "Erreur interne du serveur" },
            { status: 500 }
        );
    }
}

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSellerSchema = z.object({
  businessName: z.string().min(1),
  description: z.string().optional(),
  address: z.string().min(1),
  latitude: z.number(),
  longitude: z.number(),
  phone: z.string().optional(),
});

export async function PUT(req: NextRequest) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as any;
    if (user.role !== "SELLER" || !user.sellerId) {
      return NextResponse.json(
        { error: "Only sellers can update their profile" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const data = updateSellerSchema.parse(body);

    const updatedSeller = await prisma.seller.update({
      where: { id: user.sellerId },
      data: {
        businessName: data.businessName,
        description: data.description || "",
        address: data.address,
        latitude: data.latitude,
        longitude: data.longitude,
        phone: data.phone || "",
      },
    });

    return NextResponse.json({ seller: updatedSeller });
  } catch (error) {
    console.error("Update seller error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as any;
    if (user.role !== "SELLER" || !user.sellerId) {
      return NextResponse.json(
        { error: "Only sellers can view their profile" },
        { status: 403 }
      );
    }

    const seller = await prisma.seller.findUnique({
      where: { id: user.sellerId },
      include: {
        products: true,
      },
    });

    if (!seller) {
      return NextResponse.json({ error: "Seller not found" }, { status: 404 });
    }

    return NextResponse.json({ seller });
  } catch (error) {
    console.error("Get seller error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const sellers = await prisma.seller.findMany({
      include: {
        user: {
          select: {
            name: true,
          },
        },
        products: {
          where: {
            inStock: true,
          },
        },
      },
    });

    return NextResponse.json({ sellers });
  } catch (error) {
    console.error("Get sellers error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  role: z.enum(["CUSTOMER", "SELLER"]),
  // Seller-specific fields (only required if role is SELLER)
  businessName: z.string().optional(),
  description: z.string().optional(),
  address: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  phone: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = registerSchema.parse(body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user and seller profile if role is SELLER
    if (data.role === "SELLER") {
      if (!data.businessName || !data.address || data.latitude === undefined || data.longitude === undefined) {
        return NextResponse.json(
          { error: "Business name, address, and location are required for sellers" },
          { status: 400 }
        );
      }

      const user = await prisma.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          name: data.name,
          role: data.role,
          seller: {
            create: {
              businessName: data.businessName,
              description: data.description || "",
              address: data.address,
              latitude: data.latitude,
              longitude: data.longitude,
              phone: data.phone || "",
            },
          },
        },
        include: {
          seller: true,
        },
      });

      return NextResponse.json(
        { message: "User created successfully", userId: user.id },
        { status: 201 }
      );
    } else {
      // Create customer
      const user = await prisma.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          name: data.name,
          role: data.role,
        },
      });

      return NextResponse.json(
        { message: "User created successfully", userId: user.id },
        { status: 201 }
      );
    }
  } catch (error) {
    console.error("Registration error:", error);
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



import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { Ship } from '@prisma/client'; 

const classifyShip = (tonnage: number): { category: string; rate: number } => {
  if (tonnage < 500) {
    return { category: "Kapal Kecil", rate: 500 };
  } else if (tonnage <= 5000) {
    return { category: "Kapal Menengah", rate: 1200 };
  } else {
    return { category: "Kapal Besar", rate: 2000 };
  }
};

export async function GET(): Promise<NextResponse> {
  try {
    const ships: Ship[] = await prisma.ship.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });
    return NextResponse.json(ships);
  } catch (error) {
    console.error("Error fetching ships:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data kapal" },
      { status: 500 }
    );
  }
}

type CreateShipRequestBody = {
  name: string;
  tonnage: number;
  type: string;
  yearBuilt: number;
  flag: string;
};

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body: CreateShipRequestBody = await request.json();
    const { name, tonnage, type, yearBuilt, flag } = body;

    if (!name || !tonnage || !type || !yearBuilt || !flag) {
      return NextResponse.json(
        { error: "Semua field harus diisi" },
        { status: 400 }
      );
    }

    const tonnageNum = Number(tonnage);
    const yearBuiltNum = Number(yearBuilt);

    if (tonnageNum <= 0) {
      return NextResponse.json(
        { error: "Tonase harus lebih besar dari 0" },
        { status: 400 }
      );
    }

    const { category, rate } = classifyShip(tonnageNum);
    const cost = tonnageNum * rate;

    const newShip: Ship = await prisma.ship.create({
      data: {
        name,
        tonnage: tonnageNum,
        category,
        cost,
        type,
        yearBuilt: yearBuiltNum,
        flag,
        status: "Masuk", 
      },
    });

    return NextResponse.json(newShip, { status: 201 });
  } catch (error: any) {
    console.error("Error creating ship:", error);
    return NextResponse.json(
      { error: "Gagal membuat data kapal", details: error.message },
      { status: 500 }
    );
  }
}
import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { Ship } from "@prisma/client";

type RouteContext = {
  params: {
    id: string;
  };
};

export async function GET(request: NextRequest, { params }: RouteContext): Promise<NextResponse> {
  try {
    const id = Number(params.id);
    const ship: Ship | null = await prisma.ship.findUnique({
      where: { id },
    });

    if (!ship) {
      return NextResponse.json({ error: "Kapal tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json(ship);
  } catch (error) {
    console.error("Error fetching ship:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data kapal" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext): Promise<NextResponse> {
  try {
    const id = Number(params.id);
    
    const currentShip = await prisma.ship.findUnique({
      where: { id },
    });

    if (!currentShip) {
      return NextResponse.json({ error: "Kapal tidak ditemukan" }, { status: 404 });
    }

    const newStatus = currentShip.status === "Masuk" ? "Keluar" : "Masuk";

    const updatedShip: Ship = await prisma.ship.update({
      where: { id },
      data: {
        status: newStatus,
      },
    });

    return NextResponse.json(updatedShip);
  } catch (error) {
    console.error("Error updating ship status:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status kapal" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext): Promise<NextResponse> {
  try {
    const id = Number(params.id);

    await prisma.ship.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Kapal berhasil dihapus" }, { status: 200 });
  } catch (error: any) {
    console.error("Error deleting ship:", error);
    if (error.code === 'P2025') {
         return NextResponse.json({ error: "Kapal tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Gagal menghapus kapal" },
      { status: 500 }
    );
  }
}
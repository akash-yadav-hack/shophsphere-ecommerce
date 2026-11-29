import { NextResponse } from "next/server";

import { getAllProducts } from "@/lib/catalog";

export async function GET() {
  const items = await getAllProducts();
  return NextResponse.json({ items });
}

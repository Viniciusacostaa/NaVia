import type { Metadata } from "next";
import { getVehicle } from "@/data/catalog";
import VehicleDetail from "../components/vehicle-detail/VehicleDetail";

// Rota legada mantida para links existentes; a ficha vem do catálogo central.
export const metadata: Metadata = { title: "Porsche 911 GT3" };

export default function Page() {
  return <VehicleDetail vehicle={getVehicle("porsche-911-gt3")!} />;
}

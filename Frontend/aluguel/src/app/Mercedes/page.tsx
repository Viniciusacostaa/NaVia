import type { Metadata } from "next";
import { getVehicle } from "@/data/catalog";
import VehicleDetail from "../components/vehicle-detail/VehicleDetail";

// Rota legada mantida para links existentes; a ficha vem do catálogo central.
export const metadata: Metadata = { title: "Mercedes-AMG GT Black Series" };

export default function Page() {
  return <VehicleDetail vehicle={getVehicle("mercedes-amg-gt-black-series")!} />;
}

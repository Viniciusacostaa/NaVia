import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { brandName, fmt, getVehicle, vehicles } from "@/data/catalog";
import VehicleDetail from "../../components/vehicle-detail/VehicleDetail";

export function generateStaticParams() {
  return vehicles.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: PageProps<"/veiculos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const v = getVehicle(slug);
  if (!v) return { title: "Veículo não encontrado" };
  return {
    title: `${brandName(v.brand)} ${v.model}`,
    description: `${v.introduction} ${fmt.power(v)}, 0–100 km/h em ${fmt.accel(v)}, ${fmt.top(v)}.`,
  };
}

async function Content({ params }: { params: PageProps<"/veiculos/[slug]">["params"] }) {
  const { slug } = await params;
  const vehicle = getVehicle(slug);
  if (!vehicle) notFound();
  return <VehicleDetail vehicle={vehicle} />;
}

export default function VehiclePage({ params }: PageProps<"/veiculos/[slug]">) {
  // Todas as fichas são pré-renderizadas; o fallback só aparece em navegações para slugs desconhecidos.
  return (
    <Suspense fallback={<div className="page-top" style={{ minHeight: "100svh" }} aria-busy="true" />}>
      <Content params={params} />
    </Suspense>
  );
}

import { notFound } from 'next/navigation';
import productsData from '../../data/products.json';
import type { Product } from '@/lib/types';
import { companySlug, sortedCompanies } from '@/lib/companies';
import CompanyDetail from '@/components/CompanyDetail';

export function generateStaticParams() {
  const products = productsData as Product[];
  return sortedCompanies(products).map((name) => ({ slug: companySlug(name) }));
}

export const dynamicParams = false;

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const products = productsData as Product[];
  const name = sortedCompanies(products).find((n) => companySlug(n) === slug);
  if (!name) notFound();
  return <CompanyDetail companyName={name} products={products} />;
}

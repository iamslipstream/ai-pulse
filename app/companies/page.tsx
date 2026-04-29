import productsData from '../data/products.json';
import type { Product } from '@/lib/types';
import CompaniesView from '@/components/CompaniesView';

export default function CompaniesPage() {
  return <CompaniesView products={productsData as Product[]} />;
}

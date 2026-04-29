import productsData from '../data/products.json';
import type { Product } from '@/lib/types';
import CompareView from '@/components/CompareView';

export default function ComparePage() {
  const products = productsData as Product[];
  return <CompareView products={products} />;
}

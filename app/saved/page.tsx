import productsData from '../data/products.json';
import type { Product } from '@/lib/types';
import SavedView from '@/components/SavedView';

export default function SavedPage() {
  const products = productsData as Product[];
  return <SavedView products={products} />;
}

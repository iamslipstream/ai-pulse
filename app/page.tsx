import productsData from './data/products.json';
import type { Product } from '@/lib/types';
import MainView from '@/components/MainView';

export default function Page() {
  const products = productsData as Product[];
  return <MainView products={products} />;
}

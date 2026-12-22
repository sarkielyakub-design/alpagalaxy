import { CustomerLayout } from '@/components/customer-layout';

export default function CustomerAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CustomerLayout>{children}</CustomerLayout>;
}

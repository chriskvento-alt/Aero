import { AeroTraceApp } from "@/components/aerotrace-app";

type PageProps = {
  params: Promise<{
    slug?: string[];
  }>;
};

export default async function Page({ params }: PageProps) {
  const { slug = [] } = await params;

  return <AeroTraceApp path={`/${slug.join("/")}`} />;
}

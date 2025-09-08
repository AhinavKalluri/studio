import { DocumentAnalyzer } from '@/components/clausewise/document-analyzer';
import { Header } from '@/components/clausewise/header';

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <DocumentAnalyzer />
      </main>
    </div>
  );
}

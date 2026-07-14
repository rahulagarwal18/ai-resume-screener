import ResumeScreener from '@/components/ResumeScreener'

export default function Home() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-slate-50 dark:bg-slate-950 p-4 md:p-8 lg:px-12 lg:py-8 selection:bg-blue-200">
      <div className="absolute inset-0 -z-10 h-full w-full bg-white dark:bg-slate-950 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-50 dark:to-slate-950"></div>
      </div>
      <ResumeScreener />
    </main>
  );
}

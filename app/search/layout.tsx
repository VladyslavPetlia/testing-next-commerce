
import Footer from "@/components/layout/footer";
import ChildrenWrapper from "./children-wrapper";
import { Suspense } from "react";
import { sorting } from "@/lib/constants";
import Collections from "@/components/layout/search/collections";
import FilterList from "@/components/layout/search/filter";

export default function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="mx-auto flex max-w-(--breakpoint-2xl) flex-col gap-8 px-4 pb-4 text-black md:flex-row dark:text-white">
        <div className="order-first w-full flex-none md:max-w-31.25">
          <Collections />
        </div>
        <div className="order-last min-h-screen w-full md:order-0">
          <Suspense fallback={null}>
            <ChildrenWrapper>{children}</ChildrenWrapper>
          </Suspense>
        </div>
        <div className="order-0 flex-none md:order-last md:w-31.25">
          <FilterList list={sorting} title="Sort by" />
        </div>
      </div>
      <Footer />
    </>
  );
}
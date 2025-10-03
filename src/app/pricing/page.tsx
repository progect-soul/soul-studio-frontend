import { PageDescription, PageHeader, PageSection, PageTitle } from "@/components/layout/page-container";
import { PricingCards } from "@/components/ui/pricing-cards";

export default function PricingPage() {
  return (
    <PageSection>
      <PageHeader>
        <PageTitle>Pricing</PageTitle>
        <PageDescription>
          Choose the plan that's right for you.
        </PageDescription>
      </PageHeader>
      <PricingCards />
    </PageSection>
  );
}
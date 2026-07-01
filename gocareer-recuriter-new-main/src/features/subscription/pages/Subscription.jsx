import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageShell } from '@/components/motion';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import RecruiterPlansPanel from '../components/RecruiterPlansPanel.jsx';
import PaymentHistoryPanel from '../components/PaymentHistoryPanel.jsx';
import SubscriptionTopSection from '../components/SubscriptionTopSection.jsx';

export default function Subscription() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(tabParam === 'payments' ? 'payments' : 'plans');
  const [billingCycle, setBillingCycle] = useState('monthly');

  useEffect(() => {
    if (tabParam === 'payments' || tabParam === 'plans') {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const onTabChange = (value) => {
    setActiveTab(value);
    setSearchParams(value === 'plans' ? {} : { tab: value }, { replace: true });
  };

  return (
    <PageShell className="gap-4">
      <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
        <SubscriptionTopSection />

        <TabsContent value="plans" className="mt-0 pt-4">
          <RecruiterPlansPanel
            billingCycle={billingCycle}
            onBillingCycleChange={setBillingCycle}
          />
        </TabsContent>
        <TabsContent value="payments" className="mt-0 pt-4">
          <PaymentHistoryPanel />
        </TabsContent>
      </Tabs>
    </PageShell>
  );
}

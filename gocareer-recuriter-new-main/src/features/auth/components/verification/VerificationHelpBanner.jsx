import { Link } from 'react-router-dom';
import { ArrowRight, Headphones } from 'lucide-react';
import { Button } from '@/components/ui/button';
import './verification.styles.css';

export default function VerificationHelpBanner() {
  return (
    <section className="verification-help-card" aria-labelledby="verification-help-heading">
      <div className="verification-help-card__inner">
        <div className="flex min-w-0 gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Headphones className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 id="verification-help-heading" className="text-base font-bold text-foreground">
              Need help?
            </h3>
            <p className="mt-1 text-sm leading-snug text-muted-foreground">
              If you have any questions about verification, our support team is here to help.
            </p>
          </div>
        </div>
        <Button asChild className="w-full shrink-0 rounded-lg btn-premium-gradient sm:w-auto">
          <Link to="/support">
            Contact Support
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}

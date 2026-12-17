import { Link } from 'react-router-dom';

import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';

interface PermissionCardProps {
  title: string;
  iconUrl?: string;
}

const Alert = ({ title, iconUrl }: PermissionCardProps) => {
  return (
    <section className="flex-center h-screen w-full p-4 dark:bg-[#1F1711] bg-[#DDD3C4]">
      <Card className="w-full max-w-[520px] border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#261C15] bg-[#EFE6D2] p-6 py-9 dark:text-[#EFE6D2] text-[#1F1711] shadow-[6px_6px_0px_#1F1711] dark:shadow-[6px_6px_0px_#0E0A07] transition-colors rounded-xl">
        <CardContent>
          <div className="flex flex-col gap-9">
            <div className="flex flex-col gap-3.5">
              {iconUrl && (
                <div className="flex-center">
                  <img src={iconUrl} width={72} height={72} alt="icon" />
                </div>
              )}
              <p className="text-center text-xl font-mono font-bold">{title}</p>
            </div>

            <Button asChild className="bg-[#E0672B] hover:bg-[#c8561f] text-[#EFE6D2] font-mono font-bold uppercase tracking-wider">
              <Link to="/">Back to Home</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
};

export default Alert;

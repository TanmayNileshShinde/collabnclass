import { SignUp as ClerkSignUp } from '@clerk/clerk-react';

const SignUp = () => {
  return (
    <main className="flex min-h-screen w-full items-center justify-center p-6 dark:bg-[#1F1711] bg-[#DDD3C4]">
      <div className="rounded-2xl border-2 dark:border-[#3A2B22] border-[#C8B9A3] dark:bg-[#261C15] bg-[#EFE6D2] p-4 shadow-[6px_6px_0px_#1F1711] dark:shadow-[6px_6px_0px_#0E0A07]">
        <ClerkSignUp fallbackRedirectUrl="/home" />
      </div>
    </main>
  );
};

export default SignUp;

import React from 'react';
import { CreatePermitForm } from '@/frontend/components/CreatePermitForm';
import { TopHeader } from '@/frontend/components/TopHeader';

export const metadata = {
  title: 'Create Permit to Work | Opmaint CMMS',
  description: 'Submit an industrial safety permit for hazardous work authorization',
};

export default function NewPermitPage() {
  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#f4f7fc]/80 min-h-screen">
      <TopHeader pageTitle="Issue Safety Permit" />
      <main className="w-full max-w-full px-4 sm:px-6 lg:px-8 py-6">
        <CreatePermitForm />
      </main>
    </div>
  );
}

import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { Role, AccountData, UploadFiles, SignupState } from '../types/auth.types';

interface SignupContextType {
  state: SignupState;
  setRole: (role: Role) => void;
  setAccount: (data: AccountData) => void;
  setDetails: (data: Partial<SignupState['details']>) => void;
  setFiles: (files: UploadFiles) => void;
  resetSignup: () => void;
}

const defaultState: SignupState = {
  role: null,
  account: { fullName: '', email: '', phone: '', password: '', confirmPassword: '' },
  details: {},
  files: { profileImage: null, document: null },
};

const SignupContext = createContext<SignupContextType | null>(null);

export const SignupProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SignupState>(defaultState);

  const setRole = (role: Role) => setState(s => ({ ...s, role }));
  const setAccount = (account: AccountData) => setState(s => ({ ...s, account }));
  const setDetails = (details: Partial<SignupState['details']>) =>
    setState(s => ({ ...s, details: { ...s.details, ...details } }));
  const setFiles = (files: UploadFiles) => setState(s => ({ ...s, files }));
  const resetSignup = () => setState(defaultState);

  return (
    <SignupContext.Provider value={{ state, setRole, setAccount, setDetails, setFiles, resetSignup }}>
      {children}
    </SignupContext.Provider>
  );
};

export const useSignup = (): SignupContextType => {
  const ctx = useContext(SignupContext);
  if (!ctx) throw new Error('useSignup must be used within SignupProvider');
  return ctx;
};

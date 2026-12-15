import './App.css'
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { RouterProvider } from 'react-router';
import AppRoutes from "./routes/appRoutes";
import { queryClient } from './config/queryClient';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from '@/components/ui/sonner';

const App = () => {
  return (
   <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <RouterProvider router={AppRoutes} />
        <Toaster richColors position="top-right" />
      </TooltipProvider>
    </AuthProvider>
    <ReactQueryDevtools initialIsOpen={false} />
   </QueryClientProvider>
  )
}

export default App

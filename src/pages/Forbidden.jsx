import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";

/**
 * Full-page 403 Access Denied screen.
 * Follows design guidelines from index.css and uses standard UI buttons.
 */
const Forbidden = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen w-screen flex-col items-center justify-center bg-background px-6 py-12 text-center select-none">
      
      {/* Visual Warning Shield */}
      <div className="relative mb-6 flex items-center justify-center">
        {/* Soft background pulse matching success/error/warning tokens */}
        <div className="absolute h-36 w-36 animate-pulse rounded-full bg-error-bg/60 dark:bg-destructive/10" />
        
        {/* Shield Icon Container */}
        <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-error-bg text-error-content border border-error-header/15 dark:bg-destructive/20 dark:text-destructive dark:border-destructive/20">
          <ShieldAlert />
        </div>
      </div>

      {/* Error Header (utilizing typography hierarchy from index.css) */}
      <h1 className="text-h1 text-error-header dark:text-destructive font-semibold mb-2">
        403 - Access Denied
      </h1>

      {/* Subtitle */}
      <h3 className="text-h3 text-foreground font-semibold mb-4">
        Permission Required
      </h3>

      {/* Description (utilizing text-paragraph classes from index.css) */}
      <p className="text-paragraph text-neutral-content max-w-sm mx-auto mb-8 leading-relaxed">
        You do not have the required permissions to view this resource. If you believe this is an error, please reach out to your system administrator.
      </p>

      {/* Actions (utilizing standard components/ui buttons with size="lg" to maintain spacing tokens) */}
      <div className="flex flex-col items-center justify-center gap-3 w-full sm:flex-row sm:max-w-md">
        <Button
          variant="outline"
          size="lg"
          onClick={() => navigate(-1)}
          className="w-full sm:w-36 cursor-pointer"
        >
          <ArrowLeft /> Go Back
        </Button>
        <Button
          variant="default"
          size="lg"
          onClick={() => navigate("/dashboard", { replace: true })}
          className="w-full sm:w-36 cursor-pointer"
        >
          <Home /> Dashboard
        </Button>
      </div>

    </div>
  );
};

export default Forbidden;

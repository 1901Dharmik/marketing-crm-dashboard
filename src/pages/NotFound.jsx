import { NavLink } from "react-router";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  return (
    <div className="bg-muted overflow-hidden h-screen w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 h-full items-center p-4 max-w-4xl mx-auto gap-8">
        <div className="flex justify-center md:justify-end">
          <img src="/404_dog.svg" alt="404 Dog Illustration" className="w-full max-w-[200px] md:max-w-[280px] object-contain" />
        </div>
        <div className="flex items-center md:items-start justify-center flex-col text-center md:text-left">
          <h1 className="text-7xl md:text-9xl font-bold text-primary mb-2 md:mb-4 leading-none">404</h1>
          <h2 className="text-2xl md:text-h2 font-semibold text-foreground mb-2">Page Not Found</h2>
          <p className="text-muted-foreground mb-8 max-w-sm md:max-w-md text-sm md:text-base">
            Oops! The page you are looking for doesn&apos;t exist or has been moved.
          </p>
          <NavLink to="/dashboard">
            <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
              Go back to Dashboard
            </Button>
          </NavLink>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

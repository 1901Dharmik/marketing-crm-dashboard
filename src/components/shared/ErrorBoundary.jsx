import { useRouteError, useNavigate } from "react-router";
import { AlertTriangle, RefreshCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function ErrorBoundary() {
  const error = useRouteError();
  const navigate = useNavigate();

  console.error("Error caught in ErrorBoundary:", error);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-muted/20 p-4">
      <Card className="max-w-md w-full shadow-lg border-destructive/20">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-8 w-8 text-destructive" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
            Oops! Something went wrong
          </CardTitle>
          <CardDescription className="text-base mt-2">
            An unexpected error has occurred in the application. We apologize for the inconvenience.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 pb-6">
          <div className="rounded-md bg-muted p-4">
            <p className="text-sm text-muted-foreground font-mono break-all line-clamp-3">
              {error?.message || error?.statusText || "Unknown error occurred"}
            </p>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-3 justify-center border-t p-6 bg-muted/10 rounded-b-xl">
          <Button 
            variant="outline" 
            className="w-full sm:w-auto"
            onClick={() => navigate('/')}
          >
            <Home className="mr-2 h-4 w-4" />
            Go to Homepage
          </Button>
          <Button 
            className="w-full sm:w-auto"
            onClick={() => window.location.reload()}
          >
            <RefreshCcw className="mr-2 h-4 w-4" />
            Reload Application
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
